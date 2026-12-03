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

## 13. Guardrails Against AI Guesswork

Goal: wherever the system is silent, outdated, or contradicts itself, an agent finds an explicit answer or an explicit "stop and ask" instead of filling the gap itself. Every rule here is machine-readable, validated in CI, and carried into the generated `SKILL.md` and `AGENTS.md`. Already in place and not repeated here: contracts are the source of truth, contracts take precedence over requirements, and accessibility claims may be tagged Unverified.

1. Component lifecycle status
   - Problem: every contract looks equally supported today, so an agent cannot tell a stable component from a trial or a retiring one.
   - Rules: each contract declares one status: `experimental`, `ready`, or `deprecated`. A deprecated contract names an approved alternative, or states that none exists, and gives migration guidance (prop and variant mapping where one exists). An experimental contract states what is still unsettled. Status applies to the whole component in this step.
   - Limits: adding the field bumps `schemaVersion`, so the validator, types, generated instance contracts, and `CONTRIBUTING.md` versioning rules change together. Status changes follow the existing versioning rules (deprecation is minor, removal is breaking).
   - Done: every contract has a valid status, CI fails when it is missing or a deprecated contract lacks an alternative and migration path, and generated guidance tells agents to prefer `ready`, use `experimental` only when asked, and never pick a `deprecated` component for new work.
   - Open: should individual props, variants, and slots carry their own status? Should experimental components appear in the generated index by default? Does a deprecated component keep its docs page until removal?

2. AI uncertainty boundaries
   - Problem: requirements and guidance say what is approved but not what is undecided, so an agent infers missing behavior, props, states, or conventions from similar components or general practice.
   - Rules: every statement an agent may rely on is in exactly one class: approved (contract, requirement, or `AGENTS.md` rule), open question (recorded and undecided), or needs human review (named situations where an agent stops). Anything outside a contract is unsupported by default: no new props, variants, states, slots, tokens, or conventions without an approved source. Open questions live with the contract or requirement they belong to, not in chat or commit messages.
   - Limits: extends the existing `requirements/` format and generated guidance; no new top-level files or folders. The Unverified claim tag stays as is.
   - Done: contracts can record open questions; a named list of human-review triggers exists (for example: a needed prop or state the contract lacks, a deprecated component with no alternative, a requirement and contract that disagree, a missing token); generated guidance states the unsupported-by-default rule and the triggers; an eval in `evals/` checks that an agent asked for undeclared behavior stops and asks rather than inventing it.
   - Open: does a contract with open questions have to be `experimental`? Where do product-wide open questions live, given `DECISIONS.md` is only for direction changes?

3. Source authority and consistency
   - Problem: precedence between contracts and requirements is set, but not for the other sources an agent reads (tokens, implementation, docs pages, generated guidance, `PRODUCT.md`, `DESIGN.md`, and later design-tool files), and the same idea can go by different names in each.
   - Rules: one authority order covers every source, with which sources are authored and which are generated. Generated files are never authoritative over their inputs. A terminology map lists each canonical term and the names it goes by elsewhere (code, docs, UI text, design tools), such as "component" in the UI for "contract". When two sources disagree, the check reports the conflict and which source wins; it never resolves it silently, and an agent reports it rather than choosing.
   - Limits: design-tool sources are listed as future, non-authoritative inputs only; comparing against them stays in Later. Reuses existing stale-output and contract-conflict checks where possible.
   - Done: the authority order and terminology map are written once and included in generated guidance; each source records its version or generation state; CI fails on a known conflict (for example, a term used against its mapping, a docs or guidance statement that contradicts its contract, or a stale generated file) and names both sources.
   - Open: which conflicts can be detected deterministically and which need a review step? Does the terminology map cover UI text, or only system terms?

## 14. Governance

Lean: write down what is already true, then add the few missing pieces. No process a solo project cannot follow.

1. Ownership: add an Ownership section to `CONTRIBUTING.md` naming the owner, listing the changes that need owner approval (contracts, requirements, tokens, themes, public API), and stating that agents propose changes but never approve them.
2. Releases: add `CHANGELOG.md` with Added, Changed, Deprecated, Removed, and Fixed sections. Tag `0.1.0` for the current state. Add a release step to the `CONTRIBUTING.md` checklist: classify, bump `package.json`, update the changelog, tag. Decide the cadence: per change or batched.
3. "Almost fits" flow: document in `CONTRIBUTING.md` the three outcomes when a component falls short: use it as is, extend the contract, or build a local one-off that stays out of the system.

## Later

- Visual styling controls in the New Component editor, so people can shape a component's look without editing SCSS.
- A Create permission that limits who can add components.
- Small token-backed utility class set (spacing, text, visually hidden) with rules that utilities never replace components.
- Advanced contract-to-code conformance reporting: drift in props, variants, states, token usage, and accessibility beyond the current deterministic checks.
- Reverse contract comparison: read implemented components back into contracts and produce reviewable diffs.
- Token usage analysis reports.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing, and accepting changes.
- Figma integration for generating and updating component sets, variants, properties, and variable bindings from contracts.
- Figma component audit and Specs CLI exploration.
- Bidirectional synchronization across design and code.
- Contract-to-design-source validation: compare design-tool components, properties, anatomy, and variable bindings against contracts.
- Contribution intake: GitHub issue templates for new component, enhancement, and bug. A proposal states purpose, checks existing contracts' `useInstead`, lists variants and states, and cites requirements.
