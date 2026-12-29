import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Config } from "../config.js";
import type { Repositorio } from "../dados/tipos.js";
import { exigirSessao, mesmaOrigem } from "../sessao.js";
import type { ClienteSpotify } from "../spotify.js";

const SEIS_MESES = 180 * 86_400_000;

const anotacao = z
  .object({
    bpm: z.number().min(40).max(220).nullable(),
    tom: z.string().regex(/^(1[0-2]|[1-9])[AB]$/).nullable(),
    energia: z.number().int().min(1).max(10).nullable(),
    etiquetas: z.array(z.string().trim().min(1).max(30)).max(12),
    nota: z.string().max(500),
  })
  .partial()
  .strict();

const setCorpo = z.object({
  nome: z.string().trim().min(1).max(100),
  musicas: z.array(z.string().regex(/^[A-Za-z0-9]{10,40}$/)).max(300),
});

const importar = z.union([z.object({ fonte: z.literal("curtidas") }), z.object({ fonte: z.literal("playlist"), playlistId: z.string().regex(/^[A-Za-z0-9]{10,40}$/) })]);

function validar<T>(esq: z.ZodType<T>, dado: unknown): T {
  const r = esq.safeParse(dado);
  if (!r.success) throw Object.assign(new Error(r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")), { statusCode: 400 });
  return r.data;
}

export async function rotasApi(app: FastifyInstance, o: { c: Config; repo: Repositorio; spotify: ClienteSpotify }) {
  const { c, repo, spotify } = o;
  const importando = new Set<string>();
  app.addHook("preHandler", mesmaOrigem(c));
  app.addHook("preHandler", exigirSessao(repo));
  const uid = (req: { usuarioId?: string }) => req.usuarioId as string;

  app.get("/api/eu", async (req) => {
    const u = await repo.buscarUsuario(uid(req));
    const t = await repo.buscarTokens(uid(req));
    return {
      id: u?._id,
      nome: u?.nome,
      imagem: u?.imagem,
      conectado: !!t,
      reconectarEm: t ? new Date(t.autorizadoEm.getTime() + SEIS_MESES) : null,
      cabineUrl: c.CABINE_URL ?? null,
    };
  });

  app.get("/api/playlists", async (req) => ({ playlists: await spotify.playlists(uid(req)) }));

  app.post("/api/biblioteca/importar", { config: { rateLimit: { max: 6, timeWindow: "1 minute" } } }, async (req, resp) => {
    const corpo = validar(importar, req.body);
    const u = uid(req);
    if (importando.has(u)) return resp.code(409).send({ erro: "importando", mensagem: "Já tem uma importação em andamento." });
    importando.add(u);
    try {
      const lista =
        corpo.fonte === "curtidas"
          ? await spotify.curtidas(u, c.LIMITE_IMPORTACAO)
          : await spotify.itensPlaylist(u, corpo.playlistId, c.LIMITE_IMPORTACAO);
      const novas = await repo.juntarMusicas(u, corpo.fonte === "curtidas" ? "curtidas" : corpo.playlistId, lista);
      return { lidas: lista.length, novas };
    } finally {
      importando.delete(u);
    }
  });

  app.get("/api/biblioteca", async (req) => {
    const musicas = await repo.listarMusicas(uid(req));
    return { musicas: musicas.map(({ _id, usuarioId, ...m }) => m) };
  });

  app.patch<{ Params: { id: string } }>("/api/musicas/:id", async (req, resp) => {
    const a = validar(anotacao, req.body);
    const m = await repo.anotarMusica(uid(req), req.params.id, a);
    if (!m) return resp.code(404).send({ erro: "nao_encontrada", mensagem: "Essa música não está na sua biblioteca." });
    const { _id, usuarioId, ...fora } = m;
    return fora;
  });

  // ---------- sets ----------
  const fora = (s: { _id: string; usuarioId: string }) => {
    const { usuarioId, _id, ...resto } = s as never as Record<string, unknown> & { _id: string; usuarioId: string };
    return { id: _id, ...resto };
  };

  app.get("/api/sets", async (req) => ({ sets: (await repo.listarSets(uid(req))).map(fora) }));

  app.post("/api/sets", async (req, resp) => {
    const b = validar(setCorpo, req.body);
    const agora = new Date();
    const s = { _id: randomUUID(), usuarioId: uid(req), nome: b.nome, musicas: b.musicas, playlistUrl: null, criadoEm: agora, atualizadoEm: agora };
    await repo.salvarSet(s);
    return resp.code(201).send(fora(s));
  });

  app.put<{ Params: { id: string } }>("/api/sets/:id", async (req, resp) => {
    const b = validar(setCorpo, req.body);
    const s = await repo.buscarSet(uid(req), req.params.id);
    if (!s) return resp.code(404).send({ erro: "nao_encontrado", mensagem: "Set não encontrado." });
    const n = { ...s, nome: b.nome, musicas: b.musicas, atualizadoEm: new Date() };
    await repo.salvarSet(n);
    return fora(n);
  });

  app.delete<{ Params: { id: string } }>("/api/sets/:id", async (req, resp) => {
    const ok = await repo.apagarSet(uid(req), req.params.id);
    return ok ? { ok } : resp.code(404).send({ erro: "nao_encontrado", mensagem: "Set não encontrado." });
  });

  /** Cria no Spotify uma playlist privada com o set, na ordem. */
  app.post<{ Params: { id: string } }>("/api/sets/:id/spotify", { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (req, resp) => {
    const s = await repo.buscarSet(uid(req), req.params.id);
    if (!s) return resp.code(404).send({ erro: "nao_encontrado", mensagem: "Set não encontrado." });
    if (!s.musicas.length) return resp.code(400).send({ erro: "vazio", mensagem: "O set está vazio." });
    const url = await spotify.criarPlaylist(uid(req), s.nome, "Set montado na Minha cabine", s.musicas.map((id) => `spotify:track:${id}`));
    const n = { ...s, playlistUrl: url, atualizadoEm: new Date() };
    await repo.salvarSet(n);
    return { playlistUrl: url };
  });
}
