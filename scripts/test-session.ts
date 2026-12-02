// Dev-only: create (or remove) a throwaway signed-in test user. Usage: tsx scripts/test-session.ts [create|remove]
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { auth } = await import("../lib/auth");
  const { serializeSignedCookie } = await import("better-call");
  const { db } = await import("../lib/db");
  const { user } = await import("../lib/db/schema");
  const { eq } = await import("drizzle-orm");
  const email = "test.user@student.chula.ac.th";
  if (process.argv[2] === "remove") {
    await db.delete(user).where(eq(user.email, email));
    console.log("removed");
    return;
  }
  const ctx = await auth.$context;
  const existing = await ctx.internalAdapter.findUserByEmail(email);
  const u = existing?.user ?? (await (ctx.internalAdapter.createUser as unknown as (u: object) => Promise<{ id: string }>)({ email, name: "Test User", emailVerified: true }));
  const s = await ctx.internalAdapter.createSession(u.id);
  const name = ctx.authCookies.sessionToken.name;
  const signed = await serializeSignedCookie(name, s.token, ctx.secret, { path: "/" });
  console.log(signed.split(";")[0]);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
