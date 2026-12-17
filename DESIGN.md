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
  label-strong:
    fontFamily: 'Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif'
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
    typography: '{typography.label-strong}'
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
  code-panel:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.oat}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
---

# Design System: Fit Check

This file describes the **documentation identity** only: the workbench shell, navigation, playgrounds and code panels, styled with `--app-*` tokens in `src/App.scss`. Product components and their brand themes are defined by `tokens/` and the component contracts, and change per theme; they are not described here. Regenerate this file with `/impeccable document` after visual changes to the docs shell.

## Overview

**Creative North Star: "The Workbench"**

Fit Check is a well-lit bench where components are laid out to pick up, turn over and test. The theme is **Ink Rail**: a warm monochrome shell of eight grays, so the product component in the middle of the bench, rendered in whichever theme is selected, is the only real color on the page. The header and code panels are inverted onto Graphite, a soft charcoal that frames the bench without the hard contrast of near-black. Coral appears only twice: in the logo and as the bar marking the current page.

The mood is calm, precise and slightly warm. Corners are near-square, panels lift on soft warm shadows rather than borders, and type does the expressive work: heavy Albert Sans headings against a light Archivo description. Controls still feel snappy and alive, with crisp, instant feedback and small, bouncy transitions, always within `prefers-reduced-motion`.

Rejected: marketing-heavy layouts; beige or terracotta shell palettes (the grays stay near-neutral); text that is too pale or too small to read comfortably; neon; a dark sidebar (too heavy); hard near-black panels. Dark mode is planned and must stay possible.

**Key Characteristics:**

- Warm monochrome shell from eight named grays; the accent is the ink itself, and focus is a soft Stone edge. Brick appears only on invalid fields.
- Inverted Graphite header and code panels; Oat sidebar with a Mist active item.
- Near-square corners (0.125rem and 0.25rem) and soft warm shadows.
- Albert Sans headings, Archivo interface text, DM Mono for eyebrows and code.
- Code panels keep their soft violet, cyan, green and amber syntax palette.

## Colors

Eight warm, low-chroma grays (hue 50 to 85, chroma 0.011 or less), one coral, and one error brick. All are primitives defined once as Sass variables at the top of `src/App.scss`; every `--app-color-*` role points at one of them, and no raw color appears below the `:root` token block (Stylelint enforces this).

### Primary

- **Coral**: the logo and the 2px bar on the active nav item. It is the one brand color in the shell, used sparingly.

### Neutral

- **Chalk**: panels, buttons, raised surfaces, the selected segment, and marks drawn on an accent fill (Surface, Surface Raised, On Accent).
- **Mist**: the page, hover fills, segmented-control and toggle tracks, and the active item in the sidebar (Page, Surface Hover).
- **Oat**: the sidebar, hairline borders, and the Selected fill for menus, chips and pressed buttons (Border, Selected). On Graphite it is the text color.
- **Stone**: control outlines (Border Strong), the focus edge (`--app-color-focus`) and the text-selection highlight. On Graphite it is the secondary text and the outline color.
- **Ash**: body copy, nav links, labels, placeholders, icons and meta (Ink Muted, the one secondary text role): 6.2:1 on Mist, 5.4:1 or better on Oat.
- **Iron**: hover, raised and selected states inside the header, and the borders of the header and code panels.
- **Graphite**: the header and code panel backgrounds, and the theme menu that opens from the header.
- **Charcoal**: headings and primary text (Ink), the accent (toggle on, check badge, active-page dot, the faint focus halo), and the logo lettering: 14.9:1 on Mist.

### Inverted Header

The `.topbar` rule remaps the same roles onto Graphite: Surface becomes Graphite, Surface Raised, Hover and Selected become Iron, Ink and Accent become Oat, Ink Muted becomes Stone, Border becomes Iron and Border Strong becomes Stone. Every control in the header, including the theme menu, inherits the dark values with no extra rules.

### Error

- **Brick** (`--app-color-danger`): the border of a docs field marked `aria-invalid`. It is the only status color in the shell and is never used for text or decoration.

### Code

- **Code panel**: Graphite with Iron borders and Oat text. Syntax colors stay soft and mid-chroma, each a `--app-color-code-*` token: mark and component violet, attribute cyan, string green, number amber, muted and language gray, all 4.6:1 or better on Graphite.

### Named Rules

**The One Brand Color Rule.** Coral is used only in the logo and the active-page bar. Focus, "on" marks and other selection are neutral, so nothing in the shell competes with the product theme being previewed.

**The Few Grays Rule.** The shell uses only the eight named grays, plus Brick for errors. A new need maps to an existing gray through a role; adding a ninth needs a reason no existing gray can meet.

**The Readable Ink Rule.** Text uses Ink or Ink Muted at 4.5:1 or better against its actual background. Ash is the lightest text allowed on a light surface, Stone on Graphite.

