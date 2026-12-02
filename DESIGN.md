---
name: Intern Rank
description: A paper-and-ink decision tool for choosing exactly five internship openings.
colors:
  paper: "#f3efe6"
  card: "#fbf9f4"
  ink: "#16181a"
  mute: "#6b6a64"
  line: "#ddd6c7"
  signal: "#d9421f"
  signal-ink: "#b0331a"
  signal-soft: "#f6dcd3"
  moss: "#3f6b4a"
  star-off: "#8e8672"
typography:
  display:
    fontFamily: "Instrument Serif, IBM Plex Sans Thai, serif"
    fontSize: "6rem"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "0em"
  headline:
    fontFamily: "Instrument Serif, IBM Plex Sans Thai, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.1
  title:
    fontFamily: "IBM Plex Sans Thai, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.375
  body:
    fontFamily: "IBM Plex Sans Thai, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "IBM Plex Sans Thai, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
rounded:
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.signal-ink}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  opening-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "20px"
  chip:
    textColor: "{colors.mute}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "44px"
---

# Design System: Intern Rank

## Overview

**Creative North Star: "The Selection Slip"**

A paper form for choosing exactly five. The page is warm paper, the type is ink-black, and a single vermilion stamp marks what needs attention. Everything is arranged around one decision: which five openings, in which order. The interface should feel calm and decisive, a little bureaucratic in the good sense of a form that knows what it is for.

