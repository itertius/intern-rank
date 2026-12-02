import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { AiRankingSchema, ResumeProfileSchema, type Opening, type RankedOpening, type ResumeProfile } from "./types";

const MODEL = google(process.env.GEMINI_MODEL || "gemini-2.5-flash");

export async function extractProfile(pdf: Uint8Array): Promise<ResumeProfile> {
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: ResumeProfileSchema }),
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "Extract a structured profile from this resume. Only use facts present in the document." },
          { type: "file", data: pdf, mediaType: "application/pdf" },
        ],
      },
    ],
  });
  return output;
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

export async function aiRank(profile: ResumeProfile, candidates: Opening[]) {
  const list = candidates.map((o) => ({
    openingId: o.openingId,
    company: o.company.nameEn || o.company.nameTh,
    title: o.title,
    tags: o.tags,
    workingCondition: o.workingCondition,
    description: clip(o.description, 700),
    requirements: clip(o.requirements, 400),
  }));
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: AiRankingSchema }),
    system:
      "You rank internship openings for a Thai university computer-engineering student. Score honestly: 90+ only for strong, evidenced fit; spread scores. Reasons must cite concrete resume evidence. Return an entry for every opening given.",
    prompt: `CANDIDATE PROFILE:\n${JSON.stringify(profile)}\n\nOPENINGS:\n${JSON.stringify(list)}`,
  });
  return new Map(output.rankings.map((r) => [r.openingId, r]));
}

export function merge(
  openings: Opening[],
  local: Map<number, number>,
  ai: Map<number, { score: number; reasons: string[]; gaps: string[] }>,
): RankedOpening[] {
  return openings
    .map((o): RankedOpening => {
      const a = ai.get(o.openingId);
      return a
        ? { ...o, score: Math.round(a.score), aiReviewed: true, reasons: a.reasons, gaps: a.gaps }
        : // un-reviewed: capped below AI-reviewed range so ordering stays meaningful
          { ...o, score: Math.min(Math.round((local.get(o.openingId) || 0) * 0.5), 49), aiReviewed: false, reasons: [], gaps: [] };
    })
    .sort((a, b) => Number(b.aiReviewed) - Number(a.aiReviewed) || b.score - a.score);
}
