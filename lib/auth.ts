import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db, schema } from "@/lib/db";

const DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || "student.chula.ac.th").toLowerCase();
const EXTRA = (process.env.ALLOWED_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/** Only Chula student accounts (plus an explicit allow-list for the owner). */
export function emailAllowed(email: string | null | undefined): boolean {
  const e = (email || "").toLowerCase();
  return e.endsWith(`@${DOMAIN}`) || EXTRA.includes(e);
}

export const auth = betterAuth({
  // Both hosts serve the app; sign-in requests from either must pass the origin check.
  trustedOrigins: ["https://intern.witsanupong-kolakul.com", "https://intern-rank-gray.vercel.app"],
  database: drizzleAdapter(db, { provider: "pg", schema }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      hd: DOMAIN, // account-picker hint only; enforced below
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (u) => {
          if (!emailAllowed(u.email)) return false;
        },
      },
    },
  },
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  plugins: [nextCookies()],
});
