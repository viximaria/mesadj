import type { Anotacao, DadosMusica, EstadoOAuth, Musica, Repositorio, Sessao, SetDj, TokensSpotify, Usuario } from "../src/dados/tipos.js";

/** Repositório em memória, só para testes. */
export class RepositorioMemoria implements Repositorio {
  estados = new Map<string, EstadoOAuth>();
  usuarios = new Map<string, Usuario>();
  tokens = new Map<string, TokensSpotify>();
  sessoes = new Map<string, Sessao>();
  musicas = new Map<string, Musica>();
  sets = new Map<string, SetDj>();
  clone = <T>(x: T): T => structuredClone(x);

  async salvarEstado(e: EstadoOAuth) { this.estados.set(e._id, this.clone(e)); }
  async consumirEstado(s: string) { const e = this.estados.get(s) ?? null; this.estados.delete(s); return e; }
  async salvarUsuario(u: Omit<Usuario, "criadoEm" | "atualizadoEm">) { const a = this.usuarios.get(u._id); this.usuarios.set(u._id, { ...u, criadoEm: a?.criadoEm ?? new Date(), atualizadoEm: new Date() }); }
  async buscarUsuario(id: string) { return this.usuarios.get(id) ?? null; }
  async salvarTokens(t: TokensSpotify) { this.tokens.set(t._id, this.clone(t)); }
  async buscarTokens(id: string) { const t = this.tokens.get(id); return t ? this.clone(t) : null; }
  async apagarTokens(id: string) { this.tokens.delete(id); }
  async criarSessao(s: Sessao) { this.sessoes.set(s._id, s); }
  async buscarSessao(h: string) { const s = this.sessoes.get(h); return s && s.venceEm > new Date() ? s : null; }
  async apagarSessao(h: string) { this.sessoes.delete(h); }
  async apagarSessoesDoUsuario(u: string) { for (const [k, s] of this.sessoes) if (s.usuarioId === u) this.sessoes.delete(k); }
  async juntarMusicas(u: string, fonte: string, lista: DadosMusica[]) {
    let novas = 0;
    for (const m of lista) {
      const id = `${u}:${m.spotifyId}`, a = this.musicas.get(id);
      if (a) Object.assign(a, { nome: m.nome, artistas: m.artistas, album: m.album, capa: m.capa, duracaoMs: m.duracaoMs, uri: m.uri, fontes: [...new Set([...a.fontes, fonte])] });
      else { novas++; this.musicas.set(id, { ...m, _id: id, usuarioId: u, fontes: [fonte], bpm: null, tom: null, energia: null, etiquetas: [], nota: "" }); }
    }
    return novas;
  }
  async listarMusicas(u: string) { return [...this.musicas.values()].filter((m) => m.usuarioId === u); }
  async anotarMusica(u: string, s: string, a: Anotacao) { const m = this.musicas.get(`${u}:${s}`); if (!m) return null; Object.assign(m, a); return { ...m }; }
  async listarSets(u: string) { return [...this.sets.values()].filter((s) => s.usuarioId === u); }
  async buscarSet(u: string, id: string) { const s = this.sets.get(id); return s && s.usuarioId === u ? this.clone(s) : null; }
  async salvarSet(s: SetDj) { this.sets.set(s._id, this.clone(s)); }
  async apagarSet(u: string, id: string) { const s = this.sets.get(id); if (!s || s.usuarioId !== u) return false; this.sets.delete(id); return true; }
}
