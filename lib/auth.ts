export const AUTH_COOKIE = "intern_auth";

export async function authToken(): Promise<string> {
  const pw = process.env.APP_PASSWORD || "";
  if (!pw) return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${pw}:intern-rank:v1`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
