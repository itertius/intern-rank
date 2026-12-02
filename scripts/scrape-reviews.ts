/**
 * Reads the "ฝึกงาน" review tab by screenshotting the rendered sheet in a Chrome
 * started with --remote-debugging-port=9222 (signed in by the user), then has Gemini
 * vision transcribe each screenshot. Output: data/raw/reviews-raw.json (gitignored).
 *
 * Usage: npx tsx --env-file=.env.local scripts/scrape-reviews.ts   (MAX_STEPS=3 for a dry run)
 */
import { chromium, type Page } from "playwright-core";
import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "data/raw/reviews-raw.json";
const SHOTS = process.env.SHOT_DIR; // optional: save screenshots here for debugging
const MAX_STEPS = Number(process.env.MAX_STEPS || 80);
const X_OFF = Number(process.env.X_OFF || 1500);
const STEP_PX = Number(process.env.STEP_PX || 450);
const MODEL = google(process.env.GEMINI_MODEL || "gemini-2.5-flash");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const LeftSchema = z.object({
  rows: z.array(z.object({
    sheetRow: z.number().describe("Row number from the grey row-header at the far left"),
    company: z.string().nullable(), position: z.string().nullable(),
    weeks: z.string().nullable(), pay: z.string().nullable(), workMode: z.string().nullable(),
  })),
});
const RightSchema = z.object({
  rows: z.array(z.object({
    sheetRow: z.number().describe("Row number from the grey row-header at the far left"),
    tasks: z.string().nullable().describe("Full text of the column 'งานที่ได้รับมอบหมาย' visible for this row"),
    other: z.string().nullable().describe("Full text of the column 'สิ่งอื่น ๆ นอกเหนือจากงาน'"),
    recommendCompany: z.enum(["recommend", "not_recommend"]).nullable().describe("Column 'แนะนำบริษัทมั้ย': แนะนำ=recommend, ไม่แนะนำ=not_recommend"),
  })),
});

async function ask<T extends z.ZodType>(schema: T, png: Buffer, what: string): Promise<z.infer<T>> {
  for (let attempt = 0; ; attempt++) {
    try {
      const { output } = await generateText({
        model: MODEL,
        output: Output.object({ schema }),
        messages: [{ role: "user", content: [
          { type: "text", text: `This is a screenshot of a Google Sheet of internship reviews (Thai). Transcribe ${what} for every data row that is visible, keyed by the row number in the grey header column at the far left. Ignore the purple header row. Copy text verbatim (Thai/English); if a row is cut off, transcribe only what is visible. Do not invent anything.` },
          { type: "image", image: png, mediaType: "image/png" },
        ] }],
      });
      return output as z.infer<T>;
    } catch (e) {
      if (attempt >= 4) throw e;
      await sleep(15000 * (attempt + 1));
    }
  }
}

async function setZoom100(page: Page) {
  await page.getByRole("combobox", { name: "ซูม" }).click();
  await page.getByRole("option", { name: "100%", exact: true }).click();
  await sleep(800);
}

async function main() {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const page = browser.contexts().flatMap((c) => c.pages()).find((p) => p.url().includes("docs.google.com/spreadsheets"));
  if (!page) throw new Error("Open the sheet in the debug Chrome first");
  await page.getByRole("button", { name: "ฝึกงาน", exact: true }).click();
  await sleep(1000);
  await setZoom100(page);
  const vp = page.viewportSize() ?? { width: 1470, height: 836 };
  await page.mouse.move(vp.width / 2, vp.height / 2 + 40);
  await page.mouse.wheel(-20000, -200000); // back to top-left
  await sleep(1000);
  const left = new Map<number, z.infer<typeof LeftSchema>["rows"][number]>();
  const right = new Map<number, z.infer<typeof RightSchema>["rows"][number]>();
  const longer = (a?: string | null, b?: string | null) => ((b?.length ?? 0) > (a?.length ?? 0) ? b : a) ?? null;

  let prev: Buffer | null = null;
  for (let step = 0; step < MAX_STEPS; step++) {
    const shotL = await page.screenshot();
    if (prev && shotL.equals(prev)) { console.log("end of sheet at step", step); break; }
    prev = shotL;
    await page.mouse.wheel(X_OFF, 0); await sleep(700);
    const shotR = await page.screenshot();
    await page.mouse.wheel(-X_OFF - 4000, 0); await sleep(500);
    if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); writeFileSync(`${SHOTS}/${step}-L.png`, shotL); writeFileSync(`${SHOTS}/${step}-R.png`, shotR); }

    const [l, r] = [await ask(LeftSchema, shotL, "company, position, weeks, pay type and work mode (left columns)"), await ask(RightSchema, shotR, "tasks, other notes, and the company-recommendation column (right columns)")];
    for (const x of l.rows) { const o = left.get(x.sheetRow); left.set(x.sheetRow, { ...x, company: x.company ?? o?.company ?? null, position: x.position ?? o?.position ?? null }); }
    for (const x of r.rows) { const o = right.get(x.sheetRow); right.set(x.sheetRow, { sheetRow: x.sheetRow, tasks: longer(o?.tasks, x.tasks), other: longer(o?.other, x.other), recommendCompany: x.recommendCompany ?? o?.recommendCompany ?? null }); }
    console.log(`step ${step}: L rows ${l.rows.map((x) => x.sheetRow)} | R rows ${r.rows.map((x) => x.sheetRow)} | total ${left.size}/${right.size}`);
    await page.mouse.wheel(0, STEP_PX); await sleep(900);
  }

  const rows = [...new Set([...left.keys(), ...right.keys()])].sort((a, b) => a - b)
    .map((n) => ({ ...left.get(n), ...right.get(n), sheetRow: n }));
  mkdirSync("data/raw", { recursive: true });
  writeFileSync(OUT, JSON.stringify(rows, null, 2));
  console.log("saved", rows.length, "rows ->", OUT);
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
