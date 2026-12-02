import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { openingsSnapshot } from "@/lib/db/schema";
import { fetchOpenings, fetchSession } from "@/lib/portal";
import type { Opening, SessionInfo } from "@/lib/types";

const FRESH_MS = 10 * 60 * 1000;

export type OpeningsData = { openings: Opening[]; session: SessionInfo | null; staleSince: string | null };

/**
 * Portal data shared by everyone. A snapshot in Neon doubles as a 10-minute cache
 * (so N students are not N portal hits) and as the fallback when the portal cookie expires.
 */
export async function getOpenings(): Promise<OpeningsData> {
  const [snap] = await db.select().from(openingsSnapshot).where(eq(openingsSnapshot.id, 1));
  const saved = snap?.data as { openings: Opening[]; session: SessionInfo | null } | undefined;
  if (snap && saved && Date.now() - snap.fetchedAt.getTime() < FRESH_MS) return { ...saved, staleSince: null };
  try {
    const [openings, session] = await Promise.all([fetchOpenings(), fetchSession()]);
    const data = { openings, session };
    const now = new Date();
    await db
      .insert(openingsSnapshot)
      .values({ id: 1, data, fetchedAt: now })
      .onConflictDoUpdate({ target: openingsSnapshot.id, set: { data, fetchedAt: now } });
    return { ...data, staleSince: null };
  } catch (err) {
    if (snap && saved) {
      console.error("portal fetch failed, serving snapshot", err);
      return { ...saved, staleSince: snap.fetchedAt.toISOString() };
    }
    throw err;
  }
}
