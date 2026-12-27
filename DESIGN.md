---
name: Fit Check
description: Documentation identity for the Fit-Check design system workbench.
colors:
  coral: 'oklch(66% 0.22 32deg)'
  chalk: 'oklch(99.8% 0.002 85deg)'
  mist: 'oklch(96.5% 0.006 80deg)'
  oat: 'oklch(93.5% 0.008 74deg)'
  stone: 'oklch(80% 0.01 65deg)'
  ash: 'oklch(47% 0.011 58deg)'
  iron: 'oklch(37% 0.01 50deg)'
  graphite: 'oklch(30% 0.01 50deg)'
  charcoal: 'oklch(24% 0.009 50deg)'
  brick: 'oklch(50% 0.17 28deg)'
typography:
  display:
    fontFamily: 'Albert Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '2.75rem'
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: '-0.03em'
  page-description:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 300
    lineHeight: 1.25
    letterSpacing: '-0.01em'
  headline:
    fontFamily: 'Albert Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '2rem'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-0.03em'
  section-title:
    fontFamily: 'Albert Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 700
    letterSpacing: '-0.03em'
  title:
    fontFamily: 'Albert Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: '-0.03em'
  body:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.6
  body-strong:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
  label:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
  label-selected:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 600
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
  sm: '0.125rem'
  md: '0.25rem'
  lg: '0.35rem'
  full: '9999px'
spacing:
  '1': '0.25rem'
  '2': '0.5rem'
  '3': '0.75rem'
  '4': '1rem'
  '5': '1.25rem'
  '6': '1.5rem'
  '8': '2rem'
  '12': '3rem'
  hairline: '0.125rem'
components:
  button:
    backgroundColor: '{colors.chalk}'
    textColor: '{colors.ash}'
    rounded: '{rounded.sm}'
    padding: '0 0.75rem'
    height: '2.125rem'
  button-hover:
    backgroundColor: '{colors.mist}'
    textColor: '{colors.charcoal}'
  button-sm:
    padding: '0 0.5rem'
    height: '1.75rem'
  button-icon:
    backgroundColor: 'transparent'
    textColor: '{colors.ash}'
    rounded: '{rounded.sm}'
    size: '2.125rem'
  button-icon-sm:
    size: '1.75rem'
  button-pressed:
    backgroundColor: '{colors.oat}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
  segment:
    textColor: '{colors.ash}'
    rounded: '{rounded.sm}'
    height: '1.75rem'
  segment-active:
    backgroundColor: '{colors.chalk}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
  nav-link:
    textColor: '{colors.ash}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '0.5rem'
    height: '2.125rem'
  toggle:
    rounded: '{rounded.sm}'
    padding: '0.25rem'
    width: '3rem'
  toggle-on:
    backgroundColor: '{colors.charcoal}'
  nav-parent:
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
    rounded: '{rounded.sm}'
    padding: '0.5rem'
    height: '2.125rem'
  nav-link-active:
    backgroundColor: '{colors.mist}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
  nav-count:
    textColor: '{colors.ash}'
    typography: '{typography.count}'
  search-field:
    backgroundColor: '{colors.chalk}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    height: '2.125rem'
  menu-option-selected:
    backgroundColor: '{colors.oat}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
  check-badge:
    backgroundColor: '{colors.charcoal}'
    textColor: '{colors.chalk}'
    rounded: '{rounded.full}'
    size: '1rem'
  tab-active:
    textColor: '{colors.charcoal}'
    height: '2.5rem'
  chip:
    textColor: '{colors.ash}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '0.5rem 1rem'
  chip-selected:
    backgroundColor: '{colors.oat}'
    textColor: '{colors.charcoal}'
    typography: '{typography.label-selected}'
  side-panel-title:
    typography: '{typography.title}'
  list-group:
    backgroundColor: '{colors.chalk}'
    rounded: '{rounded.sm}'
  list-group-row:
    textColor: '{colors.charcoal}'
    padding: '0.75rem 1rem'
  panel:
    backgroundColor: '{colors.chalk}'
    rounded: '{rounded.md}'
    padding: '1rem'
  accent-block:
    textColor: '{colors.charcoal}'
    padding: '0 0 0 1.5rem'
  code-panel:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.oat}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
