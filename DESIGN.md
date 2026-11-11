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
  ink-subtle: 'oklch(51% 0.012 255deg)'
  border: 'oklch(90% 0.009 255deg)'
  border-strong: 'oklch(82% 0.012 255deg)'
  code-surface: 'oklch(25% 0.022 260deg)'
  code-text: 'oklch(92% 0.01 255deg)'
typography:
  display:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '3rem'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-0.045em'
  title:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.6
  body-strong:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
  label:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
  label-strong:
    fontFamily: 'Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 700
  eyebrow:
    fontFamily: 'DM Mono, monospace'
    fontSize: '0.8125rem'
    fontWeight: 400
    letterSpacing: '0.08em'
  count:
    fontFamily: 'DM Mono, monospace'
    fontSize: '0.725rem'
    fontWeight: 400
  code:
    fontFamily: 'DM Mono, monospace'
    fontSize: '0.8125rem'
    lineHeight: 1.8
rounded:
  sm: '0.5rem'
  md: '1rem'
  full: '9999px'
spacing:
  '1': '0.25rem'
  '2': '0.5rem'
  '3': '0.75rem'
  '4': '1rem'
  '6': '1.5rem'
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
    typography: '{typography.label-strong}'
  nav-link:
    textColor: '{colors.ink-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '0.5rem'
    height: '2rem'
  toggle:
    rounded: '{rounded.sm}'
    padding: '0.2rem'
    width: '3rem'
  toggle-on:
    backgroundColor: '{colors.sunset-coral-soft}'
  nav-link-active:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.ink}'
    typography: '{typography.label-strong}'
  menu-option-selected:
    backgroundColor: '{colors.sunset-coral-soft}'
    textColor: '{colors.sunset-coral-ink}'
  tab-active:
    textColor: '{colors.sunset-coral-ink}'
    height: '2.5rem'
  chip:
    textColor: '{colors.ink-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '0.5rem 1rem'
  chip-selected:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.ink}'
    typography: '{typography.label-strong}'
  side-panel-title:
    typography: '{typography.title}'
  list-group:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.sm}'
  list-group-row:
    textColor: '{colors.ink}'
    padding: '0.75rem 1rem'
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
- **Ink Subtle** (`oklch(51% 0.012 255deg)`): eyebrows, breadcrumbs, secondary meta (5.2:1 on the page, 5.0:1 on the sidebar).
- **Page** (`oklch(97% 0.006 255deg)`): the workbench background.
- **Sidebar** (`oklch(95.5% 0.008 255deg)`): navigation column.
- **Surface / Surface Raised** (`oklch(99.5% …)` / `oklch(100% …)`): topbar, buttons, panels.
- **Surface Hover** (`oklch(95% 0.008 255deg)`): hover and active nav background.
- **Border / Border Strong** (`oklch(90% …)` / `oklch(82% …)`): dividers and control outlines.

### Code

- **Code Surface** (`oklch(25% 0.022 260deg)`) with **Code Text** (`oklch(92% 0.01 255deg)`); syntax colors stay soft and mid-chroma: component violet, attribute cyan, string green, number amber, punctuation gray.

### Named Rules

**The One Warm Signal Rule.** Sunset Coral only means state: selected, active, focused, or the brand mark. Neutrals do everything else, so the accent never competes with the product theme being previewed.

**The Readable Ink Rule.** Text uses Ink, Ink Muted or Ink Subtle at 4.5:1 or better against its actual background. Ink Subtle is the lightest text allowed anywhere.

## Typography

**Interface Font:** Inter (with -apple-system, Segoe UI, system-ui, sans-serif)
**Mono Font:** DM Mono (with monospace), from `--app-font-family-code`

Three weights: regular (400), semibold (600) and bold (700), from `--app-font-weight-regular`, `--app-font-weight-semibold` and `--app-font-weight-bold`. Semibold is only for list-row titles that sit beside regular meta text.

**Character:** Inter keeps the bench clean and modern; DM Mono adds a technical, labelled-drawer feel to eyebrows and code. Both are self-hosted through `@fontsource` packages imported in `src/main.tsx`.

### Hierarchy

