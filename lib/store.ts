import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { picks, profiles, rankings } from "@/lib/db/schema";
import { DEFAULT_PREFS, type Prefs, type RankingData, type ResumeProfile } from "@/lib/types";

export async function getProfile(userId: string) {
  const [r] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  if (!r) return null;
  return { profile: r.profile as ResumeProfile, profileHash: r.profileHash, prefs: { ...DEFAULT_PREFS, ...(r.prefs as Partial<Prefs>) } };
}

/** Stores the extracted profile (never the PDF). Keeps existing prefs. */
export async function saveProfile(userId: string, profile: ResumeProfile) {
  const profileHash = createHash("sha256").update(JSON.stringify(profile)).digest("hex").slice(0, 16);
  await db
    .insert(profiles)
    .values({ userId, profile, profileHash })
    .onConflictDoUpdate({ target: profiles.userId, set: { profile, profileHash, updatedAt: new Date() } });
  return profileHash;
}

export async function savePrefs(userId: string, prefs: Prefs) {
  await db.update(profiles).set({ prefs, updatedAt: new Date() }).where(eq(profiles.userId, userId));
}

export async function getRanking(userId: string) {
  const [r] = await db.select().from(rankings).where(eq(rankings.userId, userId));
  return r ? (r.data as RankingData) : null;
}

export async function saveRanking(userId: string, data: RankingData) {
  await db
    .insert(rankings)
    .values({ userId, data })
    .onConflictDoUpdate({ target: rankings.userId, set: { data, createdAt: new Date() } });
}

export async function getPicks(userId: string): Promise<number[]> {
  const [r] = await db.select().from(picks).where(eq(picks.userId, userId));
  return r?.ids ?? [];
}

export async function savePicks(userId: string, ids: number[]) {
  await db
    .insert(picks)
    .values({ userId, ids })
    .onConflictDoUpdate({ target: picks.userId, set: { ids, updatedAt: new Date() } });
}