---

# Design System: Fit Check

This file describes the **documentation identity** only: the workbench shell, navigation, playgrounds and code panels, styled with `--app-*` tokens in `src/App.scss`. Product components and their themes come from `tokens/` and the component contracts. The frontmatter holds the token values; the prose below says where and why they are used. Regenerate with `/impeccable document` after docs-shell visual changes.

## Overview

**Creative North Star: "The Workbench"**

Fit Check is a well-lit bench where components are laid out to pick up, turn over and test. The theme, **Ink Rail**, is a warm monochrome shell of eight grays, so the product component on the bench, in whichever theme is selected, is the only real color on the page. The header and code panels sit on Graphite, a soft charcoal that frames the bench without the hard contrast of near-black.

The mood is calm, precise and slightly warm. Corners are near-square, panels lift on soft warm shadows rather than borders, and type does the expressive work: heavy Albert Sans headings against light Archivo. Coral echoes softly as a pale line and a tilted logo tag on Overview. Controls feel snappy, with instant feedback and small, bouncy transitions inside `prefers-reduced-motion`.

Rejected: marketing-heavy layouts, beige or terracotta grays, pale or tiny text, neon, a dark sidebar, hard near-black panels. Dark mode is planned and must stay possible.

**Key Characteristics:**

- Warm monochrome shell from eight named grays; the accent is the ink itself, and focus is a soft Stone edge.
- Inverted Graphite header and code panels; Oat sidebar with a Mist active item.
- Near-square corners and soft warm shadows.
- Albert Sans headings, Archivo interface text, DM Mono for eyebrows, counts and code.

## Colors

Eight warm, low-chroma grays, one coral and one error brick, each defined once as a Sass primitive in `src/App.scss`. Every `--app-color-*` role points at one of them; no raw color appears outside the token block (Stylelint enforces this).

### Primary

- **Coral**: the logo, the 2px bar on the active nav item, and the Overview's logo tag. At 35% opacity (`--app-color-brand-soft`) it is the 3px line of an accent block.

### Neutral

- **Chalk**: panels, buttons, fields, the selected segment, and marks on an accent fill.
- **Mist**: the page, hover fills, segmented and toggle tracks, and the sidebar's active item and link hover.
- **Oat**: the sidebar, hairline borders, and the Selected fill for menus, chips and pressed buttons. Text on Graphite.
- **Stone**: control outlines, the focus edge and text selection. Secondary text and outlines on Graphite.
- **Ash**: Ink Muted, the one secondary text role: body copy, page links, labels, placeholders, icons and meta.
- **Iron**: hover, raised and selected states in the header, and header and code panel borders.
- **Graphite**: the header, code panels and the theme menu.
- **Charcoal**: Ink (headings, sidebar parents and primary text) and the accent (toggle on, check badge, active-page dot, focus halo).

The header remaps the same roles onto Graphite (Surface to Graphite, raised and selected to Iron, Ink to Oat, Ink Muted to Stone), so header controls need no extra rules.

### Error

- **Brick** (`--app-color-danger`): the border of an `aria-invalid` field, and nothing else.

### Code

Code panels use Graphite, Iron borders and Oat text, with soft mid-chroma syntax colors from `--app-color-code-*`, all 4.6:1 or better on Graphite.

### Named Rules

**The One Brand Color Rule.** Coral is used only in the logo, the active-page bar and accents that echo the logo. Focus, "on" marks and selection stay neutral, so nothing competes with the product theme being previewed.

**The Few Grays Rule.** The shell uses only the eight named grays, plus Brick for errors. A new need maps to an existing gray through a role.

