import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** Texto aleatório seguro para URLs (state, sessão, PKCE). */
export const aleatorio = (bytes = 32): string => randomBytes(bytes).toString("base64url");

export const sha256 = (texto: string): string => createHash("sha256").update(texto).digest("base64url");

/** Desafio PKCE (S256) a partir do verificador. */
export const desafioPkce = (verificador: string): string => sha256(verificador);

export function iguais(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** AES-256-GCM. Formato guardado: v1.iv.tag.cifra, tudo em base64url. */
export function cifrar(texto: string, chave: Buffer): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", chave, iv);
  const dados = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return ["v1", iv.toString("base64url"), c.getAuthTag().toString("base64url"), dados.toString("base64url")].join(".");
}

export function decifrar(guardado: string, chave: Buffer): string {
  const [v, iv, tag, dados] = guardado.split(".");
  if (v !== "v1" || !iv || !tag || !dados) throw new Error("Formato de token cifrado desconhecido");
  const d = createDecipheriv("aes-256-gcm", chave, Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(dados, "base64url")), d.final()]).toString("utf8");
}
