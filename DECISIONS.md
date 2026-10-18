# Decisions

## 2026-10-18

- Planned: a `new:component` scaffold script in `scripts/`, extracted from the first three hand-built components. Not built until then.

## 2026-10-17

- Repo is private for now.
- Scope: Button first, then Input, Card, Dialog. Layout primitives and AppShell components are deferred until a component needs them.
- Brands live in theme files only. Success test: swap themes with zero component edits.
- Tokens: DTCG JSON in three tiers (foundation, semantic, component), built with Style Dictionary into `tokens/build` and compiled to CSS variables. Themes change foundation values only.
- Shared `control` token group (component tier) drives sizing, borders, and focus for all form controls. Button and Input reference it; future controls (Select, Textarea) will too. Components own only what is unique to them.
- Themes: `theme-1` and `theme-2` are generic and share the same semantic names. Theme values live in `tokens/themes`; theme runtime code lives in `src/theming`. Swap test passed with zero component edits and nothing needed fixing.
- Docs: custom lightweight page with glob-registered `*.examples.tsx`, not Storybook. Extract a shared playground template after the second component.
- Docs UI owns `--tool-*` tokens; product themes provide `--product-*` tokens only inside `ProductThemeScope`. Switching themes never restyles the docs shell.
- Styles are SCSS; generated token CSS is the exception.
- Design-tool agnostic: nothing depends on a specific design source. No design-tool audit; generic themes stand in for one.
- Single running DECISIONS log. No separate `adr/` folder.
- Tooling: Prettier with eslint-config-prettier; Stylelint with `strict-value` on component styles, so raw values in components fail lint. Button sizes and the primary edge shadow are tokenized.
- Dropped for now: Button class prefix, primary hover lift, keyed example registry. Revisit the registry when Input is added.
- Contracts (`*.contract.ts` plus a generated JSON snapshot) are planned but deferred. Decide the format after Input and Card exist, then generate SKILL.md and AGENTS.md from them.
- Accepted risk: GHSA-vfj7-8cjw-p6xm (braces) via stylelint. Dev-only, no untrusted input, no patched version. Recheck around 2026-10-31.