import { fetchOpenings, PortalAuthError } from "@/lib/portal";
import { localScores } from "@/lib/prefilter";
import { aiRank, extractProfile, merge } from "@/lib/rank";
import type { RankEvent } from "@/lib/types";

export const maxDuration = 300;
const MAX_BYTES = 4 * 1024 * 1024;
const TOP_N = 30;

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("resume");
  if (!(file instanceof File) || file.type !== "application/pdf") {
    return Response.json({ error: "Upload a PDF file." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return Response.json({ error: "PDF must be under 4 MB." }, { status: 413 });
  const pdf = new Uint8Array(await file.arrayBuffer());

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: RankEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        send({ type: "step", step: "resume", message: "Reading your resume" });
        const [profile, openings] = await Promise.all([
          extractProfile(pdf),
          (send({ type: "step", step: "openings", message: "Fetching openings from the portal" }), fetchOpenings()),
        ]);
        send({ type: "step", step: "prefilter", message: `Scoring ${openings.length} openings locally` });
        const local = localScores(openings, profile);
        const top = [...openings].sort((a, b) => (local.get(b.openingId) || 0) - (local.get(a.openingId) || 0)).slice(0, TOP_N);
        send({ type: "step", step: "rank", message: `Claude is reviewing the best ${top.length}` });
        const ai = await aiRank(profile, top);
        send({ type: "result", profile, ranked: merge(openings, local, ai) });
      } catch (err) {
        console.error(err);
        if (err instanceof PortalAuthError) {
          send({ type: "error", code: "portal-auth", message: "Portal session cookie expired. Update PORTAL_COOKIE." });
        } else {
          send({ type: "error", code: "other", message: err instanceof Error ? err.message : "Something went wrong" });
        }
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
