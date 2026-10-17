# Decisions

## 2026-10-17

- Repo is private for now.
- Scope: Button first, then Input, Card, Dialog. Layout primitives and AppShell components are deferred until a component needs them.
- Brands live in theme files only. Success test: swap themes with zero component edits.
- Tokens: DTCG JSON in three tiers (foundation, semantic, component), compiled to CSS variables. Themes change foundation values only.
- Docs: custom lightweight page with glob-registered `*.examples.tsx`, not Storybook. Extract a shared playground template after the second component.
- Docs UI owns `--tool-*` tokens; product themes provide `--product-*` tokens only inside `ProductThemeScope`. Switching themes never restyles the docs shell.
- Styles are SCSS; generated token CSS is the exception.
- Design-tool agnostic: nothing depends on a specific design source.
- Contracts (`*.contract.ts` plus a generated JSON snapshot) are planned but deferred until the vertical slice is validated.
- Accepted risk: GHSA-vfj7-8cjw-p6xm (braces) via stylelint. Dev-only, no untrusted input, no patched version. Recheck around 2026-10-31.
