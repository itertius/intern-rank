import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { usage } from "@/lib/db/schema";
import type { Usage } from "@/lib/types";

export const LIMITS = { rank: 3, notes: 10, interests: 5 } as const;
export type Kind = keyof typeof LIMITS;

/** Day boundary in Bangkok time. */
const today = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

/** Atomically count one use. Returns ok:false if the daily cap is already reached. */
export async function consume(userId: string, kind: Kind) {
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
  await db
    .update(usage)
    .set({ count: sql`greatest(${usage.count} - 1, 0)` })
    .where(and(eq(usage.userId, userId), eq(usage.day, today()), eq(usage.kind, kind)));
}

export async function getUsage(userId: string): Promise<Usage> {
  const rows = await db.select().from(usage).where(and(eq(usage.userId, userId), eq(usage.day, today())));
  const used = (k: Kind) => rows.find((r) => r.kind === k)?.count ?? 0;
  return { rank: { used: used("rank"), limit: LIMITS.rank }, notes: { used: used("notes"), limit: LIMITS.notes }, interests: { used: used("interests"), limit: LIMITS.interests } };
}