**The Readable Ink Rule.** Text uses Ink or Ink Muted at 4.5:1 or better against its actual background. Ash is the lightest text on a light surface, Stone on Graphite.

## Typography

**Display Font:** Albert Sans (`--app-font-family-display`), for `h1` to `h3`
**Interface Font:** Archivo (`--app-font-family-body`)
**Mono Font:** DM Mono (`--app-font-family-code`)

**Character:** heavy, tightly tracked Albert Sans against light Archivo gives the bench its bold-versus-thin voice; DM Mono adds a labelled-drawer feel to eyebrows and code. Fonts are self-hosted through `@fontsource` in `src/main.tsx`.

### Hierarchy

- **Display**: the page title, one per page.
- **Headline**: the Overview's one statement, beside the logo tag, over a 1rem Ink Muted paragraph.
- **Page Description**: the light one-line paragraph under each page title except Overview, full width on most screens and capped at 60% from 1440px.
- **Section Title**: the Foundations and Components accent block headings on Overview.
- **Title**: side-panel titles.
- **Body** and **Body Strong**: descriptions and notes in Ink Muted, capped at 60% width (Accessibility values only from 1440px; Overview text is bounded by its column); semibold for list-row titles.
- **Label**, **Label Selected**: regular for page links, buttons, chips and meta; semibold for the current selection, control legends and sidebar parents.
- **Eyebrow**: uppercase section kickers and the row labels of the Accessibility list.
- **Count**: the page total beside Components in the sidebar, with token values and key hints the only text below 0.8125rem. Counts beside a label ("Must · 9") use the interface font after an Ink Muted middle dot.
- **Code**: code panels.

### Named Rules

**The Comfortable Reading Rule.** Most interface text is 0.8125rem (13px), the smallest size for words. Only counts, token values and key hints go smaller. Prefer 0.875rem for anything people read rather than scan.

**The Weight Means Current Rule.** Extra weight marks headings, legends, sidebar parents and the current selection. Unselected page links and options stay regular.

## Layout

A three-column workbench: a sticky topbar, a 13.5rem sidebar, a main column capped at 77rem, and an optional 25rem side panel on the right. The sidebar search and side-panel headers stay fixed while their bodies scroll. Below 900px the sidebar narrows and the side panel drops below the content; below 640px everything stacks and navigation collapses behind a full-width Browse toggle. Playgrounds and the Accessibility list respond to the main column's own width, so an open side panel stacks them too. The main column pads 1rem above and 2rem elsewhere, with 2rem between sections. Overview is a text column (34rem at most) beside two columns of component previews, one below 80rem; from 64rem its content sits on the bottom edge, and below that the previews stack under the text in a 20rem window. Spacing uses the numbered 0.25rem scale (the number is the multiple), and controls share three heights (`--app-control-height-sm`, `-md`, `-lg`). Use 0.75rem for list-row and compact padding. Other pages follow breadcrumb, title over description, then sections led by mono eyebrows, with an optional small button at the end of the eyebrow row.

## Elevation & Depth

Soft shadows tinted with Charcoal separate surfaces instead of borders. Static panels carry a quiet resting shadow; overlays use stronger, persistent elevation.

### Shadow Vocabulary

- **Low** (`--app-shadow-low`): selected segment and toggle thumb.
- **Panel** (`--app-shadow-panel`): static panels, menus and the preview motion button.

## Shapes

Near-square corners: `md` on panels and code blocks, `sm` on buttons, fields, segments, nav links and menus, `lg` on the toggle thumb, full pills for dots, badges and the round motion button. Borders are 1px Oat hairlines; the sidebar has none. Focus is a 1px Stone edge plus a 3px Charcoal halo at 8% (`app-focus-ring`), Oat in the header.

## Components

