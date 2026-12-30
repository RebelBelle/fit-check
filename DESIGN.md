---
name: Fit Check
description: Documentation identity for the Fit-Check design system workbench.
---

# Design System: Fit Check

This file describes the taste behind the **documentation identity**: the workbench shell, navigation, playgrounds and code panels. It is edited by hand. Values live in `src/App.scss`; product components and their themes come from `tokens/` and the component contracts.

## Overview

**Creative North Star: "The Workbench"**

Fit Check is a well-lit bench where components are laid out to pick up, turn over and test. The theme, **Ink Rail**, is a warm monochrome shell, so the product component on the bench, in whichever theme is selected, is the only real color on the page. The header and code panels are a soft charcoal that frames the bench without the hard contrast of near-black.

The mood is calm, precise and slightly warm. Corners are near-square, panels lift on soft warm shadows rather than borders, and type does the expressive work: heavy Albert Sans headings against light Archivo, with DM Mono for eyebrows, counts and code. Controls feel snappy and quiet, with instant feedback and small, bouncy transitions.

Rejected: marketing-heavy layouts, beige or terracotta grays, pale or tiny text, neon, a dark sidebar, hard near-black panels. In dark mode the shell follows the product themes' rule: colors are calculated from the light ones, and higher surfaces are lighter.

## Colors

**The One Brand Color Rule.** Coral is used only in the logo, the active-page bar, the light/dark switch icons and accents that echo the logo. Focus, "on" marks and selection stay neutral, so nothing competes with the product theme being previewed.

**The Few Grays Rule.** The shell uses only the nine warm grays, plus Brick for errors and Amber for warning icons. A new need maps to an existing gray through a role.

**The Readable Ink Rule.** Text uses Ink or Ink Muted at 4.5:1 or better against its actual background.

## Typography

**The Comfortable Reading Rule.** Most interface text is 13px, the smallest size for words. Only counts, token values and key hints go smaller. Prefer 14px for anything people read rather than scan.

**The Weight Means Current Rule.** Extra weight marks headings, legends, sidebar parents and the current selection. Unselected page links and options stay regular.

## Do's and Don'ts

### Do:

- **Do** keep Coral to the logo, the active-page bar, the light/dark switch icons and logo-echo accents; use `--app-color-accent` for "on" marks, `--app-color-focus` for focus, and the Selected fill for selection.
- **Do** keep every text color at 4.5:1 or better against its background.
- **Do** give every interactive element `app-focus-ring` on `:focus-visible`, and scroll containers `app-focus-ring-room`.
- **Do** keep bouncy motion short and behind `prefers-reduced-motion`.
- **Do** use `--app-*` roles, space, control-height and motion tokens in the docs shell, and keep product components on `--product-*` tokens.
- **Do** build new docs controls from the shared button variants and field style.

### Don't:

- **Don't** push the warm grays into beige or terracotta: keep shell neutrals at chroma 0.011 or less.
- **Don't** set interface text below 13px (counts, token values and key hints excepted) or lighter than Ink Muted.
- **Don't** use Brick for anything but an invalid field's border.
- **Don't** use neon colors or glows.
- **Don't** set text in Coral.
- **Don't** let docs styling leak into product previews.
- **Don't** hand-pick dark shell colors; calculate them from the light ones.
