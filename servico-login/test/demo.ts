/**
 * Modo demonstração: roda a tela inteira sem Spotify de verdade e sem MongoDB.
 * Usa um Spotify simulado com 60 músicas e guarda tudo na memória (some ao parar).
 *   npm run demo   →   http://127.0.0.1:3100
 */
import { criarApp } from "../src/app.js";
import { lerConfig } from "../src/config.js";
import { RepositorioMemoria } from "./memoria.js";
import { spotifyFalso } from "./spotify-falso.js";

const porta = Number(process.env.PORT ?? 3100);
const sp = await spotifyFalso();
const c = lerConfig({
  BASE_URL: `http://127.0.0.1:${porta}`, PORT: String(porta),
  SPOTIFY_CLIENT_ID: "cliente", SPOTIFY_CLIENT_SECRET: "segredo", MONGODB_URI: "memoria",
  CHAVE_TOKENS: Buffer.alloc(32, 1).toString("base64"),
  SPOTIFY_ACCOUNTS_URL: sp.url, SPOTIFY_API_URL: `${sp.url}/v1`, CABINE_URL: process.env.CABINE_URL,
});
const app = await criarApp(c, new RepositorioMemoria(), { logger: false });
await app.listen({ port: porta, host: "127.0.0.1" });
console.log(`Demonstração em http://127.0.0.1:${porta} (Spotify simulado, nada é salvo)`);
