<p align="center">
  <img src="docs/logo.svg" alt="Intern Rank logo: five dots on an orbit, rank 1 in orange" width="96" height="96">
</p>

<h1 align="center">Intern Rank</h1>

Rank CEDT internship openings against your resume and what you want to do, then settle on exactly five.

Unofficial tool for students of the Computer Engineering & Digital Technology (CEDT) program at Chulalongkorn University. The official Intern Portal needs five ranked applications and gives you an unsorted list of ~144 openings. Intern Rank scores every opening against your resume, adds what past interns said about each company, and helps you end with five picks you trust.

Live: https://intern.witsanupong-kolakul.com (sign-in is limited to `@student.chula.ac.th` accounts)

## Features

- **Resume fit.** Upload a PDF. A local keyword (TF-IDF) pass scores all openings, then Gemini reviews the top 30 with plain-language reasons and gaps.
- **Interest ranking.** Pick tags and write a line in your own words. Every opening is AI-scored for interest and blended with resume fit using an adjustable weight.
- **Your five.** A tray of five ordered slots, a side-by-side compare view, and one-click copy of your list for the portal.
- **Odds tiers.** Safer / match / reach, estimated from drafts per seat and your fit. Labeled as estimates, never predictions. The tray warns if your five are all reaches.
- **Tailor notes.** Per-pick AI notes: what to lead with, what to strengthen, and an opening line.
- **Preferences.** Minimum pay per day and work mode, either lifting or hiding openings.
- **Past-intern reviews.** AI-scored star ratings aggregated from a student review sheet (optional data, see below).
- **Saved per account.** Profile, ranking, picks and preferences sync across devices. "Delete my data" removes all of it.
- **Resilient.** Portal data is cached for 10 minutes. If the portal session expires, the last good snapshot is served with a stale banner.
- **Light and dark themes**, responsive down to phones, Thai and English text.

## How it works

1. A server-side portal session cookie fetches the openings from the portal's JSON API (cached in Postgres).
2. Your resume PDF is sent to Google Gemini once to extract a short profile (summary, skills, experience). The PDF is discarded. Only the profile is stored.
3. Local TF-IDF pre-scores everything, Gemini reviews the best 30, and results are merged and saved.
4. Daily per-user caps (3 rankings, 10 tailor notes, 5 interest scorings) protect the shared Gemini free-tier key.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 · AI SDK 7 with Gemini 2.5 Flash · Neon Postgres via Drizzle ORM · Better Auth (Google, Chula domain gate) · Vercel

## Run it yourself

You need Node 22+, a Neon database, a Google OAuth client, a Gemini API key, and a CEDT portal session.

```bash
npm install
cp .env.example .env.local   # fill in the values
npx drizzle-kit push         # create tables
npm run dev -- -p 3100
```

Environment variables are documented in [`.env.example`](.env.example). The Google OAuth redirect URI is `{BETTER_AUTH_URL}/api/auth/callback/google`.

**Portal cookie.** Copy it from a logged-in browser session. It expires, so refresh it when the app shows the stale-data banner. Never commit it.

**Review ratings (optional).** `data/ratings.json` is gitignored because it summarizes reviews from a student-only sheet. Without it the app works and simply shows no stars. To make your own, see `scripts/scrape-reviews.ts` and `scripts/score-reviews.ts`.

### Useful scripts

| Command | Purpose |
|---|---|
| `npm run lint` | ESLint |
| `npx tsx scripts/check-portal.ts` | Check the portal cookie still works |
| `npx tsx scripts/test-session.ts create` / `remove` | Make a throwaway signed-in test user (local only) |

## Privacy

- Resume PDFs are processed per request and discarded, but they are sent to Google's Gemini API.
- Stored per account: extracted profile, ranking, picks, preferences, tailor notes. Delete everything any time from the footer.
- Sign-in is Google OAuth restricted to `@student.chula.ac.th`.

## Docs

- [`PRODUCT.md`](PRODUCT.md): users, purpose, constraints
- [`DESIGN.md`](DESIGN.md): visual system (matches the owner's portfolio)

## Disclaimer

Not made, endorsed or affiliated with the CEDT Intern Portal or Chulalongkorn University. Fit scores, odds and review stars are estimates to help you think, not predictions of who gets accepted.

## About me

Hi, I'm **Witsanupong Kolakul**, a CEDT student at Chulalongkorn University. I built this for my own internship ranking and shared it with friends before the deadline.

- Portfolio: [witsanupong-kolakul.com](https://witsanupong-kolakul.com)
- GitHub: [@itertius](https://github.com/itertius)

Issues and ideas are welcome.

## License

[MIT](LICENSE). The MIT license covers the code only; it does not cover the CEDT portal's data or the private review summaries.
