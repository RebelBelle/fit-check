# Decisions

## 2026-10-17
- Repo is private for now.
- Scope cap for week one: 4 layout primitives, 1 AppShell, 4 components (Button, Input, Card, Dialog).
- Brands live in theme files only. Success test: swap brands with zero component edits.
- Docs: custom lightweight page (glob-registered `*.examples.tsx`, one example per state) instead of Storybook, for now.
- Design-tool agnostic: the docs page and component examples must work independently of Figma or any other design source.
- Contracts: typed, data-only *.contract.ts files are the source of truth; generate and commit contracts.generated.json for downstream tooling. Rules declare enforcement via type, lint, check, or none.
- Accepted: GHSA-vfj7-8cjw-p6xm (braces) via stylelint. Dev-only, no untrusted input, no patched version exists. Recheck around 2026-10-31.
- Fit-Check owns persistent `--tool-*` tokens for its docs UI. Product themes provide `--product-*` tokens inside `ProductThemeScope` for rendered examples only; changing the picker must not rebrand the documentation shell or require component edits.
