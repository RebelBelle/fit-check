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
- ESLint, Prettier, token-only style linting and Git hooks.
- CI for formatting, linting, typechecking and builds.
- Three-tier token architecture and token build pipeline.
- Dynamic theme discovery and theme switching.
- Assemble the component reference page: custom documentation shell, navigation, playground and example registration.
- Navigation search: filters Foundations, Primitives, and Components by name as you type, stays pinned to the top of the sidebar, and opens with `/`.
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

- Assess and define a minimal, token-driven layout system.
- Establish grid, column sizing, responsive behavior, and spacing.
- Define contracts and examples for shipped primitives.
- Validate composition with existing components.

## 5. Foundations - COMPLETED

- Add a Foundations group to the docs navigation with Colors, Typography, and Motion pages generated from the built tokens.
- Each theme's palette, type scale, and motion tokens are visible without reading JSON.

## 6. Documentation and Reference Page - COMPLETED

Documentation stays independent of its design source throughout.

1. Implement automated checks for contract-to-playground state coverage, including explicit controls and interaction-driven demonstrations. Discover every contract with declared states automatically so no component can skip the check.
2. Complete component examples covering declared variants and meaningful states, distinguishing component-owned states from composition states where applicable. Use the step 1 failures as the work list.
3. Generate playground controls from contracts instead of hand-writing them per example: one control per contract prop and state in a fixed order, one config driving both the preview and the code sample, and a test that fails when a prop or state has no control. Migrate Button first, then the rest in small batches; composed playgrounds (parent/trigger states shown alongside, never credited to the child contract) come last. Flag props or states missing from contracts along the way.
4. Generate each theme's color scales from one seed per scale in the token build, like the docs accent scale in `App.scss`: true low-chroma neutrals instead of brand-tinted ones, a full even step range, and shadows derived from the neutral seed. Done before the audit so contrast is checked on final colors.
5. Tokens lean-down: remove unused and pass-through tokens, generate spacing, size, type, and radius scales from per-theme bases, give borrowed colors their own roles, and lint raw values and undefined variables.
6. Audit accessibility and behavioral requirements for shipped components; verify existing requirements remain accurate and complete.
7. Write `requirements/` rules using MUST/SHOULD/COULD statements, including general behavior and accessibility requirements for shipped components, based on the completed audit. Files: `requirements/accessibility.md`, `requirements/behavior.md`.
8. Implement automated enforcement for abstractions, token usage (including the token tier rule), accessible labels, and required examples, based on the written rules. Include token tier, theme shape, product-only token, Icon, required example, and per-option axe tests.
9. Document component versioning rules in `CONTRIBUTING.md`: prop removal/change is breaking; adding an element or variant is minor; rebinding a token is a patch.

## 7. Validation - COMPLETED

- Verify token changes propagate correctly.
- Verify hardcoded values are caught by enforcement.
- Verify theme switching works without component changes.
- Verify representative components conform to their contracts and requirements.
- Verify generated artifacts are reproducible and CI catches stale output.
- Verify component implementations conform to their contracts through deterministic validation.
- Verify composed playgrounds distinguish component-owned states from parent/trigger states, expose relevant composition states, and demonstrate the intended interaction behavior.
- Evaluate AI coding-agent performance with and without generated guidance; record results in `evals/results.md`.

## 8. Motions - COMPLETED

- Perform UI animation modernization pass across components: CSS only, driven by motion tokens, with `prefers-reduced-motion` honored.

## 9. Tokens Audit - COMPLETED

- Audit token files and names against the DTCG format (designtokens.org, 2025.10): confirm `$type` and `$value` shapes, group and name rules, and reference syntax.
- Fix what the build or validators would reject.
- Record naming conventions in `CONTRIBUTING.md`.

## 10. Requirements & Accessibility - COMPLETED

- Add a requirements side panel containing the rules a component cites, rendered from `requirements/*.md` by ID (prototyped inline on Tooltip in `64b30fc`)
- Cite rules in the other contracts.
- Implement Accessibility in the component page as a spec sheet, with cited requirement IDs linking into the Requirements panel.
- Every contract lists accessibility claims that name the rules they meet and how each is verified.
- Contracts take precedence over requirements; requirements are the floor every contract must meet, and conflicts fail CI.
- A contract claim with no test yet is allowed when tagged Unverified.
- Amend A11Y-14 to cover images inside a named `role="img"` ancestor.

## 11. Component Scaffold Automation - COMPLETED

Deterministic and agent-agnostic, in two steps:

1. Contract-driven registration: a script, run by `npm run generate`, derives instance contracts, instance types, and the React renderer map from contract files, so a new contract is registered without hand-editing `instance-contracts.ts`, `instances.core.ts`, or `instances.tsx`; CI fails when the output is stale.

2. Scaffold from a contract: one command fills the contract's folder with a component stub (the contract's props, variants, and slots), styles, an example using the contract's variants, and `index.ts`, then runs registration, token build, and guidance generation. It never overwrites a file and adds no component token file; CI fails until the stub's states and controls are finished.

## 12. Visual Contract Editor

Lean: it connects existing pieces (contract validation, `npm run scaffold`, generated playgrounds, CI checks) instead of rebuilding them. Docs-only, available in the dev server. The UI says "component", not "contract", since most people know the former. Anyone can create for now; a Create permission may restrict it later.

1. New Component draft page: New Component opens its own page, so the form never sits over another component, with the form in the side panel. Preview, Playground, and Accessibility show friendly empty states until the component exists. The form covers name, purpose, props (string, boolean, enum, bounded number), variants, slots, and states, with a live JSON preview validated by the existing contract validator and a Copy JSON button.
2. Save and scaffold: a dev-only Vite middleware, like the token rebuild plugin, writes the contract to `src/components/<folder>/<Name>.contract.json`, refuses to overwrite, and runs `npm run scaffold`; the new component page appears without a restart.
3. Guided finish: a scaffolded component's page shows a To Finish checklist built from the same checks CI runs (state previews, playground controls, accessibility claims, placeholder markup), so a human or agent sees what is left; it disappears when everything passes.

Not in scope: editing existing contracts, visual styling controls, authoring accessibility claims in the form, Create permissions, and any production or hosted editing.

## Later

- Visual styling controls in the New Component editor, so people can shape a component's look without editing SCSS.
- A Create permission that limits who can add components.
- Small token-backed utility class set (spacing, text, visually hidden) with rules that utilities never replace components.
- Advanced contract-to-code conformance reporting: drift in props, variants, states, token usage, and accessibility beyond the current deterministic checks.
- Reverse contract comparison: read implemented components back into contracts and produce reviewable diffs.
- Token usage analysis reports.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing, and accepting changes.
- Make requirement "Checked by" lines verifiable: they are free text today, so nothing confirms the checks they name exist. Reuse the contract claim test ref pattern (`file › suite › test`, checked by `generate-guidance.test.ts`).
- Figma integration for generating and updating component sets, variants, properties, and variable bindings from contracts.
- Figma component audit and Specs CLI exploration.
- Bidirectional synchronization across design and code.
- Contract-to-design-source validation: compare design-tool components, properties, anatomy, and variable bindings against contracts.
