import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { AiRankingSchema, InterestScoresSchema, NotesSchema, ResumeProfileSchema, type Interests, type NoteBody, type Opening, type ResumeProfile } from "./types";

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

export async function tailorNotes(profile: ResumeProfile, o: Opening): Promise<NoteBody> {
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: NotesSchema }),
    system:
      "You coach a Thai university computer-engineering student applying to ONE internship. Use only facts present in the candidate profile; never invent experience or skills. Be specific and short. If the profile lacks evidence for something the opening asks, say so in 'strengthen' instead of pretending.",
    prompt: `CANDIDATE PROFILE:\n${JSON.stringify(profile)}\n\nOPENING:\n${JSON.stringify({
      company: o.company.nameEn || o.company.nameTh,
      title: o.title,
      tags: o.tags,
      description: clip(o.description, 1500),
      requirements: clip(o.requirements, 800),
    })}`,
  });
  return output;
}

/** Scores every opening on how well it matches what the student WANTS (not what they can do). */
export async function scoreInterests(interests: Interests, openings: Opening[]) {
  const list = openings.map((o) => ({
    openingId: o.openingId,
    company: o.company.nameEn || o.company.nameTh,
    title: o.title,
    tags: o.tags,
    about: clip(o.description, 220),
  }));
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: InterestScoresSchema }),
    system:
      "You match internship openings to what a student WANTS to work on. Ignore whether they are qualified. Score 80+ only when the opening is clearly the kind of work they asked for; score 0-15 for anything they said they want to avoid. Spread scores. Return an entry for every opening given.",
    prompt: `STUDENT WANTS:\nTags: ${interests.tags.join(", ") || "(none)"}\nIn their words: ${interests.note || "(nothing)"}\n\nOPENINGS:\n${JSON.stringify(list)}`,
  });
  return new Map(output.scores.map((r) => [r.openingId, r]));
}