- **Display** (700, 3rem, 1.15, -0.045em): the page title, one per page.
- **Title** (700, 1rem): panel and section titles.
- **Body** (400, 0.875rem, 1.6): descriptions and accessibility notes; intro paragraphs are capped at 60% of the content width (`--app-prose-max-inline-size`).
- **Body Strong** (600, 0.875rem): list-row titles, such as rule titles in the Requirements panel.
- **Label** (400, 0.8125rem): nav links, buttons, unselected segments and chips, and muted meta lines.
- **Label Strong** (700, 0.8125rem): control legends and whatever is selected or current: the active nav link, the selected segment, the active tab, the selected menu option.
- **Eyebrow** (DM Mono 400, 0.8125rem, 0.08em, uppercase for section kickers): sidebar group names and section kickers.
- **Count** (DM Mono 400, 0.725rem): the numeric badges beside sidebar groups, the only text below 0.8125rem. Inline counts and IDs inside chips and list rows use DM Mono at the surrounding label size.
- **Code** (DM Mono, 0.8125rem, 1.8): code panels.

### Named Rules

**The Comfortable Reading Rule.** Most interface text is 0.8125rem (13px), the smallest size for words. Only the numeric count badges go smaller (0.725rem). Prefer 0.875rem for anything people read rather than scan.

**The Bold Means Current Rule.** Bold marks headings, legends and the current selection. Unselected navigation and options stay regular, so the active item reads at a glance.

## Layout

A three-column workbench: a sticky topbar, a 13.5rem sidebar, a main column capped at 77rem, and an optional 25rem code panel that slides in on the right. Below 900px the sidebar narrows to 12rem and the code panel drops below the content; below 640px everything stacks and the navigation collapses behind a full-width Browse toggle that names the current page, so content leads the screen. Spacing follows a numbered 0.25rem scale: `--app-space-1` (0.25rem), `-2` (0.5rem), `-3` (0.75rem), `-4` (1rem) and `-6` (1.5rem); the number is the multiple of 0.25rem, so new steps slot in without renaming. Use 0.75rem for list-row and compact-container padding, where 0.5rem is cramped and 1rem is loose. Example pages, Foundations pages, and the Overview share the same structure: breadcrumb, page heading, then sections led by mono eyebrows.

## Elevation & Depth

Restrained, low-contrast shadows separate distinct surfaces. Static panels (playground previews, inspector sections, Overview panels) carry subtle elevation at rest. Lift on interaction is reserved for genuinely interactive surfaces, where the hover shadow signals that something can be acted on, not merely that a panel exists. Overlays such as dialogs use stronger, persistent elevation. Shadows stay few, with small blur radii, and come from tokens so they stay consistent across themes.

### Shadow Vocabulary

- **Low** (`0 1px 2px oklch(26% 0.02 260deg / 7%), 0 1px 1px oklch(26% 0.02 260deg / 4%)`): selected segment.
- **Panel** (`0 1px 2px oklch(35% 0.025 275deg / 6%), 0 4px 12px oklch(35% 0.025 275deg / 5%)`): static panels and dropdown menus at rest.
- **Lift** (`0 2px 4px oklch(35% 0.025 275deg / 6%), 0 8px 20px oklch(35% 0.025 275deg / 9%)`): interactive cards on hover, together with a 2px rise.

### Named Rules

**The Earned Lift Rule.** Only surfaces that can be acted on rise on hover. Static panels keep their quiet resting shadow and never lift.

## Shapes

Generous, friendly corners: 1rem on panels and code blocks, 0.5rem on buttons, segments, nav links and menus, and full pills for counts and dots. Borders are 1px hairlines; focus rings are 2px Focus Coral with a 2px offset.

## Components

Snappy and alive: crisp, instant feedback with small, bouncy transitions. Motion is layered and tactile: a state change builds in two beats, a fill or surface that grows from the center first, then a mark that draws its stroke into place, rather than everything popping at once. Fills and surfaces decelerate to rest; only small marks, dots and thumbs may overshoot slightly. Strokes draw instead of fading, entrances take their time while exits clear at once, and every movement stays inside the control's own footprint. Color changes use 150ms `ease`; press and lift use 150ms `cubic-bezier(0.34, 1.56, 0.64, 1)` (`--app-ease-bounce`), with buttons, segments, nav links and tabs scaling to 0.96 on press, and toggle thumbs sliding on the same bounce. All transform motion sits behind `prefers-reduced-motion: no-preference`. The code panel opens with 220ms `cubic-bezier(0.2, 0.8, 0.2, 1)`.

