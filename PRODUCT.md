# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

CEDT (Computer Engineering & Digital Technology) students at Chulalongkorn University who have a resume PDF and must choose internship openings in the official CEDT Intern Portal before the student ranking deadline (13 Dec 2026, session "ปี 1", group 2026). Used in one or two sittings, on laptop or phone. Currently reached through a shared passcode (the owner and friends); a wider CEDT release later is possible but not decided.

Job: from 144 openings, decide on the five that best fit their own skills, and understand why, before ranking them in the portal.

## Product Purpose

Intern Rank reads a student's resume, scores every portal opening against it, and helps the student settle on their five applications. Success: the student leaves with five ordered picks they trust, knows why each fits and what they'd be missing, and can take the list into the real portal without retyping.

## Positioning

It ranks the portal's openings against the student's own resume, and layers in what past interns said about each company. Neither the portal (an unranked list with filters and bookmarks) nor a generic job board does that. Unofficial: not made or endorsed by the portal or the university.

## Operating Context

- Data comes live from the portal's JSON API using a student session cookie held server-side (`PORTAL_COOKIE`); it expires and must be refreshed by hand.
- The portal requires exactly five applications per student (`minimumApplicationPerStudent` = `maximumApplicationPerStudent` = 5). Applications are ranked in the portal by the student, so order matters.
- Ranking is two-stage: a local keyword/TF-IDF pre-score for all 144 openings, then Gemini reviews the best 30. Openings beyond the top 30 only have a local estimate.
- Resume PDF is processed per request and not stored by this app, but it is sent to Google's Gemini API.
- Hosted on Vercel; `intern.witsanupong-kolakul.com` is the intended domain (DNS pending).

## Capabilities and Constraints

- Upload resume PDF (max 4 MB); stream progress; ranked list; filters (search, tag, open only); sorts (best fit, best reviewed, highest pay, least competition); detail drawer; deep link to the portal opening.
- Competition signal: `inStudentDraftCount` drafts versus `quota` seats.
- Open decisions: whether a chosen five can be saved between visits (nothing is persisted today); whether the site opens beyond the passcode.
- Content is Thai and English mixed (company names, titles and descriptions).
- Stack: Next.js 16 App Router, Tailwind 4, AI SDK with Gemini 2.5 Flash.

## Brand Commitments

Working name "Intern Rank — CEDT". No logo or official brand assets. The existing paper/ink/vermilion look and Thai-capable type pairing are the incumbent implementation, not a binding brand.

## Evidence on Hand

- Portal data for 144 openings across 88 companies (session 8).
- `data/ratings.json`: AI-scored 1–5 star ratings aggregated from 84 student reviews in "CEDT Internship Review 2026", covering 29 companies and 48 openings. Most companies have only 1–2 reviews; transcription of the source sheet is imperfect (OCR). The scores are estimates and are labeled as such.
- Absent, and not to be invented: official endorsement, acceptance statistics, salary benchmarks beyond portal fields, reviews for the other 59 companies.

## Product Principles

1. Honest about what is estimated. AI scores, review stars and local-only estimates say what they are, and how thin the evidence is.
2. Decision over browsing. The product exists to end with five picks, not to be another list.
3. Every number has a reason in plain words a student can check against their own resume.
4. Respect scarcity. Five slots, one deadline, and seats with 10 drafts each: show trade-offs, don't hide them.
5. Say what happens to the resume. No claim about data handling goes beyond what is true.

## Accessibility & Inclusion

Keyboard and screen-reader operable, including the detail drawer (focus is moved in, trapped and returned) and 44px touch targets on phones. Body and accent text meet WCAG AA contrast. Thai and English text both render properly and are marked with the right language. Reduced-motion is respected.
