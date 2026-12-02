import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes, picks, profiles, rankings, userInterests, userPrefs } from "@/lib/db/schema";
import { DEFAULT_INTERESTS, DEFAULT_PREFS, type InterestScores, type Interests, type NoteBody, type Prefs, type RankingData, type ResumeProfile } from "@/lib/types";

export async function getProfile(userId: string) {
  const [r] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  if (!r) return null;
  return { profile: r.profile as ResumeProfile, profileHash: r.profileHash };
}

/** Stores the extracted profile (never the PDF). */
export async function saveProfile(userId: string, profile: ResumeProfile) {
  const profileHash = createHash("sha256").update(JSON.stringify(profile)).digest("hex").slice(0, 16);
  await db
    .insert(profiles)
    .values({ userId, profile, profileHash })
    .onConflictDoUpdate({ target: profiles.userId, set: { profile, profileHash, updatedAt: new Date() } });
  return profileHash;
}

export async function getPrefs(userId: string): Promise<Prefs> {
  const [r] = await db.select().from(userPrefs).where(eq(userPrefs.userId, userId));
  return { ...DEFAULT_PREFS, ...((r?.prefs as Partial<Prefs>) ?? {}) };
}

export async function savePrefs(userId: string, prefs: Prefs) {
  await db
    .insert(userPrefs)
    .values({ userId, prefs })
    .onConflictDoUpdate({ target: userPrefs.userId, set: { prefs, updatedAt: new Date() } });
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

/** Notes written for the student's current resume profile. Older ones are ignored, not deleted. */
export async function getNotes(userId: string, profileHash: string): Promise<Record<number, NoteBody>> {
  const rows = await db.select().from(notes).where(and(eq(notes.userId, userId), eq(notes.profileHash, profileHash)));
  return Object.fromEntries(rows.map((r) => [r.openingId, r.body as NoteBody]));
}

export async function saveNote(userId: string, openingId: number, profileHash: string, body: NoteBody) {
  await db
    .insert(notes)
    .values({ userId, openingId, profileHash, body })
    .onConflictDoUpdate({ target: [notes.userId, notes.openingId], set: { profileHash, body, createdAt: new Date() } });
}

export async function getInterests(userId: string) {
  const [r] = await db.select().from(userInterests).where(eq(userInterests.userId, userId));
  return {
    interests: { ...DEFAULT_INTERESTS, ...((r?.data as Partial<Interests>) ?? {}) } as Interests,
    scores: (r?.scores ?? {}) as InterestScores,
    hash: r?.hash ?? "",
  };
}

export async function saveInterests(userId: string, interests: Interests, scores: InterestScores, hash: string) {
  await db
    .insert(userInterests)
    .values({ userId, data: interests, scores, hash })
    .onConflictDoUpdate({ target: userInterests.userId, set: { data: interests, scores, hash, updatedAt: new Date() } });
}