## Typography

**Display Font:** Albert Sans (with -apple-system, Segoe UI, system-ui, sans-serif), from `--app-font-family-display`, for `h1` to `h3`
**Interface Font:** Archivo (same fallbacks), from `--app-font-family-body`, set on `:root`
**Mono Font:** DM Mono (with monospace), from `--app-font-family-code`

Four weights: light (300), regular (400), semibold (600) and bold (700), from `--app-font-weight-light`, `--app-font-weight-regular`, `--app-font-weight-semibold` and `--app-font-weight-bold`. Light is only for the page description. Semibold marks the current selection and list-row titles; bold is for headings, legends, the selected segment and the active tab.

**Character:** heavy, tightly tracked Albert Sans headings (-0.03em) against light Archivo give the bench its bold-versus-thin voice; DM Mono adds a technical, labelled-drawer feel to eyebrows and code. All three are self-hosted through `@fontsource` packages imported in `src/main.tsx` (Inter is also loaded there for product theme 1, not the shell).

### Hierarchy

- **Display** (Albert Sans 700, 2.75rem via `--app-font-size-2xl`, 1.25, -0.03em): the page title (`h1`), one per page.
- **Page Description** (Archivo 300, 1.25rem via `--app-font-size-xl`, 1.25, -0.01em, Ink Muted, capped at 60% of the content width above 900px and full width below): the page's one-line description, a paragraph directly under the title on every example, Foundations and Overview page. Its light weight and large size let it read as a second voice of the heading rather than body copy, while staying out of the heading outline.
- **Title** (Albert Sans 700, 1rem): panel and section titles.
- **Body** (400, 0.875rem, 1.6, Ink Muted): descriptions and accessibility notes; paragraphs are capped at 60% of the content width (`--app-prose-max-inline-size`).
- **Body Strong** (600, 0.875rem): list-row titles, such as rule titles in the Requirements panel.
- **Label** (400, 0.8125rem): nav links, buttons, unselected segments and chips, and muted meta lines.
- **Label Selected** (600, 0.8125rem): the current selection on a Selected fill: the active nav link, the selected menu option, the selected filter chip, a pressed grouped button. Requirement group headings match it.
- **Label Strong** (700, 0.8125rem): control legends, the selected segment and the active tab.
- **Eyebrow** (DM Mono 400, 0.8125rem, 0.08em, uppercase for section kickers): sidebar group names and section kickers.
- **Count** (DM Mono 400, 0.725rem, Ink Muted, no fill): the numbers beside sidebar groups, the only text below 0.8125rem. Rule IDs in list rows use DM Mono at the surrounding label size. Counts beside a label ("Must · 9") use the interface font, regular weight, after an Ink Muted middle dot, in both chips and headings.
- **Code** (DM Mono, 0.8125rem, 1.8): code panels.

### Named Rules

**The Comfortable Reading Rule.** Most interface text is 0.8125rem (13px), the smallest size for words. Only the numeric count badges go smaller (0.725rem). Prefer 0.875rem for anything people read rather than scan.

**The Weight Means Current Rule.** Extra weight marks headings, legends and the current selection. Unselected navigation and options stay regular, so the active item reads at a glance.

## Layout

A three-column workbench: a sticky topbar, a 13.5rem sidebar, a main column capped at 77rem, and an optional 25rem code panel that slides in on the right. The sidebar is a fixed search field over a links area that scrolls on its own; side panels likewise keep their header fixed and scroll only the body beneath it. Below 900px the sidebar narrows to 12rem and the code panel drops below the content; below 640px everything stacks and the navigation, search included, collapses behind a full-width Browse toggle that names the current page, so content leads the screen. Spacing follows a numbered 0.25rem scale: `--app-space-1` (0.25rem), `-2` (0.5rem), `-3` (0.75rem), `-4` (1rem), `-5` (1.25rem), `-6` (1.5rem) and `-12` (3rem), plus `--app-space-hairline` (0.125rem) for the tightest gaps; the number is the multiple of 0.25rem, so new steps slot in without renaming. Controls share three heights: `--app-control-height-sm` (1.75rem), `-md` (2.125rem) and `-lg` (2.5rem), with icons at 1rem (0.875rem in small controls). Use 0.75rem for list-row and compact-container padding, where 0.5rem is cramped and 1rem is loose. Example pages, Foundations pages, and the Overview share the same structure: breadcrumb, a page heading of title over description (0.5rem apart), then sections led by mono eyebrows.

## Elevation & Depth

