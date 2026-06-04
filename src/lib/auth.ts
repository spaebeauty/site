/* ============================================================
   Autenticação simples por senha para o painel admin.
   - Usa Web Crypto (HMAC-SHA256) → funciona em Edge e Node.
   - Cookie httpOnly assinado; sem libs externas.
   ============================================================ */

export const COOKIE_NAME = "spa_admin";

const SECRET = process.env.SESSION_SECRET || "dev-insecure-secret-change-me";
const PAYLOAD = "admin-authenticated";

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(value: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return toHex(sig);
}

/** Gera o valor do cookie de sessão (payload + assinatura). */
export async function createSessionToken(): Promise<string> {
  const sig = await hmac(PAYLOAD);
  return `${PAYLOAD}.${sig}`;
}

/** Valida o cookie em tempo constante o suficiente para este caso. */
export async function verifySessionToken(
  token: string | undefined
): Promise<boolean> {
  if (!token) return false;
  const idx = token.lastIndexOf(".");
  if (idx < 0) return false;
  const value = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (value !== PAYLOAD) return false;
  const expected = await hmac(PAYLOAD);
  if (sig.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

/** Confere a senha enviada no login contra a env. */
export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  if (password.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < password.length; i++) {
    diff |= password.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
