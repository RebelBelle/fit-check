---
name: Fit Check
description: Documentation identity for the Fit-Check design system workbench.
colors:
  sunset-coral: 'oklch(66% 0.22 32deg)'
  sunset-coral-soft: 'oklch(93.5% 0.033 34deg)'
  sunset-coral-ink: 'oklch(42% 0.14 32deg)'
  sunset-coral-focus: 'oklch(50% 0.167 32deg)'
  page: 'oklch(97% 0.006 255deg)'
  surface: 'oklch(99.5% 0.003 255deg)'
  surface-raised: 'oklch(100% 0.002 255deg)'
  surface-hover: 'oklch(95% 0.008 255deg)'
  sidebar: 'oklch(95.5% 0.008 255deg)'
  ink: 'oklch(24% 0.018 260deg)'
  ink-muted: 'oklch(47% 0.015 255deg)'
  ink-subtle: 'oklch(54% 0.012 255deg)'
  border: 'oklch(90% 0.009 255deg)'
  border-strong: 'oklch(82% 0.012 255deg)'
  code-surface: 'oklch(25% 0.022 260deg)'
  code-text: 'oklch(92% 0.01 255deg)'
typography:
  display:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '3rem'
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: '-0.045em'
  title:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
  eyebrow:
    fontFamily: 'DM Mono, monospace'
    fontSize: '0.75rem'
    fontWeight: 400
    letterSpacing: '0.08em'
  code:
    fontFamily: 'DM Mono, monospace'
    fontSize: '0.75rem'
    lineHeight: 1.8
rounded:
  sm: '0.5rem'
  md: '1rem'
  full: '9999px'
spacing:
  xs: '0.25rem'
  sm: '0.5rem'
  md: '1rem'
  lg: '1.5rem'
components:
  button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-muted}'
    rounded: '{rounded.sm}'
    padding: '0.35rem 0.7rem'
    height: '2.125rem'
  button-hover:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.ink}'
  segment:
    textColor: '{colors.ink-muted}'
    rounded: '{rounded.sm}'
    height: '1.75rem'
  segment-active:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.sunset-coral-ink}'
  nav-link:
    textColor: '{colors.ink-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    height: '2.125rem'
  nav-link-active:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.ink}'
  menu-option-selected:
    backgroundColor: '{colors.sunset-coral-soft}'
    textColor: '{colors.sunset-coral-ink}'
  tab-active:
    textColor: '{colors.sunset-coral-ink}'
    height: '2.5rem'
  panel:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.md}'
    padding: '1rem'
  code-panel:
    backgroundColor: '{colors.code-surface}'
    textColor: '{colors.code-text}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
---

# Design System: Fit Check

This file describes the **documentation identity** only: the workbench shell, navigation, playgrounds and code panels, styled with `--app-*` tokens in `src/App.scss`. Product components and their brand themes are defined by `tokens/` and the component contracts, and change per theme; they are not described here. Regenerate this file with `/impeccable document` after visual changes to the docs shell.

## Overview

**Creative North Star: "The Workbench"**

Fit Check is a well-lit bench where components are laid out to pick up, turn over and test. The shell stays cool, clean and out of the way so the product component in the middle of the bench, rendered in whichever theme is selected, is always the brightest thing on the page. Sunset Coral is the one warm signal: it marks what is selected, active or focused, and the logo.

The mood is optimistic, modern, slightly warm and expressive, but the workbench itself is precise: cool blue-gray neutrals, thin borders, generous panel radii and a tight, readable sidebar. Personality comes from interaction rather than decoration. Controls should feel snappy and alive, with crisp, instant feedback and small, bouncy transitions that make moving around the docs feel like play, always within `prefers-reduced-motion`.

Rejected: marketing-heavy layouts; generic AI-styled light beiges and terracottas; text that is too pale or too small to read comfortably; neon. Dark mode is planned and must stay possible.

**Key Characteristics:**

