import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { usage, user } from "@/lib/db/schema";
import type { Usage } from "@/lib/types";

export const LIMITS = { rank: 3, notes: 10, interests: 5 } as const;
export type Kind = keyof typeof LIMITS;

/** Day boundary in Bangkok time. */
const today = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

/** Owner accounts (ADMIN_EMAILS, comma-separated) have no daily caps. */
const ADMINS = (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

async function isUnlimited(userId: string) {
  if (!ADMINS.length) return false;
  const [u] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId)).limit(1);
  return !!u && ADMINS.includes(u.email.toLowerCase());
}

/** Atomically count one use. Returns ok:false if the daily cap is already reached. */
export async function consume(userId: string, kind: Kind) {
  if (await isUnlimited(userId)) return { ok: true };
  const limit = LIMITS[kind];
  const rows = await db
    .insert(usage)
    .values({ userId, day: today(), kind, count: 1 })
    .onConflictDoUpdate({
      target: [usage.userId, usage.day, usage.kind],
      set: { count: sql`${usage.count} + 1` },
      setWhere: sql`${usage.count} < ${limit}`,
    })
    .returning({ count: usage.count });
  return { ok: rows.length > 0 };
}

/** Give back a use when the AI call failed through no fault of the user. */
export async function refund(userId: string, kind: Kind) {
  if (await isUnlimited(userId)) return;
  await db
    .update(usage)
    .set({ count: sql`greatest(${usage.count} - 1, 0)` })
    .where(and(eq(usage.userId, userId), eq(usage.day, today()), eq(usage.kind, kind)));
}

export async function getUsage(userId: string): Promise<Usage> {
  if (await isUnlimited(userId)) {
    return { unlimited: true, rank: { used: 0, limit: 1e9 }, notes: { used: 0, limit: 1e9 }, interests: { used: 0, limit: 1e9 } };
  }
  const rows = await db.select().from(usage).where(and(eq(usage.userId, userId), eq(usage.day, today())));
  const used = (k: Kind) => rows.find((r) => r.kind === k)?.count ?? 0;
  return { rank: { used: used("rank"), limit: LIMITS.rank }, notes: { used: used("notes"), limit: LIMITS.notes }, interests: { used: used("interests"), limit: LIMITS.interests } };
}