Density is high because the job is comparison: 144 openings, each card readable in a few seconds. Hierarchy does the work, not decoration. Serif numerals carry the scores; sans text carries the reasons; vermilion is reserved for the few things a student must not miss (competition, closed, what's missing).

**Key Characteristics:**
- Warm paper and ink; one accent, used sparingly.
- Serif display for headings and scores, sans for everything that is read or clicked.
- Hairline borders and tonal layering instead of shadows.
- Every card scannable in seconds; the primary action is always visible on the card.
- Calm, decisive, dense but scannable. Not a dashboard.

## Colors

A restrained paper-and-ink palette with one vermilion accent. Neutrals are warm, never gray-blue.

### Primary
- **Slip Ink** (#16181a): primary text, filled primary buttons, the selected card border. The strongest thing on the page.

### Secondary
- **Stamp Vermilion** (#d9421f): graphics and fills only: filled review stars, the dashed drag-over border, the pulse dot. Never small text; it measures 3.9:1 on paper.
- **Stamp Ink** (#b0331a): the text-safe vermilion. Used for "Closed", crowded-seat counts, "What you'd be missing", errors, and the hover fill of primary buttons. 4.8:1 or better on paper, card and signal-soft.
- **Faded Stamp** (#f6dcd3): soft vermilion wash for the drag-over state, the swap banner and the compare-notes strip.

### Tertiary
- **Moss Tick** (#3f6b4a): reserved for positive evidence ("Why it fits", the + before a reason). 5.4:1 on paper.

### Neutral
- **Warm Paper** (#f3efe6): the page background.
- **Form Card** (#fbf9f4): cards, fields, the tray. One step lighter than the page.
- **Pencil Gray** (#6b6a64): secondary text, tags, helper copy. 4.7:1 on paper, 5.2:1 on cards.
- **Rule Line** (#ddd6c7): hairline borders and dividers.
- **Empty Star** (#8e8672): unfilled review stars; 3.4:1 on cards so the empty shape stays visible.

### Named Rules
**The One Stamp Rule.** Vermilion is the only accent. If a screen has more than a few vermilion marks, something is shouting that should be quiet.
**The Text-Safe Stamp Rule.** Vermilion text uses Stamp Ink (#b0331a), never the lighter Stamp Vermilion. The lighter value is for fills and graphics.
**The Warm Neutral Rule.** No cool grays and no pure white or black. Every neutral leans paper.

## Typography

**Display Font:** Instrument Serif (with IBM Plex Sans Thai as the Thai-glyph fallback)
**Body Font:** IBM Plex Sans Thai (with system sans fallback)

**Character:** A refined serif for the moments that are about the decision (the page title, section titles, scores, the drawer title), paired with a Thai-capable humanist sans for everything that is read, clicked or compared. Content is a Thai/English mix, so the sans must render both well.

### Hierarchy
- **Display** (400, 3.75rem mobile / 6rem from 640px, 0.92): the page title only.
- **Headline** (400, 1.875-2.25rem, 1.1): section titles ("Your five", "All openings, ranked", "Compare your picks"), the drawer title.
- **Title** (500, 1.125rem, 1.375): opening titles on cards.
- **Body** (400, 1rem, 1.625, max ~65ch via `max-w-prose` for long descriptions): descriptions, reasons, requirements.
- **Label** (500, 0.875rem; 0.75rem for metadata): buttons, section labels in the drawer, pay/mode/competition meta line. Sentence case; no tracked uppercase.

### Named Rules
**The Numerals Are Serif Rule.** Scores (the large fit number) are set in the serif display face with tabular figures. Rank and count numerals elsewhere use tabular figures in the sans.
**The No Eyebrow Rule.** Headings are not preceded by small caps or mono labels. The heading carries its own weight.

## Layout

A single reading column on phones; from 1024px a two-column layout: a fluid main column and a fixed 20rem "Your five" panel that sticks to the top as the list scrolls. The container tops out at 72rem (max-w-6xl) with 20px side padding on phones and 32px from 640px. Content is arranged by a 4px rhythm: 8px between tags, 12px between cards, 16-24px inside groups, 48px between sections.

On phones the tray becomes a docked bottom bar ("Your five 3 of 5 · View your five") that opens a bottom sheet; the page keeps ~7rem of bottom padding so nothing hides behind it. The card list is a single column constrained with `minmax(0, 1fr)` so long single-line text can never widen the page.

Touch targets are 44px (`min-h-11`) for every control. Cards are fully tappable through a stretched title link, with the add/remove action layered above it.

## Elevation & Depth

Flat by default. Depth is conveyed with tonal layering (paper, then card, then ink for selected) and hairline borders, never with shadows on cards, buttons or chips. The only shadow in the system is on modal surfaces (the detail drawer, tray sheet and compare sheet): a soft, large, low-opacity ink shadow that lifts them off a dimmed page.

### Shadow Vocabulary
- **Modal lift** (`box-shadow: 0 25px 50px -12px rgb(22 24 26 / 0.2)`, Tailwind `shadow-2xl shadow-ink/20`): modal surfaces only, over a 40% ink backdrop.

### Named Rules
**The Flat-At-Rest Rule.** Cards and controls carry no shadow. State is shown by border and fill: a hovered card's hairline turns ink; a chosen card keeps an ink border.

## Shapes

Gently rounded, never pill-shaped except for tags. Controls and fields use 8px corners; cards use 12px; modal sheets use 16px on tablet and up (flush to the screen edge on phones). Tags are fully rounded 1px-bordered pills. Borders are always 1px hairlines in Rule Line, except the dashed 2px upload drop zone and the ink border on selected cards.

## Components

### Buttons
- **Shape:** 8px corners, 44px minimum height, sentence-case label at 14px/500.
- **Primary:** ink fill, paper text, 20px side padding ("Choose PDF", "Compare your picks", "In your five · #2").
- **Hover / Focus:** hover fills with Stamp Ink; focus is a 2px vermilion outline with 2px offset, on every interactive element.
- **Secondary:** 1px ink border, transparent, ink text. Hover inverts to an ink fill with paper text ("Add to my five", "Copy my five", "Swap into your five").
- **Disabled:** Rule Line border with Pencil Gray text ("Closed to applications"); primary buttons fade to 40% opacity.

### Chips
- **Style:** fully rounded, 1px Rule Line border, Pencil Gray 12px text, no fill. Tags only; they are not interactive.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Form Card on Warm Paper.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px Rule Line; ink on hover; ink when the opening is in your five.
- **Internal Padding:** 20px. Order inside: company, review stars, title, tags, reasons, meta line, then the add/swap/remove button. Fit score sits top-right.

### Inputs / Fields
- **Style:** Form Card background, 1px Rule Line border, 8px corners, 44px tall, 12px side padding. Caret and checkbox accents use Stamp Ink.
- **Focus:** the global 2px vermilion outline.
- **Error:** inline message in Stamp Ink beneath the field with `aria-invalid`; page-level errors sit in a Faded Stamp banner with an ink-bordered edge.

### Navigation
There is no persistent navigation. The "Your five" tray is the one persistent surface: a 20rem sticky panel on desktop, a bottom bar plus sheet on phones.

### Your Five tray (signature component)
A numbered list of exactly five slots. Filled slots show company, title and 44px move-up / move-down / remove controls; empty slots are dashed outlines reading "Empty. Add an opening." When the tray is full and a swap is pending, a Faded Stamp banner explains it and every slot offers "Replace this".

### Modals
Native `<dialog>` surfaces: right-edge drawer for opening details, bottom sheet (centered from 768px) for the tray, wide sheet for comparison. Paper background, 1px Rule Line border, Modal lift shadow, ink 40% backdrop. Entrance is a short 8px rise and fade, disabled under reduced motion.

## Do's and Don'ts

### Do:
- **Do** keep vermilion rare: filled stars, "Closed", crowded-seat counts, gaps, errors, hover fills.
- **Do** use Stamp Ink (#b0331a) for any vermilion text and for hover fills behind paper text.
- **Do** set scores in Instrument Serif with tabular figures.
- **Do** keep every control at 44px minimum height and every card fully tappable.
- **Do** show state with border and fill inversion, not shadow.
- **Do** label what is estimated: "AI fit", "estimate", review counts, "AI-scored".
- **Do** keep Thai and English both legible: IBM Plex Sans Thai body, serif fallback to Plex for Thai glyphs.

### Don't:
- **Don't** use Stamp Vermilion (#d9421f) for text; it fails contrast at small sizes.
- **Don't** make it look like a dashboard: no KPI tiles, progress rings, sparklines, or charts for their own sake.
- **Don't** use cool grays, pure white, pure black, or gradients.
- **Don't** add shadows to cards, buttons or chips.
- **Don't** put an eyebrow or tracked uppercase label above headings.
- **Don't** use Unicode glyphs or emoji as icons; icons are drawn SVG in one 1.75px round-cap stroke.
- **Don't** nest cards inside cards, or wrap headings and lists inside a `<button>`.
- **Don't** wrap an entire card in a button; use a heading link and a separate action.
