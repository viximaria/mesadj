import { createHash } from "node:crypto";
import Fastify from "fastify";

/** Imita as partes do Spotify que o serviço usa, para testar sem internet. */
export async function spotifyFalso() {
  const app = Fastify();
  const base = () => { const a = app.server.address(); return `http://127.0.0.1:${typeof a === "object" && a ? a.port : 0}`; };
  app.addContentTypeParser("application/x-www-form-urlencoded", { parseAs: "string" }, (_r, b, f) => f(null, Object.fromEntries(new URLSearchParams(b as string))));
  const est = {
    desafios: new Map<string, string>(),
    renovacoes: 0,
    refreshValido: "refresh-1",
    access: "access-1",
    recusarRefresh: false,
    um429: false,
    playlistsCriadas: [] as { nome: string; itens: string[] }[],
    basicOk: true,
  };
  const faixas = Array.from({ length: 60 }, (_, i) => ({
    id: `faixa${String(i).padStart(6, "0")}`, uri: `spotify:track:faixa${String(i).padStart(6, "0")}`, type: "track", name: `Música ${i}`, duration_ms: 200000 + i,
    artists: [{ name: `Artista ${i % 7}` }], album: { name: "Álbum", images: [] },
  }));
  const autorizado = (req: { headers: Record<string, unknown> }) => req.headers.authorization === `Bearer ${est.access}`;

  // tela de autorização: aprova na hora e volta para o serviço
  app.get<{ Querystring: Record<string, string> }>("/authorize", async (req, resp) => {
    const q = req.query, code = `codigo-${est.desafios.size + 1}`;
    est.desafios.set(code, q.code_challenge!);
    return resp.redirect(`${q.redirect_uri}?code=${code}&state=${q.state}`);
  });
  app.post<{ Body: Record<string, string> }>("/api/token", async (req, resp) => {
    const b = req.body;
    if (req.headers.authorization !== `Basic ${Buffer.from("cliente:segredo").toString("base64")}`) return resp.code(401).send({ error: "invalid_client" });
    if (b.grant_type === "authorization_code") {
      const d = est.desafios.get(b.code!);
      const calc = createHash("sha256").update(b.code_verifier ?? "").digest("base64url");
      if (!d || d !== calc) return resp.code(400).send({ error: "invalid_grant", error_description: "verificador errado" });
      est.desafios.delete(b.code!);
      return { access_token: est.access, token_type: "Bearer", expires_in: 3600, refresh_token: est.refreshValido, scope: "user-library-read playlist-modify-private" };
    }
    if (b.grant_type === "refresh_token") {
      est.renovacoes++;
      await new Promise((r) => setTimeout(r, 50));
      if (est.recusarRefresh || b.refresh_token !== est.refreshValido) return resp.code(400).send({ error: "invalid_grant", error_description: "Refresh token revoked" });
      est.access = `access-${est.renovacoes + 1}`;
      est.refreshValido = `refresh-${est.renovacoes + 1}`;
      return { access_token: est.access, token_type: "Bearer", expires_in: 3600, refresh_token: est.refreshValido };
    }
    return resp.code(400).send({ error: "unsupported_grant_type" });
  });

  app.addHook("preHandler", async (req, resp) => {
    if (!req.url.startsWith("/v1")) return;
    if (est.um429) { est.um429 = false; return resp.code(429).header("retry-after", "1").send({ error: { status: 429, message: "API rate limit exceeded" } }); }
    if (!autorizado(req)) return resp.code(401).send({ error: { status: 401, message: "The access token expired" } });
  });
  app.get("/v1/me", async () => ({ id: "vixi", display_name: "Vixi", images: [] }));
  app.get<{ Querystring: { offset?: string } }>("/v1/me/tracks", async (req) => {
    const o = Number(req.query.offset ?? 0), p = faixas.slice(o, o + 50);
    return { items: p.map((track) => ({ added_at: "2026-01-01T00:00:00Z", track })), next: o + 50 < faixas.length ? `${base()}/v1/me/tracks?limit=50&offset=${o + 50}` : null };
  });
  app.get("/v1/me/playlists", async () => ({
    items: [
      { id: "minhaplaylist01", name: "Abertura", owner: { id: "vixi" }, images: [], items: { total: 3 } },
      { id: "outraplaylist01", name: "De alguém", owner: { id: "outra" }, images: null, items: { total: 9 } },
    ],
    next: null,
  }));
  app.get<{ Params: { id: string } }>("/v1/playlists/:id/items", async (req, resp) => {
    if (req.params.id !== "minhaplaylist01") return resp.code(403).send({ error: { status: 403, message: "Forbidden" } });
    return { items: [{ added_at: "2026-02-01T00:00:00Z", item: faixas[0] }, { added_at: "2026-02-01T00:00:00Z", item: { ...faixas[1], id: "novafaixa0001", uri: "spotify:track:novafaixa0001" } }, { added_at: "x", item: null }], next: null };
  });
  app.post<{ Body: { name: string } }>("/v1/me/playlists", async (req) => {
    est.playlistsCriadas.push({ nome: req.body.name, itens: [] });
    return { id: `pl${est.playlistsCriadas.length}`, external_urls: { spotify: `https://open.spotify.com/playlist/pl${est.playlistsCriadas.length}` } };
  });
  app.post<{ Params: { id: string }; Body: { uris: string[] } }>("/v1/playlists/:id/items", async (req) => {
    est.playlistsCriadas.at(-1)!.itens.push(...req.body.uris);
    return { snapshot_id: "x" };
  });

  await app.listen({ port: 0, host: "127.0.0.1" });
  const ad = app.server.address();
  const url = `http://127.0.0.1:${typeof ad === "object" && ad ? ad.port : 0}`;
  return { app, url, est, faixas };
}
