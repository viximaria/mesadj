import { z } from "zod";

/** Lê e valida as variáveis de ambiente. Falha logo na partida se faltar algo. */
const esquema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  BASE_URL: z.string().url(),
  SPOTIFY_CLIENT_ID: z.string().min(1),
  SPOTIFY_CLIENT_SECRET: z.string().min(1),
  SPOTIFY_REDIRECT_URI: z.string().url().optional(),
  SPOTIFY_SCOPES: z
    .string()
    .default("user-library-read playlist-read-private playlist-read-collaborative playlist-modify-private"),
  SPOTIFY_ACCOUNTS_URL: z.string().url().default("https://accounts.spotify.com"),
  SPOTIFY_API_URL: z.string().url().default("https://api.spotify.com/v1"),
  MONGODB_URI: z.string().min(1),
  MONGODB_DB: z.string().default("mesadj"),
  /** 32 bytes em base64. Gere com `npm run chave`. */
  CHAVE_TOKENS: z
    .string()
    .refine((v) => Buffer.from(v, "base64").length === 32, "CHAVE_TOKENS precisa ter 32 bytes em base64 (use npm run chave)"),
  SESSAO_DIAS: z.coerce.number().int().min(1).max(90).default(30),
  LIMITE_IMPORTACAO: z.coerce.number().int().min(50).max(10000).default(1000),
  CABINE_URL: z.string().url().optional(),
});

export type Config = z.infer<typeof esquema> & {
  redirectUri: string;
  cookieSeguro: boolean;
  chave: Buffer;
};

export function lerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(env);
  if (!r.success) {
    const faltas = r.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuração inválida:\n${faltas}`);
  }
  const c = r.data;
  const base = c.BASE_URL.replace(/\/$/, "");
  return {
    ...c,
    BASE_URL: base,
    redirectUri: c.SPOTIFY_REDIRECT_URI ?? `${base}/auth/callback`,
    cookieSeguro: base.startsWith("https://"),
    chave: Buffer.from(c.CHAVE_TOKENS, "base64"),
  };
}
