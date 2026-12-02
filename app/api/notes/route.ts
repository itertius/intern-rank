import { connection } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes } from "@/lib/db/schema";
import { getOpenings } from "@/lib/openings";
import { tailorNotes } from "@/lib/rank";
import { requireUser } from "@/lib/session";
import { getProfile, saveNote } from "@/lib/store";
import { consume, getUsage, LIMITS, refund } from "@/lib/usage";
import type { NoteBody } from "@/lib/types";

export const maxDuration = 120;

export async function POST(req: Request) {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const openingId = Number((await req.json().catch(() => null))?.openingId);
  if (!Number.isInteger(openingId)) return Response.json({ error: "Bad opening" }, { status: 400 });

  const stored = await getProfile(user.id);
  if (!stored) return Response.json({ error: "Upload your resume first." }, { status: 400 });

  // Same resume + same opening = reuse, no AI call and no quota used.
  const [hit] = await db.select().from(notes).where(and(eq(notes.userId, user.id), eq(notes.openingId, openingId)));
  if (hit && hit.profileHash === stored.profileHash) {
    return Response.json({ note: hit.body as NoteBody, usage: await getUsage(user.id) });
  }

  const { openings } = await getOpenings();
  const opening = openings.find((o) => o.openingId === openingId);
  if (!opening) return Response.json({ error: "Opening not found" }, { status: 404 });

  if (!(await consume(user.id, "notes")).ok) {
    return Response.json({ error: `Daily limit reached (${LIMITS.notes} tailor notes a day). Come back tomorrow.`, code: "cap" }, { status: 429 });
  }
  try {
    const note = await tailorNotes(stored.profile, opening);
    await saveNote(user.id, openingId, stored.profileHash, note);
    return Response.json({ note, usage: await getUsage(user.id) });
  } catch (err) {
    console.error(err);
    await refund(user.id, "notes").catch(() => {});
    const quota = (err as { statusCode?: number })?.statusCode === 429 || /quota|RESOURCE_EXHAUSTED/i.test(String((err as Error)?.message));
    return Response.json(
      { error: quota ? "The AI service is busy. Wait a minute and try again." : "Couldn't write notes. Try again.", code: quota ? "ai-quota" : "other" },
      { status: quota ? 429 : 500 },
    );
  }
}
