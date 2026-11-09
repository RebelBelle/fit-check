# Fit-Check Roadmap

## Project Objective

Maintain a platform-independent, machine-readable design-system specification that AI agents and future tooling can consume, validate and use consistently across design and implementation.

## Principles

- Build an AI-friendly, token-driven React design system with explicit component contracts, accessible behavior, enforceable rules, and generated documentation.
- Keep the architecture design-tool agnostic. Brand differences belong in theme files; theme switching must not require component changes.
- Use SCSS, Vite, React, TypeScript, and a lightweight custom documentation site. No Storybook.
- Keep implementation incremental. Avoid unnecessary abstractions and explain significant architectural trade-offs before expanding scope.
- Maintain `DECISIONS.md` as the architectural decision log.

## 1. Foundation — COMPLETED

- Vite, React, TypeScript, repository structure and development tooling.
- ESLint, Prettier, strict-value enforcement and Git hooks.
- CI for formatting, linting, typechecking and builds.
- Three-tier token architecture and token build pipeline.
- Dynamic theme discovery and theme switching.
- Assemble the component reference page: custom documentation shell, navigation, playground and example registration.
- SCSS styling architecture.

## 2. Component Library — COMPLETED

All initial components are implemented:

- Avatar
- Button
- Button (icon-only)
- Card
- Checkbox
- Checkbox Group
- Dialog (native `<dialog>`)
- Dropdown
- Input
- Radio Group
- Select
- Switch
- Tabs
- Textarea
- Tooltip

Continue refining components as needed, following established token, accessibility and implementation patterns.

## 3. Contracts and Generated Artifacts — COMPLETED

- Establish a platform-agnostic, machine-readable JSON component contract format.
- Define and maintain a shared TypeScript type for contract validation.
- Validate the format against representative shipped components before expanding coverage.
- Establish JSON contracts as the source of truth for component specifications and documentation in Fit-Check.
- Define a JSON format for component instance configuration.
- Ensure contracts and instance configurations can be consumed deterministically without AI.
- Authored JSON contracts, contract-driven guidance, and read-only JSON panels cover all independently documented components. Components used only through a parent API are covered by the parent contract.
- Generate SKILL.md and AGENTS.md from contracts and authored requirements.
- Ensure CI validates contracts and detects invalid or stale generated artifacts.
- Keep contracts independent of React and design tools. Platform-specific implementations and adapters may consume them.

## 4. Primitives — COMPLETED

- Assess and define a minimal, token-driven layout system
- Establish grid, column sizing, responsive behavior, and spacing
- Define contracts and examples for shipped primitives
- Validate composition with existing components

## 5. Documentation and Reference Page

Ordered so each step builds on the previous one. Documentation stays independent of its design source throughout.

1. Implement automated checks for contract-to-playground state coverage, including explicit controls and interaction-driven demonstrations. Discover every contract with declared states automatically so no component can skip the check.
2. Complete component examples covering declared variants and meaningful states, distinguishing component-owned states from composition states where applicable. Use the step 1 failures as the work list.
3. Generate playground controls from contracts instead of hand-writing them per example: one control per contract prop and state in a fixed order, one config driving both the preview and the code sample, and a test that fails when a prop or state has no control. Migrate Button first, then the rest in small batches; composed playgrounds (parent/trigger states shown alongside, never credited to the child contract) come last. Flag props or states missing from contracts along the way. DONE (`f57d1a6` through `b1332fd`).
4. Generate each theme's color scales from one seed per scale in the token build, like the docs accent scale in `App.scss`: true low-chroma neutrals instead of brand-tinted ones, a full even step range, and shadows derived from the neutral seed. Done before the audit so contrast is checked on final colors. DONE (`fdc778a`).
   - Tokens lean-down: remove unused and pass-through tokens, generate spacing, size, type, and radius scales from per-theme bases, give borrowed colors their own roles, and lint raw values and undefined variables. DONE (`1050bda`, `c7b2422`).
5. Audit accessibility and behavioral requirements for shipped components; verify existing requirements remain accurate and complete. DONE (`57489b0`, `5b0ae72`, `63ff623`).
6. Write `requirements/` rules using MUST/SHOULD/COULD statements, including general behavior and accessibility requirements for shipped components, based on the step 5 audit. DONE (`requirements/accessibility.md`, `requirements/behavior.md`).
7. Implement automated enforcement for abstractions, token usage (including the token tier rule), accessible labels, and required examples, based on the step 6 rules. DONE (token tier, theme shape, product-only token, Icon, required example, and per-option axe tests).
8. Document component versioning rules in `CONTRIBUTING.md`: prop removal/change is breaking; adding an element or variant is minor; rebinding a token is a patch. DONE.

## 6. Validation

- Verify token changes propagate correctly.
- Verify hardcoded values are caught by enforcement.
- Verify theme switching works without component changes.
- Verify representative components conform to their contracts and requirements.
- Verify generated artifacts are reproducible and CI catches stale output.
- Verify component implementations conform to their contracts through deterministic validation.
- Verify composed playgrounds distinguish component-owned states from parent/trigger states, expose relevant composition states, and demonstrate the intended interaction behavior.
- Evaluate AI coding-agent performance with and without generated guidance; record results in `evals/results.md`.

## 7. Future Roadmap — Not Current Scope

- Advanced contract-to-code conformance reporting beyond initial deterministic validation: identify drift in props, variants, states, token usage and accessibility.
- Contract-to-design-source validation: compare design-tool components, properties, anatomy and variable bindings against platform-independent contracts.
- Visual component contract editor with structured authoring and editing. Creating a contract here triggers scaffolding, and the same UI guides a human or agent through the authored portion scaffolding cannot generate (visual design and behavior).
- Figma integration for generating and updating component sets, variants, properties and variable bindings from contracts.
- Reverse contract comparison: read implemented components back into contracts and produce reviewable diffs.
- Bidirectional synchronization across design and code.
- Token usage analysis reports.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing and accepting changes.

## 8. Deferred

- Component scaffold automation, deterministic and agent-agnostic, in two steps:
  1. Contract-driven registration: a script, run by `npm run generate`, derives instance contracts, instance types, and the React renderer map from contract files, so a new contract is registered without hand-editing `instance-contracts.ts`, `instances.core.ts`, or `instances.tsx`; CI fails when the output is stale.
  2. Scaffold from a contract: one command creates the component folder, a component stub with the contract's props, variants, and slots, styles, a component token file stub, an example using the contract's variants, and `index.ts`, then runs registration, token build, and guidance generation.
- Token naming convention audit.
- Figma component audit and Specs CLI exploration.
- Small token-backed utility class set (spacing, text, visually hidden) with rules that utilities never replace components.
- Requirements panel: a "Show Requirements" segment beside "Show Code" opens a side panel listing the rules a component cites, rendered from `requirements/*.md` by ID (prototyped inline on Tooltip in `64b30fc`); then cite rules in the other contracts and decide where the Accessibility notes live.