Snappy and quiet. Only small marks, thumbs and the theme menu overshoot. Color changes use `--app-motion-duration-fast` with `ease`; presses scale to 0.96 on `--app-motion-easing-bounce`; the side panel, theme menu and sliding nav hover run over `--app-motion-duration-medium`. Overview previews drift in alternating directions (`--app-motion-duration-drift`, `-drift-slow`) with a pause button, and start paused under reduced motion. All transform motion sits behind `prefers-reduced-motion: no-preference`.

### Buttons

- **Default:** Surface, Border Strong outline, Ink Muted label, `md` height; Surface Hover and Ink on hover.
- **Pressed (in a group):** Selected fill, Ink, semibold.
- **Small and Icon:** a `sm` height variant, and a square borderless icon variant for close, clear and reset. Icon buttons always have an accessible name, repeated in a `data-tooltip` that opens inward on hover and focus.

### Fields

- **Style:** the shared docs field (`app-field-control`): Surface, Border Strong outline darkening to Ink Muted on hover, `md` height, Ink Muted placeholder, Brick border when invalid. The sidebar search uses it.

### Segmented Controls and Toggles

- **Segments:** a Mist tray of equal-width options in balanced rows; the selected one is a raised Chalk segment with a semibold Ink label.
- **Toggles:** the same tray as a 3rem track with one raised square-ish thumb, no On/Off text; on turns the track Charcoal. Used for every on/off playground setting.

### Navigation

- **Page links:** regular Ink Muted on an Oat column; one shared Mist hover fill slides between them.
- **Parents:** Overview, section labels and collapsible component groups in semibold Ink with no hover fill, so only page links read as rows. Groups start collapsed behind a chevron; the current page's group opens.
- **Active:** Mist fill, Ink, semibold, a 2px Coral bar on the inline-start edge and a small Charcoal dot after the label.

### Chips

- **Style:** quiet filters with no border or fill at rest; selected takes the Selected fill and a semibold Ink label, never the accent.

### Side Panels and Lists

- **Side panels:** a full-height right column with a Title heading and an icon close button.
- **Grouped lists:** one bordered Surface container per group under a semibold heading, hairline-divided accordion rows, one open at a time.

### Panels, Menus, Tabs and Code

- **Panels:** Surface Raised, `md` corners, Panel shadow, 1rem padding.
- **Accent blocks:** a heading, short paragraph and bold underlined Ink links behind a pale Coral line, with no fill or shadow.
- **Drifting previews:** inert, faded at top and bottom, never interactive.
- **Menus:** inherit the inverted header and grow from their trigger; the chosen option takes the Selected fill and a check badge.
- **Tabs:** text tabs over a hairline; the active tab gets a 2px Ink underline and a semibold label.
- **Code panel:** Graphite, a header row with a violet mark and mono language label, DM Mono body.

## Do's and Don'ts

### Do:

- **Do** keep Coral to the logo, the active-page bar and logo-echo accents; use `--app-color-accent` for "on" marks, `--app-color-focus` for focus, and the Selected fill for selection.
- **Do** keep every text color at 4.5:1 or better against its background.
- **Do** give every interactive element `app-focus-ring` on `:focus-visible`, and scroll containers `app-focus-ring-room`.
- **Do** keep bouncy motion short and behind `prefers-reduced-motion`.
- **Do** use `--app-*` roles, space, control-height and motion tokens in the docs shell, and keep product components on `--product-*` tokens.
- **Do** build new docs controls from the shared button variants and field style.

### Don't:

- **Don't** push the warm grays into beige or terracotta: keep shell neutrals at chroma 0.011 or less.
- **Don't** set interface text below 0.8125rem (counts, token values and key hints excepted) or lighter than Ink Muted.
- **Don't** use Brick for anything but an invalid field's border.
- **Don't** use neon colors or glows.
- **Don't** set text in Coral.
- **Don't** let docs styling leak into product previews.
- **Don't** hard-code the shell as light-only; dark mode is planned.
