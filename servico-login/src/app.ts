import { fileURLToPath } from "node:url";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import estatico from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import type { Config } from "./config.js";
import type { Repositorio } from "./dados/tipos.js";
import { rotasApi } from "./rotas/api.js";
import { rotasAuth } from "./rotas/auth.js";
import { ClienteSpotify, ErroReconectar, ErroSpotify } from "./spotify.js";

export async function criarApp(c: Config, repo: Repositorio, opcoes: { logger?: boolean } = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: opcoes.logger ?? true,
    trustProxy: true,
    bodyLimit: 256 * 1024,
  });
  const spotify = new ClienteSpotify(c, repo);

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://i.scdn.co", "https://*.scdn.co", "https://*.spotifycdn.com"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: c.cookieSeguro ? [] : null,
      },
    },
    strictTransportSecurity: c.cookieSeguro,
  });
  await app.register(cookie);
  await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });
  await app.register(estatico, { root: fileURLToPath(new URL("../public", import.meta.url)), index: ["index.html"] });

  app.setErrorHandler((e, req, resp) => {
    if (e instanceof ErroReconectar) return resp.code(401).send({ erro: "reconectar", mensagem: "Conecte o Spotify de novo." });
    if (e instanceof ErroSpotify) {
      req.log.warn({ status: e.status, msg: e.message }, "erro do Spotify");
      if (e.status === 429) return resp.code(503).send({ erro: "limite", mensagem: "O Spotify pediu para esperar um pouco. Tente de novo em instantes.", esperar: e.esperar ?? null });
      if (e.status === 403) return resp.code(403).send({ erro: "spotify_recusou", mensagem: "O Spotify não liberou isso para a sua conta ou para esta playlist." });
      if (e.status === 404) return resp.code(404).send({ erro: "spotify_nao_achou", mensagem: "O Spotify não encontrou isso." });
      return resp.code(502).send({ erro: "spotify", mensagem: "O Spotify não respondeu direito. Tente de novo." });
    }
    const s = (e as { statusCode?: number }).statusCode ?? 500;
    if (s >= 500) req.log.error({ err: e }, "erro interno");
    return resp.code(s).send({ erro: s === 429 ? "muitos_pedidos" : s >= 500 ? "interno" : "pedido", mensagem: s >= 500 ? "Algo deu errado aqui. Tente de novo." : (e as Error).message });
  });

  app.get("/saude", async () => ({ ok: true }));
  await app.register(rotasAuth, { c, repo, spotify });
  await app.register(rotasApi, { c, repo, spotify });
  return app;
}
