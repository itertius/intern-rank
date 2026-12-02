import { connection } from "next/server";
import { createHash } from "node:crypto";
import { getOpenings } from "@/lib/openings";
import { scoreInterests } from "@/lib/rank";
import { requireUser } from "@/lib/session";
import { getInterests, saveInterests } from "@/lib/store";
import { consume, getUsage, LIMITS, refund } from "@/lib/usage";
import type { InterestScores, Interests } from "@/lib/types";

export const maxDuration = 120;

const hashOf = (i: Interests) =>
  createHash("sha256").update(JSON.stringify({ t: [...i.tags].sort(), n: i.note.trim() })).digest("hex").slice(0, 16);

/**
 * Save interests. Tags/note changed -> score every opening (one AI call, counted).
 * Only the weight changed (or nothing) -> just save, no AI.
 */
export async function POST(req: Request) {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const b = await req.json().catch(() => null);
  const tags: unknown = b?.tags, note: unknown = b?.note, weight = Number(b?.weight);
  if (!Array.isArray(tags) || tags.length > 12 || !tags.every((t) => typeof t === "string" && t.length > 0 && t.length <= 60)) return Response.json({ error: "Bad interests" }, { status: 400 });
  if (typeof note !== "string" || note.length > 300 || !(weight >= 0 && weight <= 1)) return Response.json({ error: "Bad interests" }, { status: 400 });
  const interests: Interests = { tags: [...new Set(tags as string[])], note: note.trim(), weight };
  const hash = hashOf(interests);

  const prev = await getInterests(user.id);
  const empty = !interests.tags.length && !interests.note;
  if (empty) {
    await saveInterests(user.id, interests, {}, "");
    return Response.json({ interests, scores: {}, usage: await getUsage(user.id) });
  }
  if (prev.hash === hash && Object.keys(prev.scores).length) {
    await saveInterests(user.id, interests, prev.scores, hash);
    return Response.json({ interests, scores: prev.scores, usage: await getUsage(user.id) });
  }

  if (!(await consume(user.id, "interests")).ok) {
    return Response.json({ error: `Daily limit reached (${LIMITS.interests} interest rankings a day). Come back tomorrow.`, code: "cap" }, { status: 429 });
  }
  try {
    const { openings } = await getOpenings();
    const ai = await scoreInterests(interests, openings);
    const scores: InterestScores = {};
    for (const o of openings) {
      const matched = interests.tags.filter((t) => o.tags.includes(t));
      const tagScore = interests.tags.length ? Math.min(100, Math.round((100 * matched.length) / Math.min(interests.tags.length, 3))) : null;
      const a = ai.get(o.openingId);
      const score = a ? Math.round(tagScore == null ? a.score : 0.7 * a.score + 0.3 * tagScore) : (tagScore ?? 0);
      scores[o.openingId] = { score, reason: a?.reason || (matched.length ? `Tagged ${matched.join(", ")}` : "No clear match") };
    }
    await saveInterests(user.id, interests, scores, hash);
    return Response.json({ interests, scores, usage: await getUsage(user.id) });
  } catch (err) {
    console.error(err);
    await refund(user.id, "interests").catch(() => {});
    const quota = (err as { statusCode?: number })?.statusCode === 429 || /quota|RESOURCE_EXHAUSTED/i.test(String((err as Error)?.message));
    return Response.json(
      { error: quota ? "The AI service is busy. Wait a minute and try again." : "Couldn't score your interests. Try again.", code: quota ? "ai-quota" : "other" },
      { status: quota ? 429 : 500 },
    );
  }
}
