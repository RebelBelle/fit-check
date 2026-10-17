# Decisions

## 2026-10-17
- Repo is private for now.
- Scope cap for week one: 4 layout primitives, 1 AppShell, 4 components (Button, Input, Card, Dialog).
- Brands live in theme files only. Success test: swap brands with zero component edits.
- Docs: custom lightweight page (glob-registered `*.examples.tsx`, one example per state) instead of Storybook, for now.
- Accepted: GHSA-vfj7-8cjw-p6xm (braces) via stylelint. Dev-only, no untrusted input, no patched version exists. Recheck around 2026-10-31.