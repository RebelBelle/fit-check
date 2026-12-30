# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Frontend engineers and AI coding agents using reusable React components to build interfaces, and designers who build and maintain a design system and its themes.

## Product Purpose

Fit-Check is an AI-friendly design system. It provides token-driven components with explicit contracts, accessible behavior, enforceable rules, and generated documentation that coding agents can follow reliably.

## Positioning

Fit-Check pairs components with contract-driven, agent-readable specifications that CI enforces. Open-code systems such as shadcn/ui, Radix Themes, and Park UI offer editable or themeable components, but not that.

## Operating Context

A personal research and development project, built and used by its author as a portfolio and research piece on AI-friendly design systems. There are no outside teams or production consumers yet. Work happens in the repository with coding agents (Claude Code, Codex) driven by `AGENTS.md`, generated `SKILL.md` guidance, and the local documentation site.

## Brand Personality

Warm, playful, exploratory. The interface should make it easy to try examples and discover how the system behaves.

## Anti-references

Avoid marketing-heavy layouts. The documentation should prioritize fast navigation and hands-on demos, taking cues from Linear and Radix documentation.

## Design Principles

- Make component behavior easy to explore through working examples.
- Keep navigation quick and documentation close to the code it explains.
- Keep Fit-Check's documentation identity fixed; selected product themes affect only themed examples.
- Make accessible behavior part of the component contract and examples.
- Keep the system independent of any one design tool.
- Semi-bold is for emphasis with a purpose; everything else uses the body weight.

## Evidence on Hand

One AI coding-agent evaluation, with and without generated guidance (`evals/results.md`): both scored full marks on three small tasks, and guidance saved no time. It was one run per condition on one model, so it supports no claim that guidance improves results. No user research, testimonials, or case studies exist, and none may be claimed.

## Product Principles

- Contracts are the source of truth; code, docs, and agent guidance follow from them.
- Requirements are the floor each contract must meet; a contract may add to or narrow them, never weaken a MUST. Conflicts fail CI, and a person fixes the contract or amends the requirement.
- Brand differences live only in theme files; switching brands never requires a component edit.
- Rules that matter are enforced by CI, not only documented.
- People and agents must be able to use the system from its documentation alone.
- Warnings about a theme show on screen in Fit-Check itself; nobody needs the code or a terminal to see them.
- Claims about the system are backed by evidence before they are made.

## Governance

Sized to one owner, with coding agents as the main contributors.

- **One owner.** Agents propose and implement changes; the owner approves any change to contracts, requirements, tokens, themes, or the public API.
- **Checks are the first reviewer.** Human review covers what checks cannot judge: purpose, naming, and fit.
- **Every change is visible.** Each release will have a version and a changelog entry (`PLAN.md` step 13). Breaking changes and deprecations are announced before they land.
- **Deprecate before removing.** A deprecated component, prop, or token keeps working, is marked in its contract and docs, and names its replacement until a breaking release removes it.
- **No silent forks.** When a component almost fits, use it as is, extend the contract, or build a documented one-off outside the system.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Support keyboard interaction and reduced motion, in addition to semantic accessible defaults.
