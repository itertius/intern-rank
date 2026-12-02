/**
 * data/raw/reviews-raw.json (private, gitignored)  ->  data/ratings.json (aggregated, safe to commit)
 * 1) Gemini scores each review 1-5 (sentiment over tasks + notes + "recommend company" flag)
 * 2) sheet company names are matched to portal companyIds (normalised string match, Gemini for leftovers)
 * 3) per-company average + count + a one-line paraphrased summary. No raw review text is written.
 *
 * Usage: npx tsx --env-file=.env.local scripts/score-reviews.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { fetchOpenings } from "../lib/portal";

const MODEL = google(process.env.GEMINI_MODEL || "gemini-2.5-flash");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Raw = { sheetRow: number; company?: string | null; position?: string | null; tasks?: string | null; other?: string | null; recommendCompany?: "recommend" | "not_recommend" | null };

async function gen<T extends z.ZodType>(schema: T, prompt: string): Promise<z.infer<T>> {
  for (let i = 0; ; i++) {
    try { return (await generateText({ model: MODEL, output: Output.object({ schema }), prompt })).output as z.infer<T>; }
    catch (e) { if (i >= 4) throw e; await sleep(15000 * (i + 1)); }
  }
}

const norm = (s: string) =>
  s.toLowerCase()
    .replace(/บริษัท|จำกัด|\(มหาชน\)|มหาชน|co\.?,?|ltd\.?|limited|public|company|corporation|corp\.?|inc\.?/g, "")
    .replace(/[^a-z0-9฀-๿]/g, "");

async function main() {
  const raw: Raw[] = JSON.parse(readFileSync("data/raw/reviews-raw.json", "utf8")).filter((r: Raw) => r.company);
  console.log("reviews with company:", raw.length);

  // 1) sentiment
  const ScoreSchema = z.object({ items: z.array(z.object({
    sheetRow: z.number(),
    stars: z.number().int().min(1).max(5).describe("1 = very negative experience, 3 = mixed/neutral, 5 = very positive"),
    summary: z.string().describe("One short neutral sentence paraphrasing the review (no names, no quotes), max 20 words, in English"),
  })) });
  const scores = new Map<number, { stars: number; summary: string }>();
  for (let i = 0; i < raw.length; i += 8) {
    const batch = raw.slice(i, i + 8);
    const out = await gen(ScoreSchema, `Rate each internship review from a Thai CS student on 1-5 stars (overall experience: mentoring, work quality, learning, pay/perks, environment). Use the written text AND the recommend flag (recommend leans up, not_recommend leans down). Be calibrated: use the full range.\n\n${JSON.stringify(batch.map((r) => ({ sheetRow: r.sheetRow, company: r.company, position: r.position, tasks: r.tasks, otherNotes: r.other, recommendCompany: r.recommendCompany })))}`);
    for (const x of out.items) scores.set(x.sheetRow, { stars: x.stars, summary: x.summary });
    console.log(`scored ${Math.min(i + 8, raw.length)}/${raw.length}`);
    await sleep(4000);
  }

  // 2) company matching
  const openings = await fetchOpenings();
  const companies = new Map<number, { id: number; nameEn: string; nameTh: string }>();
  for (const o of openings) companies.set(o.company.id, { id: o.company.id, nameEn: o.company.nameEn, nameTh: o.company.nameTh });
  const byNorm = new Map<string, number>();
  for (const c of companies.values()) for (const n of [c.nameEn, c.nameTh]) if (norm(n)) byNorm.set(norm(n), c.id);

  const sheetNames = [...new Set(raw.map((r) => r.company!))];
  const map = new Map<string, number | null>();
  const unmatched: string[] = [];
  for (const n of sheetNames) {
    const k = norm(n);
    const hit = byNorm.get(k) ?? [...byNorm].find(([key]) => key.length > 4 && k.length > 4 && (key.includes(k) || k.includes(key)))?.[1];
    if (hit) map.set(n, hit); else unmatched.push(n);
  }
  if (unmatched.length) {
    const MatchSchema = z.object({ matches: z.array(z.object({ sheetName: z.string(), companyId: z.number().nullable() })) });
    const out = await gen(MatchSchema, `Match each sheet company name to the same company in the portal list (Thai and English names; same legal entity or brand/group only). Use null when there is no confident match.\n\nSHEET NAMES:\n${JSON.stringify(unmatched)}\n\nPORTAL COMPANIES:\n${JSON.stringify([...companies.values()])}`);
    for (const m of out.matches) map.set(m.sheetName, m.companyId && companies.has(m.companyId) ? m.companyId : null);
  }
  console.log("matched", [...map.values()].filter(Boolean).length, "of", sheetNames.length, "sheet companies");
  console.log("unmatched:", [...map].filter(([, v]) => !v).map(([k]) => k));

  // 3) aggregate
  const agg = new Map<number, { stars: number[]; summaries: string[] }>();
  for (const r of raw) {
    const id = map.get(r.company!); const s = scores.get(r.sheetRow);
    if (!id || !s) continue;
    const a = agg.get(id) ?? { stars: [], summaries: [] };
    a.stars.push(s.stars); a.summaries.push(s.summary); agg.set(id, a);
  }
  const ratings: Record<string, { stars: number; count: number; highlights: string[] }> = {};
  for (const [id, a] of agg) {
    ratings[id] = { stars: Math.round((a.stars.reduce((x, y) => x + y, 0) / a.stars.length) * 10) / 10, count: a.stars.length, highlights: a.summaries.slice(0, 3) };
  }
  writeFileSync("data/ratings.json", JSON.stringify({ generatedAt: new Date().toISOString(), source: "CEDT Internship Review 2026", ratings }, null, 2));
  console.log("wrote data/ratings.json:", Object.keys(ratings).length, "companies");
}
main().catch((e) => { console.error(e); process.exit(1); });
