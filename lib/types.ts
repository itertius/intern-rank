import { z } from "zod";

export const ResumeProfileSchema = z.object({
  summary: z.string().describe("2-3 sentence summary of the candidate"),
  skills: z.array(z.string()).describe("Technical skills, languages, frameworks, tools"),
  experience: z.array(z.string()).describe("Short bullets of projects / jobs / internships"),
  interests: z.array(z.string()).describe("Domains or role types the candidate seems drawn to"),
  yearOfStudy: z.string().nullable().describe("Year of study if stated"),
});
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;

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
  | { type: "result"; profile: ResumeProfile; ranked: RankedOpening[] }
  | { type: "error"; message: string; code?: "portal-auth" | "other" };

export type SessionInfo = {
  title: string;
  groupTitle: string;
  slots: number;
  rankingDeadline: string | null;
};

/** An opening as shown in the UI: always an Opening, plus ranking data once a resume has been scored. */
export type Item = Opening & Partial<RankedOpening>;
