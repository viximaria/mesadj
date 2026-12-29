import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import { criarApp } from "../src/app.js";
import { lerConfig } from "../src/config.js";
import { RepositorioMemoria } from "./memoria.js";
import { spotifyFalso } from "./spotify-falso.js";

const BASE = "http://127.0.0.1:3000";
let app: FastifyInstance, repo: RepositorioMemoria, sp: Awaited<ReturnType<typeof spotifyFalso>>;
let sessao = "";

const cookieDe = (r: LightMyRequestResponse, nome: string) => {
  const c = ([] as string[]).concat(r.headers["set-cookie"] ?? []).find((x) => x.startsWith(`${nome}=`));
  return c ? c.split(";")[0]!.slice(nome.length + 1) : null;
};
const pedir = (metodo: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", url: string, corpo?: unknown, extra: Record<string, string> = {}) =>
  app.inject({ method: metodo, url, payload: corpo as never, headers: { cookie: `mesadj_sessao=${sessao}`, origin: BASE, ...extra } });

before(async () => {
  sp = await spotifyFalso();
  repo = new RepositorioMemoria();
  const c = lerConfig({
    BASE_URL: BASE, SPOTIFY_CLIENT_ID: "cliente", SPOTIFY_CLIENT_SECRET: "segredo", MONGODB_URI: "nao-usado",
    CHAVE_TOKENS: Buffer.alloc(32, 7).toString("base64"), SPOTIFY_ACCOUNTS_URL: sp.url, SPOTIFY_API_URL: `${sp.url}/v1`,
  });
  app = await criarApp(c, repo, { logger: false });
});
after(async () => { await app.close(); await sp.app.close(); });

/** Faz o caminho inteiro: /auth/login → Spotify → /auth/callback. */
async function login() {
  const r1 = await app.inject({ method: "GET", url: "/auth/login" });
  assert.equal(r1.statusCode, 302);
  const destino = new URL(r1.headers.location as string);
  assert.equal(destino.origin + destino.pathname, `${sp.url}/authorize`);
  assert.equal(destino.searchParams.get("redirect_uri"), `${BASE}/auth/callback`);
  assert.equal(destino.searchParams.get("code_challenge_method"), "S256");
  const state = destino.searchParams.get("state")!;
  sp.est.desafios.set("codigo-ok", destino.searchParams.get("code_challenge")!);
  const r2 = await app.inject({ method: "GET", url: `/auth/callback?code=codigo-ok&state=${state}`, headers: { cookie: `mesadj_estado=${cookieDe(r1, "mesadj_estado")}` } });
  assert.equal(r2.headers.location, "/");
  sessao = cookieDe(r2, "mesadj_sessao")!;
  assert.ok(sessao && sessao.length > 30);
  const linha = ([] as string[]).concat(r2.headers["set-cookie"] ?? []).find((x) => x.startsWith("mesadj_sessao="))!;
  assert.match(linha, /HttpOnly/);
  assert.match(linha, /SameSite=Lax/);
}

test("sem sessão, a API recusa", async () => {
  const r = await app.inject({ method: "GET", url: "/api/eu" });
  assert.equal(r.statusCode, 401);
});

test("callback recusa state falso, cookie faltando e cancelamento", async () => {
  const r1 = await app.inject({ method: "GET", url: "/auth/login" });
  const state = new URL(r1.headers.location as string).searchParams.get("state")!;
  let r = await app.inject({ method: "GET", url: `/auth/callback?code=x&state=${state}` });
  assert.equal(r.headers.location, "/?erro=expirou");
  r = await app.inject({ method: "GET", url: `/auth/callback?code=x&state=${state}`, headers: { cookie: `mesadj_estado=${state}` } });
  assert.equal(r.headers.location, "/?erro=expirou", "o state só vale uma vez");
  r = await app.inject({ method: "GET", url: `/auth/callback?error=access_denied&state=qualquer` });
  assert.equal(r.headers.location, "/?erro=negado");
});

test("login completo guarda os tokens cifrados", async () => {
  await login();
  const t = repo.tokens.get("vixi")!;
  assert.ok(t);
  assert.ok(!t.access.includes("access-") && !t.refresh.includes("refresh-"), "tokens não podem ficar em texto puro");
  const eu = (await pedir("GET", "/api/eu")).json();
  assert.equal(eu.nome, "Vixi");
  assert.equal(eu.conectado, true);
  for (const s of repo.sessoes.keys()) assert.notEqual(s, sessao, "o banco guarda só o hash da sessão");
});

test("importa curtidas e playlist sem duplicar e sem apagar anotações", async () => {
  let r = await pedir("POST", "/api/biblioteca/importar", { fonte: "curtidas" });
  assert.deepEqual(r.json(), { lidas: 60, novas: 60 });
  r = await pedir("PATCH", "/api/musicas/faixa000000", { bpm: 124.5, tom: "8A", energia: 7, etiquetas: ["abertura"] });
  assert.equal(r.statusCode, 200);
  r = await pedir("POST", "/api/biblioteca/importar", { fonte: "curtidas" });
  assert.deepEqual(r.json(), { lidas: 60, novas: 0 });
  r = await pedir("POST", "/api/biblioteca/importar", { fonte: "playlist", playlistId: "minhaplaylist01" });
  assert.deepEqual(r.json(), { lidas: 2, novas: 1 });
  const m = (await pedir("GET", "/api/biblioteca")).json().musicas.find((x: { spotifyId: string }) => x.spotifyId === "faixa000000");
  assert.equal(m.bpm, 124.5);
  assert.deepEqual(m.fontes, ["curtidas", "minhaplaylist01"]);
  r = await pedir("POST", "/api/biblioteca/importar", { fonte: "playlist", playlistId: "outraplaylist01" });
  assert.equal(r.statusCode, 403);
});

test("valida anotações", async () => {
  assert.equal((await pedir("PATCH", "/api/musicas/faixa000001", { tom: "13A" })).statusCode, 400);
  assert.equal((await pedir("PATCH", "/api/musicas/faixa000001", { bpm: 500 })).statusCode, 400);
  assert.equal((await pedir("PATCH", "/api/musicas/faixa000001", { senha: "x" })).statusCode, 400);
  assert.equal((await pedir("PATCH", "/api/musicas/naoexiste000", { bpm: 120 })).statusCode, 404);
});

test("recusa escrita vinda de outro site", async () => {
  const r = await pedir("PATCH", "/api/musicas/faixa000001", { bpm: 120 }, { origin: "https://site-malicioso.com" });
  assert.equal(r.statusCode, 403);
});

test("renova o token uma vez só, mesmo com chamadas simultâneas", async () => {
  const t = repo.tokens.get("vixi")!;
  t.venceEm = new Date(Date.now() - 1000);
  const antes = sp.est.renovacoes;
  const rs = await Promise.all([pedir("GET", "/api/playlists"), pedir("GET", "/api/playlists"), pedir("GET", "/api/playlists")]);
  for (const r of rs) assert.equal(r.statusCode, 200);
  assert.equal(sp.est.renovacoes - antes, 1);
  assert.deepEqual(rs[0]!.json().playlists.map((p: { minha: boolean }) => p.minha), [true, false]);
});

test("token recusado pelo Spotify: renova e tenta de novo", async () => {
  sp.est.access = "access-trocado-no-spotify";
  const r = await pedir("GET", "/api/playlists");
  assert.equal(r.statusCode, 200);
});

test("espera quando o Spotify pede (429)", async () => {
  sp.est.um429 = true;
  const t0 = Date.now();
  const r = await pedir("GET", "/api/playlists");
  assert.equal(r.statusCode, 200);
  assert.ok(Date.now() - t0 >= 900);
});

test("sets: cria, edita e vira playlist na ordem", async () => {
  let r = await pedir("POST", "/api/sets", { nome: "Sexta", musicas: ["faixa000002", "faixa000001"] });
  assert.equal(r.statusCode, 201);
  const id = r.json().id;
  r = await pedir("PUT", `/api/sets/${id}`, { nome: "Sexta no baile", musicas: ["faixa000003", "faixa000002", "faixa000001"] });
  assert.equal(r.json().nome, "Sexta no baile");
  r = await pedir("POST", `/api/sets/${id}/spotify`);
  assert.equal(r.statusCode, 200);
  assert.match(r.json().playlistUrl, /open\.spotify\.com\/playlist/);
  assert.deepEqual(sp.est.playlistsCriadas.at(-1), { nome: "Sexta no baile", itens: ["spotify:track:faixa000003", "spotify:track:faixa000002", "spotify:track:faixa000001"] });
  assert.equal((await pedir("GET", "/api/sets")).json().sets[0].playlistUrl, r.json().playlistUrl);
  assert.equal((await pedir("DELETE", `/api/sets/${id}`)).statusCode, 200);
  assert.equal((await pedir("POST", "/api/sets", { nome: "x", musicas: ["../../etc"] })).statusCode, 400);
});

test("refresh vencido: apaga os tokens e pede para conectar de novo", async () => {
  sp.est.recusarRefresh = true;
  repo.tokens.get("vixi")!.venceEm = new Date(0);
  const r = await pedir("GET", "/api/playlists");
  assert.equal(r.statusCode, 401);
  assert.equal(r.json().erro, "reconectar");
  assert.equal(repo.tokens.has("vixi"), false);
  assert.equal((await pedir("GET", "/api/eu")).json().conectado, false);
  sp.est.recusarRefresh = false;
});

test("sair encerra a sessão", async () => {
  await login();
  assert.equal((await pedir("POST", "/auth/sair")).statusCode, 200);
  assert.equal((await pedir("GET", "/api/eu")).statusCode, 401);
});

test("a página sai com proteção de conteúdo", async () => {
  const r = await app.inject({ method: "GET", url: "/" });
  assert.equal(r.statusCode, 200);
  assert.match(String(r.headers["content-security-policy"]), /default-src 'self'/);
  assert.match(r.body, /Entrar com Spotify/);
});
