import type { Config } from "./config.js";
import type { DadosMusica, Repositorio, TokensSpotify } from "./dados/tipos.js";
import { cifrar, decifrar } from "./seguranca.js";

/** A autorização do Spotify não vale mais: a pessoa precisa entrar de novo. */
export class ErroReconectar extends Error {
  constructor(motivo = "Autorização do Spotify expirada ou retirada") {
    super(motivo);
  }
}

/** Resposta de erro do Spotify que não dá para resolver sozinho. */
export class ErroSpotify extends Error {
  constructor(readonly status: number, mensagem: string, readonly esperar?: number) {
    super(mensagem);
  }
}

interface RespostaToken {
  access_token: string;
  token_type: string;
  scope?: string;
  expires_in: number;
  refresh_token?: string;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class ClienteSpotify {
  /** Uma renovação por usuário por vez: chamadas simultâneas esperam a mesma. */
  private renovando = new Map<string, Promise<string>>();

  constructor(private readonly c: Config, private readonly repo: Repositorio) {}

  // ---------- login ----------

  urlAutorizacao(state: string, desafio: string): string {
    const q = new URLSearchParams({
      response_type: "code",
      client_id: this.c.SPOTIFY_CLIENT_ID,
      scope: this.c.SPOTIFY_SCOPES,
      redirect_uri: this.c.redirectUri,
      state,
      code_challenge_method: "S256",
      code_challenge: desafio,
    });
    return `${this.c.SPOTIFY_ACCOUNTS_URL}/authorize?${q}`;
  }

  private async pedirToken(corpo: Record<string, string>): Promise<RespostaToken> {
    const basic = Buffer.from(`${this.c.SPOTIFY_CLIENT_ID}:${this.c.SPOTIFY_CLIENT_SECRET}`).toString("base64");
    const r = await fetch(`${this.c.SPOTIFY_ACCOUNTS_URL}/api/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Basic ${basic}` },
      body: new URLSearchParams(corpo),
      signal: AbortSignal.timeout(15_000),
    });
    const j = (await r.json().catch(() => ({}))) as Partial<RespostaToken> & { error?: string; error_description?: string };
    if (!r.ok || !j.access_token) {
      if (j.error === "invalid_grant") throw new ErroReconectar(j.error_description);
      throw new ErroSpotify(r.status, `Token recusado pelo Spotify: ${j.error ?? r.status}`);
    }
    return j as RespostaToken;
  }

  /** Troca o código do callback pelos tokens e guarda tudo cifrado. Devolve o perfil. */
  async concluirLogin(codigo: string, verificador: string): Promise<{ id: string; nome: string; imagem: string | null }> {
    const t = await this.pedirToken({
      grant_type: "authorization_code",
      code: codigo,
      redirect_uri: this.c.redirectUri,
      code_verifier: verificador,
    });
    if (!t.refresh_token) throw new ErroSpotify(502, "O Spotify não devolveu o refresh token");
    const perfil = await this.buscar<{ id: string; display_name: string | null; images?: { url: string }[] }>(t.access_token, "GET", "/me");
    const agora = new Date();
    await this.repo.salvarTokens({
      _id: perfil.id,
      access: cifrar(t.access_token, this.c.chave),
      refresh: cifrar(t.refresh_token, this.c.chave),
      venceEm: new Date(agora.getTime() + t.expires_in * 1000),
      escopos: (t.scope ?? "").split(" ").filter(Boolean),
      autorizadoEm: agora,
    });
    return { id: perfil.id, nome: perfil.display_name || perfil.id, imagem: perfil.images?.[0]?.url ?? null };
  }

  // ---------- tokens ----------

  /** Access token válido, renovando um minuto antes de vencer. */
  private async tokenDe(usuarioId: string, forcar = false): Promise<string> {
    const t = await this.repo.buscarTokens(usuarioId);
    if (!t) throw new ErroReconectar("Sem autorização do Spotify");
    if (!forcar && t.venceEm.getTime() - Date.now() > 60_000) return decifrar(t.access, this.c.chave);
    const andamento = this.renovando.get(usuarioId);
    if (andamento) return andamento;
    const p = this.renovar(t).finally(() => this.renovando.delete(usuarioId));
    this.renovando.set(usuarioId, p);
    return p;
  }

  private async renovar(t: TokensSpotify): Promise<string> {
    try {
      const n = await this.pedirToken({ grant_type: "refresh_token", refresh_token: decifrar(t.refresh, this.c.chave) });
      await this.repo.salvarTokens({
        ...t,
        access: cifrar(n.access_token, this.c.chave),
        // o Spotify às vezes devolve um refresh token novo; o antigo deixa de valer
        refresh: n.refresh_token ? cifrar(n.refresh_token, this.c.chave) : t.refresh,
        venceEm: new Date(Date.now() + n.expires_in * 1000),
        escopos: n.scope ? n.scope.split(" ") : t.escopos,
      });
      return n.access_token;
    } catch (e) {
      // refresh token vencido (6 meses) ou acesso retirado: não insistir, pedir login de novo
      if (e instanceof ErroReconectar) await this.repo.apagarTokens(t._id);
      throw e;
    }
  }

  // ---------- chamadas ----------

  private async buscar<T>(token: string, metodo: string, caminho: string, corpo?: unknown): Promise<T> {
    // links de página ("next") vêm completos; só seguimos se forem da própria API, para o token não ir para outro lugar
    if (caminho.startsWith("http") && !caminho.startsWith(`${this.c.SPOTIFY_API_URL}/`)) throw new ErroSpotify(502, "Link de página fora da API do Spotify");
    const url = caminho.startsWith("http") ? caminho : `${this.c.SPOTIFY_API_URL}${caminho}`;
    const r = await fetch(url, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, ...(corpo ? { "Content-Type": "application/json" } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
    if (r.ok) return (r.status === 204 ? undefined : await r.json()) as T;
    const espera = Number(r.headers.get("retry-after")) || undefined;
    const j = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new ErroSpotify(r.status, j.error?.message ?? `Spotify respondeu ${r.status}`, espera);
  }

  /** Chamada em nome do usuário: renova o token se precisar e respeita o limite de chamadas. */
  async chamar<T>(usuarioId: string, metodo: string, caminho: string, corpo?: unknown): Promise<T> {
    let token = await this.tokenDe(usuarioId);
    for (let tentativa = 0; ; tentativa++) {
      try {
        return await this.buscar<T>(token, metodo, caminho, corpo);
      } catch (e) {
        if (!(e instanceof ErroSpotify) || tentativa > 0) throw e;
        if (e.status === 401) token = await this.tokenDe(usuarioId, true);
        else if (e.status === 429 && (e.esperar ?? 1) <= 10) await esperar((e.esperar ?? 1) * 1000);
        else throw e;
      }
    }
  }

  // ---------- biblioteca e playlists ----------

  private static paraMusica(t: SpotifyTrack, adicionadaEm?: string): DadosMusica | null {
    if (!t?.id || t.type !== "track" || t.is_local) return null;
    return {
      spotifyId: t.id,
      uri: t.uri,
      nome: t.name,
      artistas: (t.artists ?? []).map((a) => a.name),
      album: t.album?.name ?? "",
      capa: t.album?.images?.at(-2)?.url ?? t.album?.images?.[0]?.url ?? null,
      duracaoMs: t.duration_ms ?? 0,
      adicionadaEm: adicionadaEm ? new Date(adicionadaEm) : new Date(),
    };
  }

  /** Músicas curtidas, das mais novas para as mais antigas. */
  async curtidas(usuarioId: string, limite: number): Promise<DadosMusica[]> {
    const fora: DadosMusica[] = [];
    let url: string | null = "/me/tracks?limit=50";
    while (url && fora.length < limite) {
      const p: Pagina<{ added_at: string; track: SpotifyTrack }> = await this.chamar(usuarioId, "GET", url);
      for (const i of p.items) {
        const m = ClienteSpotify.paraMusica(i.track, i.added_at);
        if (m) fora.push(m);
      }
      url = p.next;
    }
    return fora.slice(0, limite);
  }

  async playlists(usuarioId: string): Promise<{ id: string; nome: string; capa: string | null; total: number | null; minha: boolean }[]> {
    const eu = await this.repo.buscarUsuario(usuarioId);
    const fora = [];
    let url: string | null = "/me/playlists?limit=50";
    while (url && fora.length < 500) {
      const p: Pagina<SpotifyPlaylist> = await this.chamar(usuarioId, "GET", url);
      for (const l of p.items) {
        if (!l) continue;
        fora.push({
          id: l.id,
          nome: l.name,
          capa: l.images?.[0]?.url ?? null,
          total: (l.items ?? l.tracks)?.total ?? null,
          minha: l.owner?.id === eu?._id || !!l.collaborative,
        });
      }
      url = p.next;
    }
    return fora;
  }

  /** Itens de uma playlist. O Spotify só entrega os itens de playlists suas ou em que você colabora. */
  async itensPlaylist(usuarioId: string, playlistId: string, limite: number): Promise<DadosMusica[]> {
    const fora: DadosMusica[] = [];
    let url: string | null = `/playlists/${encodeURIComponent(playlistId)}/items?limit=50`;
    while (url && fora.length < limite) {
      const p: Pagina<{ added_at: string; item?: SpotifyTrack; track?: SpotifyTrack }> = await this.chamar(usuarioId, "GET", url);
      for (const i of p.items) {
        const m = ClienteSpotify.paraMusica((i.item ?? i.track) as SpotifyTrack, i.added_at);
        if (m) fora.push(m);
      }
      url = p.next;
    }
    return fora.slice(0, limite);
  }

  /** Cria uma playlist privada e coloca as músicas na ordem dada. */
  async criarPlaylist(usuarioId: string, nome: string, descricao: string, uris: string[]): Promise<string> {
    const l = await this.chamar<{ id: string; external_urls?: { spotify?: string } }>(usuarioId, "POST", "/me/playlists", {
      name: nome,
      description: descricao,
      public: false,
    });
    for (let i = 0; i < uris.length; i += 100) {
      await this.chamar(usuarioId, "POST", `/playlists/${l.id}/items`, { uris: uris.slice(i, i + 100) });
    }
    return l.external_urls?.spotify ?? `https://open.spotify.com/playlist/${l.id}`;
  }
}

interface Pagina<T> {
  items: T[];
  next: string | null;
}
interface SpotifyTrack {
  id: string | null;
  uri: string;
  type: string;
  name: string;
  is_local?: boolean;
  duration_ms?: number;
  artists?: { name: string }[];
  album?: { name: string; images?: { url: string }[] };
}
interface SpotifyPlaylist {
  id: string;
  name: string;
  collaborative?: boolean;
  owner?: { id: string };
  images?: { url: string }[] | null;
  items?: { total: number };
  tracks?: { total: number };
}
