import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user as userTable } from "@/lib/db/schema";
import { requireUser } from "@/lib/session";
import { getInterests, getNotes, getPicks, getPrefs, getProfile, getRanking } from "@/lib/store";
import { getUsage } from "@/lib/usage";

export async function GET() {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const [stored, prefs, ranking, picks, usage, int] = await Promise.all([getProfile(user.id), getPrefs(user.id), getRanking(user.id), getPicks(user.id), getUsage(user.id), getInterests(user.id)]);
  const noteMap = stored ? await getNotes(user.id, stored.profileHash) : {};
  return Response.json({
    notes: noteMap,
    interests: int.interests,
    interestScores: int.scores,
    user: { name: user.name, email: user.email },
    profile: stored?.profile ?? null,
    prefs,
    ranking,
    picks,
    usage,
  });
}

/** Delete everything stored about this user. Cascades to sessions, profile, ranking, picks, notes, usage. */
export async function DELETE() {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  await db.delete(userTable).where(eq(userTable.id, user.id));
  return Response.json({ ok: true });
}
