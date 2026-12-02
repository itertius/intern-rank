import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user as userTable } from "@/lib/db/schema";
import { requireUser } from "@/lib/session";
import { getPicks, getProfile, getRanking } from "@/lib/store";
import { getUsage } from "@/lib/usage";
import { DEFAULT_PREFS } from "@/lib/types";

export async function GET() {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const [stored, ranking, picks, usage] = await Promise.all([getProfile(user.id), getRanking(user.id), getPicks(user.id), getUsage(user.id)]);
  return Response.json({
    user: { name: user.name, email: user.email },
    profile: stored?.profile ?? null,
    prefs: stored?.prefs ?? DEFAULT_PREFS,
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
