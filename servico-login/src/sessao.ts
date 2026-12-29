import type { FastifyReply, FastifyRequest } from "fastify";
import type { Config } from "./config.js";
import type { Repositorio } from "./dados/tipos.js";
import { aleatorio, sha256 } from "./seguranca.js";

export const COOKIE_SESSAO = "mesadj_sessao";

declare module "fastify" {
  interface FastifyRequest {
    usuarioId?: string;
  }
}

/** Abre a sessão do app. O cookie leva um token aleatório; o banco guarda só o hash dele. */
export async function abrirSessao(c: Config, repo: Repositorio, resp: FastifyReply, usuarioId: string): Promise<void> {
  const token = aleatorio(32);
  const agora = new Date();
  const venceEm = new Date(agora.getTime() + c.SESSAO_DIAS * 86_400_000);
  await repo.criarSessao({ _id: sha256(token), usuarioId, criadaEm: agora, venceEm });
  resp.setCookie(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: c.cookieSeguro,
    sameSite: "lax",
    path: "/",
    expires: venceEm,
  });
}

export async function fecharSessao(c: Config, repo: Repositorio, req: FastifyRequest, resp: FastifyReply): Promise<void> {
  const token = req.cookies[COOKIE_SESSAO];
  if (token) await repo.apagarSessao(sha256(token));
  resp.clearCookie(COOKIE_SESSAO, { path: "/", secure: c.cookieSeguro, sameSite: "lax", httpOnly: true });
}

/** Gancho para as rotas /api: exige sessão válida. */
export function exigirSessao(repo: Repositorio) {
  return async (req: FastifyRequest, resp: FastifyReply) => {
    const token = req.cookies[COOKIE_SESSAO];
    const s = token ? await repo.buscarSessao(sha256(token)) : null;
    if (!s) return resp.code(401).send({ erro: "sem_sessao", mensagem: "Entre com o Spotify para continuar." });
    req.usuarioId = s.usuarioId;
  };
}

/**
 * Bloqueia escrita vinda de outro site. O cookie já é SameSite=Lax;
 * isto confere também a origem de cada POST, PUT, PATCH e DELETE.
 */
export function mesmaOrigem(c: Config) {
  const base = new URL(c.BASE_URL).origin;
  return async (req: FastifyRequest, resp: FastifyReply) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
    const origem = req.headers.origin ?? (req.headers.referer ? new URL(req.headers.referer).origin : null);
    if (origem !== base) return resp.code(403).send({ erro: "origem", mensagem: "Pedido de outro site recusado." });
  };
}
