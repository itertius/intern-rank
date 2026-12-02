---
name: Intern Rank
description: A calm mission console for choosing exactly five internships, dressed in the same orbit system as witsanupong-kolakul.com, in dark and light.
colors:
  space: "#02040a"
  space-surface: "#0b1222"
  space-text: "#eef2ff"
  space-text-2: "#b8c2da"
  rocket: "#fb923c"
  rocket-text-on: "#1a0d02"
  satellite: "#f2c45a"
  telescope: "#c4b5fd"
  paper-sky: "#eef2f9"
  paper-surface: "#ffffff"
  paper-line: "#d3dbec"
  paper-text: "#0c1222"
  paper-text-2: "#3b4661"
  rocket-light: "#c2410c"
  satellite-light: "#a16207"
  telescope-light: "#6d28d9"
typography:
  display:
    fontFamily: "Unbounded, Noto Sans Thai, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Unbounded, Noto Sans Thai, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Unbounded, Noto Sans Thai, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Manrope, Noto Sans Thai, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Manrope, Noto Sans Thai, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  md: "10px"
  lg: "14px"
  xl: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.rocket}"
    textColor: "{colors.rocket-text-on}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.space-text}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  opening-card:
    backgroundColor: "{colors.space-surface}"
    textColor: "{colors.space-text}"
    rounded: "{rounded.lg}"
    padding: "20px"
  chip:
    textColor: "{colors.space-text-2}"
    rounded: "{rounded.md}"
    padding: "2px 10px"
  field:
    backgroundColor: "{colors.space-surface}"
    textColor: "{colors.space-text}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
---

# Design System: Intern Rank

## Overview

**Creative North Star: "The Launch Manifest"**

Intern Rank wears the same system as the owner's portfolio (witsanupong-kolakul.com): deep space, one rocket-orange signal, wide geometric display type, and a cool paper light theme. Where the portfolio is a scene to explore, this is its working console: the student is loading a manifest of exactly five payloads, and everything on screen exists to make that choice confident. The portfolio's inner pages are the reference, not its animated rocket home page.

Both themes are first-class. Dark is the default and the portfolio's native voice; light is the same system on a cool paper sky. The top bar stays dark in both, exactly as it does on the portfolio. Density is high because the job is comparison: 144 openings, each readable in seconds. Hierarchy carries the load, and orange is spent only on what the student must act on.

**Key Characteristics:**
- Near-black space and one orange signal; light theme is cool paper, never warm cream.
- Unbounded for headings, titles and scores; Manrope for everything read; Noto Sans Thai for Thai glyphs.
- Pill actions, 14px cards, 10px chips and fields, 1px hairlines.
- Flat at rest: depth from surface steps and borders, not shadows.
- Calm, decisive, dense but scannable. Not a dashboard.

## Colors

One accent, two themes. All values are CSS variables on `<html data-theme>` (`--o-bg`, `--o-surface`, `--o-line`, `--o-text`, `--o-text-2`, `--o-rocket`, `--o-cta`, `--o-cta-text`, `--o-soft`, `--o-satellite`, `--o-telescope`, `--o-star-off`), surfaced to Tailwind as `paper`, `card`, `line`, `ink`, `mute`, `signal`, `cta`, `cta-text`, `signal-soft`, `star`, `violet`, `star-off`.

### Primary
- **Rocket Orange** (dark `#fb923c`, light `#c2410c`): primary actions, active/selected states, the focus ring, text selection, links that matter, "Closed", crowded counts, gaps, errors. 9:1 on space and 4.6:1 on cool paper, so it is safe for text in both themes.

### Secondary
- **Satellite Gold** (dark `#f2c45a`, light `#a16207`): review stars only.
- **Telescope Violet** (dark `#c4b5fd`, light `#6d28d9`): positive evidence ("Why it fits", "Lead with"). It is the portfolio's research colour, used here instead of a green the system does not have.

### Neutral
- **Space** (`#02040a`) / **Cool Paper Sky** (`#eef2f9`): page background.
- **Space Surface** (`#0b1222`) / **White** (`#ffffff`): cards, fields, modals, the tray.
- **Starlight** (`#eef2ff`) / **Deep Ink** (`#0c1222`): primary text.
- **Dim Starlight** (`#b8c2da`) / **Slate** (`#3b4661`): secondary text.
- **Hairline** (white at 14%) / **Paper Line** (`#d3dbec`): borders and dividers.
- **Faint Rocket Wash** (orange at 14% / `#fff1e7`): selected chips, swap banner, notes strip.

### Named Rules
**The One Signal Rule.** Orange is the only accent. If more than a few things on a screen are orange, something is shouting that should be quiet.
**The Same System Rule.** Palette, type and radii stay in step with the portfolio. When the portfolio changes a token, this changes with it.
**The Bar Stays Dark Rule.** The fixed top bar is `#02040a` in both themes.

## Typography

**Display Font:** Unbounded (Thai fallback Noto Sans Thai)
**Body Font:** Manrope (Thai fallback Noto Sans Thai)

**Character:** Unbounded is wide, round and confident; it carries the decision-making moments. Manrope is a calm geometric sans that stays legible at 12-14px in dense lists. Thai content is common, so Thai line height is 1.8 (`html[lang="th"]`).

