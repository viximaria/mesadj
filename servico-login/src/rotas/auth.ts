import type { FastifyInstance } from "fastify";
import type { Config } from "../config.js";
import type { Repositorio } from "../dados/tipos.js";
import { COOKIE_SESSAO, abrirSessao, fecharSessao, mesmaOrigem } from "../sessao.js";
import { aleatorio, desafioPkce, iguais, sha256 } from "../seguranca.js";
import { ErroReconectar, type ClienteSpotify } from "../spotify.js";

const COOKIE_ESTADO = "mesadj_estado";

export async function rotasAuth(app: FastifyInstance, o: { c: Config; repo: Repositorio; spotify: ClienteSpotify }) {
  const { c, repo, spotify } = o;
  const cookieEstado = { httpOnly: true, secure: c.cookieSeguro, sameSite: "lax" as const, path: "/auth" };

  /** Começa o login: guarda o state e o verificador PKCE e manda para o Spotify. */
  app.get("/auth/login", { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (_req, resp) => {
    const state = aleatorio(24);
    const verificador = aleatorio(48);
    await repo.salvarEstado({ _id: state, verificador, criadoEm: new Date() });
    resp.setCookie(COOKIE_ESTADO, state, { ...cookieEstado, maxAge: 600 });
    return resp.redirect(spotify.urlAutorizacao(state, desafioPkce(verificador)));
  });

  /** Volta do Spotify. Confere o state no cookie e no banco antes de trocar o código. */
  app.get<{ Querystring: { code?: string; state?: string; error?: string } }>(
    "/auth/callback",
    { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } },
    async (req, resp) => {
      const { code, state, error } = req.query;
      const doCookie = req.cookies[COOKIE_ESTADO];
      resp.clearCookie(COOKIE_ESTADO, cookieEstado);
      const volta = (erro: string) => resp.redirect(`/?erro=${erro}`);

      const guardado = state ? await repo.consumirEstado(state) : null;
      if (error) return volta(error === "access_denied" ? "negado" : "falhou");
      if (!code || !state || !doCookie || !iguais(doCookie, state) || !guardado) return volta("expirou");

      try {
        const perfil = await spotify.concluirLogin(code, guardado.verificador);
        await repo.salvarUsuario({ _id: perfil.id, nome: perfil.nome, imagem: perfil.imagem });
        await abrirSessao(c, repo, resp, perfil.id);
        return resp.redirect("/");
      } catch (e) {
        req.log.error({ err: e }, "falha no callback do Spotify");
        return volta(e instanceof ErroReconectar ? "expirou" : "falhou");
      }
    },
  );

  app.post("/auth/sair", { preHandler: mesmaOrigem(c) }, async (req, resp) => {
    await fecharSessao(c, repo, req, resp);
    return { ok: true };
  });

  /** Sai em todos os aparelhos e apaga os tokens do Spotify guardados aqui. */
  app.post("/auth/desconectar", { preHandler: mesmaOrigem(c) }, async (req, resp) => {
    const token = req.cookies[COOKIE_SESSAO];
    if (token) {
      const s = await repo.buscarSessao(sha256(token));
      if (s) {
        await repo.apagarTokens(s.usuarioId);
        await repo.apagarSessoesDoUsuario(s.usuarioId);
      }
    }
    await fecharSessao(c, repo, req, resp);
    return { ok: true };
  });
}