Soft, warm shadows tinted with Charcoal separate surfaces instead of borders. Static panels (playground previews, inspector sections, Overview panels) carry subtle elevation at rest. Lift on interaction is reserved for genuinely interactive surfaces, where the hover shadow signals that something can be acted on, not merely that a panel exists. Overlays such as dialogs use stronger, persistent elevation. Shadows stay few, with small blur radii, and come from tokens.

### Shadow Vocabulary

- **Low** (`--app-shadow-low`, 0 1px 2px Charcoal at 6%): selected segment and toggle thumb.
- **Panel** (`--app-shadow-panel`, 0 1px 2px at 5% plus 0 4px 14px at 6%): static panels and dropdown menus at rest.
- **Lift** (`--app-shadow-lift`, 0 2px 4px at 6% plus 0 10px 24px at 9%): interactive cards on hover, together with a 2px rise.

### Named Rules

**The Earned Lift Rule.** Only surfaces that can be acted on rise on hover. Static panels keep their quiet resting shadow and never lift.

## Shapes

Near-square, precise corners: 0.25rem on panels and code blocks, 0.125rem on buttons, fields, segments, nav links and menus, 0.35rem (`--app-radius-lg`) on the toggle thumb, and full pills for dots and badges. Borders are 1px Oat hairlines, and the sidebar has none. Focus is deliberately soft: a 1px Stone edge drawn over the control's own border plus a 3px Charcoal halo at 8% (`app-focus-ring`); in the header the halo is Oat at 12%. Controls flush inside a clipped list use the same ring inset, with corners just inside the container's.

## Components

Snappy and alive: crisp, instant feedback with small, bouncy transitions. Motion is layered and tactile: a state change builds in two beats, a fill or surface that grows from the center first, then a mark that draws its stroke into place, rather than everything popping at once. Fills and surfaces decelerate to rest; only small marks, dots and thumbs may overshoot slightly. Strokes draw instead of fading, entrances take their time while exits clear at once, and every movement stays inside the control's own footprint. Color changes use 150ms `ease`; press and lift use 150ms `cubic-bezier(0.34, 1.56, 0.64, 1)` (`--app-motion-easing-bounce`), with buttons, chips, menu options, toggles, segments, nav links and tabs scaling to 0.96 on press, and toggle thumbs sliding on the same bounce. All transform motion sits behind `prefers-reduced-motion: no-preference`. The code panel opens over `--app-motion-duration-medium` (220ms) with `--app-motion-easing-out` (`cubic-bezier(0.2, 0.8, 0.2, 1)`); under reduced motion it snaps over `--app-motion-duration-instant` (1ms); the theme menu grows from its trigger over the same duration on the bounce, and its check badge pops in.

### Buttons

- **Shape:** near-square (0.125rem), 2.125rem tall (1.75rem small), 0.75rem side padding (0.5rem small), label and optional 1rem icon centered with a 0.5rem gap.
- **Default:** Surface background, Border Strong outline, Ink Muted label.
- **Hover / Focus:** Surface Hover background with Ink label; the soft Stone focus ring on keyboard focus.
- **Pressed (in a group):** Selected fill, Ink, semibold.
- **Icon:** a square, borderless, transparent variant of the same button (2.125rem, or 1.75rem with a 0.875rem icon) for close, clear and reset actions. It always has an accessible name, and a matching `data-tooltip` shows that name below it on hover and keyboard focus: an Ink chip with Surface Raised text that fades and drops into place, anchored to the button's end edge so it opens inward.

### Segmented Controls

- **Style:** a Mist tray of equal-width segments in balanced rows: up to four options share one row, more split evenly (five as 3 + 2, six as 3 + 3), and all fit on one row once the control is 30rem wide. Labels are capitalized, and camelCase values read as words (Focus Visible).
- **Selected:** a raised Chalk segment with the Low shadow and a bold Ink label.

### Toggle Switches

- **Style:** the segmented control's Mist tray as a 3rem track holding one raised, square-ish white thumb (1.35rem, `--app-radius-lg` corners, Low shadow); no On/Off text. The bold legend sits on the left of the same row.
- **On:** the thumb slides right and the track and thumb border turn Charcoal, like the menu check badge.
- **Use:** every on/off playground setting (boolean props, optional content, compositions); multi-option choices stay segmented.

### Navigation

- **Style:** an Oat column with no right border. 2.125rem rows of regular 0.8125rem labels in Ink Muted, grouped under DM Mono eyebrows with plain Ink Muted counts (no fill), in the order Foundations, Layout, Components. Overview leads the list.
- **Hover / Active:** inside the sidebar, Selected is remapped to Mist, one step lighter than the column, so the active item reads without a dark pill. The active link takes Mist, Ink, semibold and a 2px Coral bar on its inline-start edge, and shows a small Charcoal dot (0.35rem) after its label, Overview included. Overview sits flush with the group labels; pages are indented one step (1.5rem) beneath them, and nested pages a step further, so the dot never changes the indent.
- **Search:** a field fixed above the links with a search icon, a "/" shortcut hint and, once typed in, a small icon button to clear it. It uses the shared docs field style: Surface background, Border Strong outline that darkens to Ink Muted on hover, 2.125rem tall, Ink Muted placeholder, the shared focus ring, and a Brick border when invalid. It filters pages by title or group name as you type, hides Overview and empty groups while searching, and shows a "No matches" line.
- **Mobile (below 640px):** the list hides behind a full-width bordered button reading "Browse" plus the bold current page title, with a chevron that flips when open; picking a page closes it.