### Hierarchy
- **Display** (800, 2.25rem mobile / 3.75rem from 640px, 1.08, -0.01em): the page title only.
- **Headline** (700, 1.5rem / 1.875rem, 1.15): section titles, the tray title, drawer title (1.25-1.5rem).
- **Title** (600, 1rem, 1.375): opening titles on cards.
- **Score** (700 Unbounded, 1.875rem on cards, 2.25rem in the drawer, tabular): fit and interest numbers.
- **Body** (400, 1.0625rem base, 1.6; UI text is 0.875rem; long prose capped at ~65ch).
- **Label** (700, 0.875rem): buttons. Sentence case; no tracked uppercase.

### Named Rules
**The Numerals Are Display Rule.** Scores use Unbounded bold with tabular figures.
**The No Eyebrow Rule.** Headings are not preceded by small labels.

## Layout

A reading column on phones; from 1024px a fluid main column plus a sticky 20rem "Your five" tray. Container tops out at 72rem with 20px (mobile) to 32px (640px+) side padding. A fixed 64px top bar carries the brand mark, account actions and the theme switch; content starts at 7rem. Rhythm is 4px-based: 8px between tags, 12px between cards, 16-24px inside groups, 48px between sections.

On phones the tray becomes a docked bottom bar that opens a sheet, and the page keeps 7rem of bottom padding. The card list is one `minmax(0, 1fr)` column so long single-line text cannot widen the page. Every control is 44px. A "Skip to openings" link precedes the page.

## Elevation & Depth

Flat by default. Depth is a surface step (page, then card) plus a 1px hairline; selected cards take an orange border. The only shadow is the modal lift (`0 25px 50px -12px rgb(0 0 0 / 0.5)`) over a 72% space-tinted scrim (55% deep ink in light).

### Named Rules
**The Flat-At-Rest Rule.** Cards, chips and buttons carry no shadow.

## Shapes

Pills for actions and icon buttons (including the 44px round theme switch), 14px for cards, 10px for fields, chips and selects, 16px for modal sheets from tablet up. Borders are 1px hairlines except the dashed 2px upload zone and the orange border on a pick.

## Components

### Buttons
- **Primary:** Rocket Orange fill, dark text in dark theme and white in light, bold 14px, pill, 44px minimum height, hover brightens. Used for one main action per surface.
- **Secondary:** transparent, 1px ink-tinted border, pill; hover inverts to an ink fill with background-coloured text.
- **Icon:** 44px round, no fill, dim text that brightens on hover.
- **Disabled:** 40% opacity, no hover change.

### Chips
Tags are 10px-radius hairline chips in secondary text. Interest-tag toggles are pill buttons: hairline when off, orange border and faint wash when on (`aria-pressed`).

### Cards / Containers
- **Radius:** 14px, surface fill, 1px hairline; hovering turns the border to full ink; in your five turns it orange.
- **Padding:** 20px. Order: company, review stars, title, tags, reasons, interest match, odds/pay/seats line, action. Fit score top-right.

### Inputs / Fields
Surface fill, 1px hairline, 10px radius, 44px tall, orange caret, themed placeholder. Focus is the global 2px orange outline with 3px offset.

### Navigation
A fixed dark top bar: ring-and-dot mark with "Intern Rank", the account name (hidden on phones), a "Sign out" pill and the round theme switch.

### Theme Switch
Round 44px, sun in dark and moon in light, labelled "Switch to light/dark theme". Saved in `localStorage` as `theme`; absent a choice it follows the system, then falls back to dark. A tiny inline script sets it before first paint.

### Your Five tray (signature component)
Five numbered slots on a card. Filled slots show company, title and round 44px move/remove buttons; empty slots are dashed. A balance line and warning appear once picks are scored.

### Modals
Native `<dialog>`: right-edge drawer for opening details, bottom sheet for the tray, wide sheet for comparison. Surface fill, hairline border, modal lift, themed scrim, 8px rise-and-fade entrance (off under reduced motion).

## Do's and Don'ts

### Do:
- **Do** keep orange to actions, selection, focus, and the few things a student must not miss.
- **Do** theme every browser surface: selection, caret, placeholder, scrollbar, `accent-color`, `color-scheme`.
- **Do** keep every control at 44px and every card fully tappable.
- **Do** check contrast in both themes; text must stay at or above 4.5:1.
- **Do** label what is estimated: "AI fit", "estimate", review counts, "AI estimate".
- **Do** keep Thai and English both legible (Noto Sans Thai fallback, looser Thai line height).

### Don't:
- **Don't** add the portfolio's animated rocket scene, starfield or glow effects to this tool.
- **Don't** use gradients, glass or blur as decoration, hard offset shadows, or shadows on cards.
- **Don't** use warm cream or cool gray other than the defined tokens, or pure white/black outside them.
- **Don't** put an eyebrow or tracked uppercase label above headings.
- **Don't** nest cards inside cards, or wrap headings in a `<button>`.
- **Don't** use emoji or Unicode glyphs as icons; icons are drawn SVG in one 1.75px round-cap stroke.
- **Don't** make it look like a dashboard: no KPI tiles, progress rings, or sparklines.