- Cool neutral shell, one warm accent (Sunset Coral) for state.
- Rounded white panels on a pale blue-gray page.
- Inter for interface text, DM Mono for eyebrows and code.
- Dark code panels with a soft syntax palette.
- Snappy, playful interaction feedback; static decoration kept minimal.

## Colors

A cool, low-chroma blue-gray workbench with a single saturated warm accent generated from one OKLCH seed.

### Primary

- **Sunset Coral** (`oklch(66% 0.22 32deg)`, accent 500): the logo accent and the source of the whole accent scale. Too light for text on white (3.4:1); use it for fills and marks, not words.
- **Sunset Coral Ink** (`oklch(42% 0.14 32deg)`, accent 800): text and underlines for selected tabs, segments and menu options (7.4:1 on Sunset Coral Soft).
- **Sunset Coral Soft** (`oklch(93.5% 0.033 34deg)`, accent 100): background of a selected menu option.
- **Focus Coral** (`oklch(50% 0.167 32deg)`, accent 700): every focus ring.

The scale (50–950) is generated in Sass from the seed by stepping lightness and tapering chroma toward white and black, then mapping into sRGB. Change the seed, not individual steps.

### Neutral

- **Ink** (`oklch(24% 0.018 260deg)`): headings and primary text (15:1 on the page).
- **Ink Muted** (`oklch(47% 0.015 255deg)`): body copy, nav links, control labels (6.3:1).
- **Ink Subtle** (`oklch(54% 0.012 255deg)`): eyebrows, breadcrumbs, secondary meta (4.6:1 on the page, 4.4:1 on the sidebar).
- **Page** (`oklch(97% 0.006 255deg)`): the workbench background.
- **Sidebar** (`oklch(95.5% 0.008 255deg)`): navigation column.
- **Surface / Surface Raised** (`oklch(99.5% …)` / `oklch(100% …)`): topbar, buttons, panels.
- **Surface Hover** (`oklch(95% 0.008 255deg)`): hover and active nav background.
- **Border / Border Strong** (`oklch(90% …)` / `oklch(82% …)`): dividers and control outlines.

### Code

- **Code Surface** (`oklch(25% 0.022 260deg)`) with **Code Text** (`oklch(92% 0.01 255deg)`); syntax colors stay soft and mid-chroma: component violet, attribute cyan, string green, number amber, punctuation gray.

### Named Rules

**The One Warm Signal Rule.** Sunset Coral only means state: selected, active, focused, or the brand mark. Neutrals do everything else, so the accent never competes with the product theme being previewed.

**The Readable Ink Rule.** Text uses Ink, Ink Muted or Ink Subtle at 4.5:1 or better against its actual background. Ink Subtle currently falls to 4.4:1 on the sidebar; darken it before using it there for more text.

## Typography

**Interface Font:** Inter (with -apple-system, Segoe UI, system-ui, sans-serif)
**Mono Font:** DM Mono (with monospace)

**Character:** Inter keeps the bench clean and modern; DM Mono adds a technical, labelled-drawer feel to eyebrows and code. Neither font is loaded by the project; both rely on local installation and fall back to system fonts.

### Hierarchy

- **Display** (600, 3rem, 1.15, -0.045em): the page title, one per page.
- **Title** (600, 1rem): panel and section titles.
- **Body** (400, 0.875rem, 1.6): descriptions and accessibility notes; intro paragraphs are capped at 60% of the content width (`--app-prose-max-inline-size`).
- **Label** (600, 0.75rem): nav links, control legends, buttons, segments.
- **Eyebrow** (DM Mono 400, 0.75rem, 0.08em, uppercase for section kickers): sidebar group names, section kickers, counts.
- **Code** (DM Mono, 0.75rem, 1.8): code panels.

### Named Rules

**The Comfortable Reading Rule.** Most interface text is 0.75rem (12px), the smallest readable size. Do not go smaller, and prefer 0.875rem for anything people read rather than scan.

