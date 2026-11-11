# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Frontend engineers and AI coding agents using reusable React components to build interfaces.

## Product Purpose

Fit-Check is a private, AI-friendly design system. It provides token-driven components with explicit contracts, accessible behavior, enforceable rules, and generated documentation that coding agents can follow reliably. Success means brands can be switched through theme files without editing components, and people and agents can understand and use the component system from its documentation.

## Positioning

One component set re-skinned per brand through theme files alone, with zero component edits, combined with machine-readable component contracts and generated guidance that coding agents can follow and CI can check. Open-code systems such as shadcn/ui, Radix Themes, and Park UI offer editable or themeable components, but not contract-driven, agent-readable specifications enforced in CI.

## Operating Context

A personal research and development project, built and used by its author as a portfolio and research piece on AI-friendly design systems. There are no outside teams or production consumers yet. Work happens in the repository with coding agents (Claude Code, Codex) driven by `AGENTS.md`, generated `SKILL.md` guidance, and the local documentation site.

## Brand Personality

Warm, playful, exploratory. The interface should make it easy to try examples and discover how the system behaves.

## Anti-references

Avoid marketing-heavy layouts. The documentation should prioritize fast navigation and hands-on demos, taking cues from Linear and Radix documentation.

## Design System Inspiration

| Design System                                   | Category                                 | Pertinent Inspiration                                                                                                                                                                        |
| ----------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Adobe Spectrum 2](https://spectrum.adobe.com/) | Enterprise Design System                 | Refined, expressive visual language, stronger hierarchy, modern iconography, and polished components.                                                                                        |
| [Radix Themes](https://www.radix-ui.com/themes) | React UI System                          | Clean, restrained UI, cohesive component styling, and flexible visual theming.                                                                                                               |
| [Park UI](https://park-ui.com/)                 | Open-Code Component System               | Minimal, carefully styled components, consistent visual variants, and AI-friendly composability.                                                                                             |
| [shadcn/ui](https://ui.shadcn.com/)             | Open-Code / AI-Oriented Component System | Modern, clean SaaS aesthetics, editable components, and composable patterns.                                                                                                                 |
| [Layout UI](https://layout.design/)             | AI-Oriented Design-System Context        | Machine-readable component rules and design-system context for AI agents. Retain as an architectural reference; its showcased visual style is more specific and less universally applicable. |

## Design Principles

- Make component behavior easy to explore through working examples.
- Keep navigation quick and documentation close to the code it explains.
- Keep brand variation in themes so components remain reusable.
- Keep Fit-Check's documentation identity fixed; selected product themes affect only themed examples.
- Make accessible behavior part of the component contract and examples.
- Keep the system independent of any one design tool.

## Evidence on Hand

None yet: no user research, testimonials, metrics, or case studies exist, and none may be claimed. The planned AI coding-agent evaluations (with and without generated guidance, recorded in `evals/results.md`) will be the first evidence once run.

## Product Principles

- Contracts are the source of truth; code, docs, and agent guidance follow from them.
- Requirements are the floor each contract must meet; a contract may add to or narrow them, never weaken a MUST.
- Brand differences live only in theme files; switching brands never requires a component edit.
- Rules that matter are enforced by CI, not only documented.
- People and agents must be able to use the system from its documentation alone.
- Claims about the system are backed by evidence before they are made.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Support keyboard interaction and reduced motion, in addition to semantic accessible defaults.
