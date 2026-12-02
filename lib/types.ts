import { z } from "zod";

export const ResumeProfileSchema = z.object({
  summary: z.string().describe("2-3 sentence summary of the candidate"),
  skills: z.array(z.string()).describe("Technical skills, languages, frameworks, tools"),
  experience: z.array(z.string()).describe("Short bullets of projects / jobs / internships"),
  interests: z.array(z.string()).describe("Domains or role types the candidate seems drawn to"),
  yearOfStudy: z.string().nullable().describe("Year of study if stated"),
});
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;

export const NotesSchema = z.object({
  highlight: z.array(z.string()).max(3).describe("What from the resume to lead with for this opening, each naming concrete resume evidence"),
  strengthen: z.array(z.string()).max(3).describe("Gaps or weak spots to address in the application, each with a concrete suggestion"),
  talkingPoint: z.string().describe("One sentence the student could use to open a cover note"),
});
export type NoteBody = z.infer<typeof NotesSchema>;

export const AiRankingSchema = z.object({
  rankings: z.array(
    z.object({
      openingId: z.number(),
      score: z.number().min(0).max(100).describe("Fit score 0-100"),
      reasons: z.array(z.string()).max(3).describe("Why it fits, concrete, cite resume evidence"),
      gaps: z.array(z.string()).max(2).describe("Missing skills or concerns"),
    }),
  ),
});

export type Opening = {
  openingId: number;
  company: { id: number; nameEn: string; nameTh: string; logoUrl: string | null; website: string | null };
  title: string;
  description: string;
  requirements: string;
  tags: string[];
  quota: number;
  pay: number | null;
  payUnit: string | null;
  workingCondition: string | null;
  office: string | null;
  startDate: string | null;
  endDate: string | null;
  isAcceptingApplication: boolean;
  draftCount: number;
  portalUrl: string;
  rating: { stars: number; count: number; highlights: string[] } | null;
};

export type RankedOpening = Opening & {
  score: number;
  aiReviewed: boolean;
  reasons: string[];
  gaps: string[];
};

export type RankEvent =
  | { type: "step"; step: "resume" | "openings" | "prefilter" | "rank"; message: string }
  | { type: "result"; profile: ResumeProfile; ranked: RankedOpening[]; usage: Usage; staleSince: string | null }
  | { type: "error"; message: string; code?: "portal-auth" | "ai-quota" | "cap" | "other" };

/** Saved ranking: AI reviews + local scores. Re-joined with live openings via merge(). */
export type RankingData = {
  ai: { openingId: number; score: number; reasons: string[]; gaps: string[] }[];
  local: [number, number][];
};

export type Usage = { unlimited?: boolean; rank: { used: number; limit: number }; notes: { used: number; limit: number }; interests: { used: number; limit: number } };

/** What the student wants to do. weight = how much it counts against resume fit (0 = resume only). */
export type Interests = { tags: string[]; note: string; weight: number };
export const DEFAULT_INTERESTS: Interests = { tags: [], note: "", weight: 0.4 };
export type InterestScores = Record<number, { score: number; reason: string }>;

export const InterestScoresSchema = z.object({
  scores: z.array(
    z.object({
      openingId: z.number(),
      score: z.number().min(0).max(100).describe("How well the opening matches what the student WANTS to do, 0-100"),
      reason: z.string().describe("At most 12 words on why"),
    }),
  ),
});

export type Prefs = { minPay: number | null; modes: string[]; strict: boolean };
export const DEFAULT_PREFS: Prefs = { minPay: null, modes: [], strict: false };

export type SessionInfo = {
  title: string;
  groupTitle: string;
  slots: number;
  rankingDeadline: string | null;
};

/** An opening as shown in the UI: always an Opening, plus ranking data once a resume has been scored. */
export type Item = Opening & Partial<RankedOpening>;