## Layout

A three-column workbench: a sticky topbar, a 13.5rem sidebar, a main column capped at 77rem, and an optional 25rem code panel that slides in on the right. Below 900px the sidebar narrows to 12rem and the code panel drops below the content; below 640px everything stacks. Spacing follows a 0.25 / 0.5 / 1 / 1.5rem rhythm. Example pages and the Overview share the same structure: breadcrumb, page heading, then sections led by mono eyebrows.

## Elevation & Depth

Depth is soft and diffuse, never hard-edged. Panels sit on the page with a wide, faint shadow; selected segments get a small one. The confirmed direction is lift on interaction: surfaces stay calm at rest and rise in response to hover and press. Today panels still carry their shadow at rest, so new work should lean toward the interaction-led model.

### Shadow Vocabulary

- **Low** (`0 1px 2px oklch(26% 0.02 260deg / 7%), 0 1px 1px oklch(26% 0.02 260deg / 4%)`): selected segment.
- **Panel** (`0 14px 36px oklch(35% 0.025 275deg / 6%), 0 3px 10px oklch(35% 0.025 275deg / 3%)`): playground panels, dropdown menus, overview panels.

### Named Rules

**The Lift On Touch Rule.** Elevation answers interaction. A surface rises when it is hovered, pressed or opened, not because it exists.

## Shapes

Generous, friendly corners: 1rem on panels and code blocks, 0.5rem on buttons, segments, nav links and menus, and full pills for counts and dots. Borders are 1px hairlines; focus rings are 2px Focus Coral with a 2px offset.

## Components

Snappy and alive: crisp, instant feedback with small, bouncy transitions. Current transitions are 150ms `ease` for color and background, and 220ms `cubic-bezier(0.2, 0.8, 0.2, 1)` for the code panel opening.

### Buttons

- **Shape:** gently rounded (0.5rem), 2.125rem tall.
- **Default:** Surface background, Border Strong outline, Ink Muted label.
- **Hover / Focus:** Surface Hover background with Ink label; 2px Focus Coral ring on keyboard focus.

### Segmented Controls

- **Style:** a pale tray holding equal-width segments; labels are capitalized.
- **Selected:** a raised white segment with the Low shadow and a Sunset Coral Ink label.

### Navigation

- **Style:** 0.75rem labels in Ink Muted, grouped under DM Mono eyebrows with coral count badges.
- **Hover / Active:** Surface Hover background and Ink label; the active link shows a small coral dot.

### Panels

- **Corner Style:** 1rem.
- **Background:** Surface Raised on the page.
- **Shadow Strategy:** Panel shadow (see Elevation).
- **Internal Padding:** 1rem.

### Code Panel

- **Style:** dark Code Surface, 1rem corners, a header row with a violet mark and a mono language label, DM Mono body at 1.8 line height.

### Tabs

- **Style:** text tabs over a hairline; the active tab gets a 2px Sunset Coral Ink underline and a bold label.

## Do's and Don'ts

### Do:

- **Do** reserve Sunset Coral for selection, activity, focus and the logo.
- **Do** keep every text color at 4.5:1 or better against its background.
- **Do** give every interactive element a visible `:focus-visible` ring (2px Focus Coral, 2px offset).
- **Do** make interaction feedback immediate, and keep bouncy motion short and behind `prefers-reduced-motion`.
- **Do** use `--app-*` tokens for anything in the docs shell, and keep product components on `--product-*` tokens.
- **Do** allow soft gradient fills when they add warmth.

### Don't:

- **Don't** use generic AI-styled light beiges and terracottas as the shell palette.
- **Don't** set interface text below 0.75rem or lighter than Ink Subtle.
- **Don't** use neon colors or glows.
- **Don't** let docs styling leak into product previews; product theme scopes reset docs-only values.
- **Don't** hard-code the shell as light-only; dark mode is planned.