### Buttons

- **Shape:** gently rounded (0.5rem), 2.125rem tall.
- **Default:** Surface background, Border Strong outline, Ink Muted label.
- **Hover / Focus:** Surface Hover background with Ink label; 2px Focus Coral ring on keyboard focus.

### Segmented Controls

- **Style:** a pale tray holding equal-width segments; labels are capitalized.
- **Selected:** a raised white segment with the Low shadow and a bold Sunset Coral Ink label.

### Toggle Switches

- **Style:** the segmented control's pale tray as a 3rem track holding one raised, square-ish white thumb (1.35rem, 0.35rem corners, Low shadow); no On/Off text. The bold legend sits on the left of the same row.
- **On:** the thumb slides right, its border turns Sunset Coral Ink, and the track fills with Sunset Coral Soft.
- **Use:** every on/off playground setting (boolean props, optional content, compositions); multi-option choices stay segmented.

### Navigation

- **Style:** 2rem rows of regular 0.8125rem labels in Ink Muted, grouped under DM Mono eyebrows with coral count badges, in the order Foundations, Layout, Components.
- **Hover / Active:** Surface Hover background and Ink label; the active link turns bold and shows a small Sunset Coral dot (0.35rem).
- **Mobile (below 640px):** the list hides behind a full-width bordered button reading "Browse" plus the bold current page title, with a chevron that flips when open; picking a page closes it.

### Foundations Pages

- **Swatches:** a grid of bordered tiles (12rem minimum, 0.5rem corners), each a 3.5rem block of the token's live color over its bold path and DM Mono value in Ink Muted. Groups are separated by 1.5rem.
- **Rows:** hairline-divided rows pairing the token name and value (10 to 14rem) with a live specimen: a sample sentence in the token's font, weight, or size, or a pill track whose Sunset Coral dot slides at the token's duration on Play Motion.
- **Theme:** every swatch, specimen, and value renders through the selected product theme; the frame stays in the docs identity.

### Chips

- **Style:** quiet filter chips with no border and no fill at rest: Ink Muted label (0.8125rem) followed by a DM Mono count, 0.5rem corners, 0.5rem × 1rem padding.
- **Selected:** Surface Hover fill, Ink label, bold. No accent color; chips are filters, not state signals.
- **Behavior:** a `role="group"` of `aria-pressed` buttons; levels with no items are hidden rather than disabled.

### Side Panels

- **Style:** a 25rem right-hand column with a Title heading (Requirements, Code) and a top-right icon close button.
- **Requirements header:** the title over a muted summary line, closed by a hairline; the header sticks while the list scrolls, and the filter chips scroll with the list.
- **Grouped list:** one Surface container per group with 1px Border and 0.5rem corners, under a muted label such as "Must · 9". Rows are hairline-divided full-width buttons (0.75rem × 1rem padding): a semibold title over a muted method line, a DM Mono ID, and a chevron that flips when open. One row is open at a time; its text is a single muted paragraph.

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
- **Do** make interaction feedback immediate, and keep bouncy motion short and behind `prefers-reduced-motion`. Build state changes in layers (grow the fill, then draw the mark), let only small marks overshoot, and clear on exit faster than you arrive.
- **Do** use `--app-*` tokens for anything in the docs shell, and keep product components on `--product-*` tokens.
- **Do** allow soft gradient fills when they add warmth.

### Don't:

- **Don't** use generic AI-styled light beiges and terracottas as the shell palette.
- **Don't** set interface text below 0.8125rem (count badges excepted) or lighter than Ink Subtle.
- **Don't** use neon colors or glows.
- **Don't** let docs styling leak into product previews; product theme scopes reset docs-only values.
- **Don't** hard-code the shell as light-only; dark mode is planned.
