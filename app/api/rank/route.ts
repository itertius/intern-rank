import { connection } from "next/server";
import { PortalAuthError } from "@/lib/portal";
import { getOpenings } from "@/lib/openings";
import { localScores } from "@/lib/prefilter";
import { aiRank, extractProfile } from "@/lib/rank";
import { merge } from "@/lib/merge";
import { requireUser } from "@/lib/session";
import { getProfile, saveProfile, saveRanking } from "@/lib/store";
import { consume, getUsage, LIMITS, refund } from "@/lib/usage";
import type { RankEvent, ResumeProfile } from "@/lib/types";

export const maxDuration = 300;
const MAX_BYTES = 4 * 1024 * 1024;
const TOP_N = 30;

const isQuota = (err: unknown) =>
  (err as { statusCode?: number })?.statusCode === 429 || /quota|RESOURCE_EXHAUSTED|rate.?limit/i.test(String((err as Error)?.message));

export async function POST(req: Request) {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;

  // Either a multipart PDF upload, or {useSaved:true} to re-rank from the stored profile.
  let pdf: Uint8Array | null = null;
  let saved: ResumeProfile | null = null;
  if ((req.headers.get("content-type") || "").includes("application/json")) {
    const stored = await getProfile(user.id);
    if (!stored) return Response.json({ error: "No saved resume yet. Upload a PDF first." }, { status: 400 });
    saved = stored.profile;
  } else {
    const file = (await req.formData()).get("resume");
    if (!(file instanceof File) || file.type !== "application/pdf") return Response.json({ error: "Upload a PDF file." }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ error: "PDF must be under 4 MB." }, { status: 413 });
    pdf = new Uint8Array(await file.arrayBuffer());
  }

  if (!(await consume(user.id, "rank")).ok) {
    return Response.json({ error: `Daily limit reached (${LIMITS.rank} rankings a day). Come back tomorrow.`, code: "cap" }, { status: 429 });
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: RankEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        send({ type: "step", step: "resume", message: pdf ? "Reading your resume" : "Using your saved resume" });
        const [profile, data] = await Promise.all([
          pdf ? extractProfile(pdf) : Promise.resolve(saved!),
          (send({ type: "step", step: "openings", message: "Fetching openings from the portal" }), getOpenings()),
        ]);
        const { openings, staleSince } = data;
        if (pdf) await saveProfile(user.id, profile);
        send({ type: "step", step: "prefilter", message: `Scoring ${openings.length} openings locally` });
        const local = localScores(openings, profile);
        const top = [...openings].sort((a, b) => (local.get(b.openingId) || 0) - (local.get(a.openingId) || 0)).slice(0, TOP_N);
        send({ type: "step", step: "rank", message: `Gemini is reviewing the best ${top.length}` });
        const ai = await aiRank(profile, top);
        await saveRanking(user.id, {
          ai: [...ai.values()].map((r) => ({ openingId: r.openingId, score: r.score, reasons: r.reasons, gaps: r.gaps })),
          local: [...local.entries()],
        });
        send({ type: "result", profile, ranked: merge(openings, local, ai), usage: await getUsage(user.id), staleSince });
      } catch (err) {
        console.error(err);
        await refund(user.id, "rank").catch(() => {});
        if (err instanceof PortalAuthError) send({ type: "error", code: "portal-auth", message: "Portal session cookie expired." });
        else if (isQuota(err)) send({ type: "error", code: "ai-quota", message: "The AI service is busy. Wait a minute and try again. Your last ranking is still saved." });
        else send({ type: "error", code: "other", message: err instanceof Error ? err.message : "Something went wrong" });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