### Foundations Pages

- **Swatches:** a grid of bordered tiles (12rem minimum, 0.125rem corners), each a 3.5rem block of the token's live color over its bold path and DM Mono value in Ink Muted. Groups are separated by 1.5rem.
- **Rows:** hairline-divided rows pairing the token name and value (10 to 14rem) with a live specimen: a sample sentence in the token's font, weight, or size, or a pill track whose accent dot slides at the token's duration on Play Motion.
- **Theme:** every swatch, specimen, and value renders through the selected product theme; the frame stays in the docs identity.

### Chips

- **Style:** quiet filter chips with no border and no fill at rest: Ink Muted label (0.8125rem), a middle dot and a regular count, 0.125rem corners, 0.5rem × 1rem padding.
- **Selected:** Selected fill, Ink label, semibold. No accent color; chips are filters, not state signals.
- **Behavior:** a `role="group"` of `aria-pressed` buttons; levels with no items are hidden rather than disabled.

### Side Panels

- **Style:** a 25rem right-hand column with a Title heading (Requirements, Code) and a top-right icon button to close it, with a Close tooltip. It always runs full height whatever it holds, and the code block fills the available height.
- **Mobile (below 640px):** the panel stacks below the content and scrolls into view when it opens or switches.
- **Requirements header:** the title over a muted summary line, closed by a hairline. The header stays fixed; only the chips and list below it scroll, with room left for focus rings.
- **Grouped list:** one Surface container per group with 1px Border and 0.125rem corners, under a semibold Ink heading such as "Must · 9" that matches the selected chip. Rows are hairline-divided full-width buttons (0.75rem × 1rem padding): a semibold title over a muted method line, a DM Mono ID, and a chevron that flips when open. One row is open at a time; its text is a single muted paragraph.

### Panels

- **Corner Style:** 0.25rem.
- **Background:** Surface Raised on the page.
- **Shadow Strategy:** Panel shadow (see Elevation).
- **Internal Padding:** 1rem.

### Code Panel

- **Style:** Graphite with an Iron border and Oat text, 0.25rem corners, a header row with a violet mark and a mono language label, DM Mono body at 1.8 line height.

### Menus

- **Style:** the theme picker opens a menu that inherits the inverted header (Iron on Graphite, 0.125rem corners, Panel shadow) that grows from its trigger's top-right corner with a slight overshoot.
- **Options:** Iron on hover; the chosen option takes the Selected fill, semibold Oat text, and a 1rem Oat badge with a Graphite check that pops in.

### Tabs

- **Style:** text tabs over a hairline; the active tab gets a 2px Ink underline and a bold Ink label.

## Do's and Don'ts

### Do:

- **Do** keep Coral to the logo and the active-page bar; use `--app-color-accent` (Charcoal, Oat in the header) for small "on" marks and the soft Stone `--app-color-focus` for focus, and show selection with the Selected fill (`app-selected`).
- **Do** keep every text color at 4.5:1 or better against its background.
- **Do** give every interactive element the shared `app-focus-ring` on `:focus-visible`, and give scroll containers `app-focus-ring-room` so rings are never clipped.
- **Do** make interaction feedback immediate, and keep bouncy motion short and behind `prefers-reduced-motion`. Build state changes in layers (grow the fill, then draw the mark), let only small marks overshoot, and clear on exit faster than you arrive.
- **Do** use `--app-*` roles for anything in the docs shell, and keep product components on `--product-*` tokens. Point a role at one of the eight grays rather than writing a new color, and use the space, control-height and motion tokens rather than literal sizes and timings.
- **Do** build new docs buttons from the shared button and its small and icon variants, and new fields from the shared field style, instead of one-off controls.

### Don't:

- **Don't** push the warm grays into beige or terracotta: keep shell neutrals at chroma 0.011 or less.
- **Don't** set interface text below 0.8125rem (counts excepted) or lighter than Ink Muted.
- **Don't** use Brick for anything but an invalid field's border.
- **Don't** use neon colors or glows.
- **Don't** set text in Coral.
- **Don't** let docs styling leak into product previews; product theme scopes reset docs-only values.
- **Don't** hard-code the shell as light-only; dark mode is planned.
