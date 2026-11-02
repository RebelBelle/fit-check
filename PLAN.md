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
- Custom documentation shell, navigation, playground and example registration.
- SCSS styling architecture.

## 2. Component Library — COMPLETED

All initial components are implemented:

- Avatar
- Button
- Icon-Only Button
- Card
- Checkbox and Checkbox Group
- Dropdown
- Input
- Radio and Radio Group
- Select
- Switch
- Tabs
- Textarea
- Tooltip
- Dialog (native `<dialog>`)

Continue refining components as needed, following established token, accessibility and implementation patterns.

## 3. Contracts and Generated Artifacts — IN PROGRESS

- Establish a typed, data-only component contract format authored directly in JSON.
- Define and maintain a TypeScript type for validating the contract structure.
- Use the approved `ComponentContract` schema and Button contract as the baseline.
- Contracts should document, as applicable:
  - `schemaVersion`, `name`, and `purpose`
  - `useInstead`
  - `variants`
  - `slots`
  - `propsCoverage` and `props`
  - `states`
  - `behaviour`
  - `layout`
  - `a11y`
  - `tokens`
  - `composition`
  - `rules`
- Keep contracts deliberately simple and readable:
  - Prefer flat lists and concise descriptions.
  - Represent states as simple identifiers.
  - Represent behavior and accessibility requirements as readable strings.
  - Represent permitted component tokens as a flat list of token paths.
  - Avoid nested anatomy trees, complex state structures, token-binding matrices, and unnecessary IDs or metadata.
  - Do not duplicate semantic token relationships already defined by the token system.
  - Extend the schema only when a concrete use case requires it.
- Validate the contract format against representative shipped components before expanding contract coverage.
- Use JSON contracts directly as the source for component documentation in Fit-Check.
- Button contract milestone — COMPLETED:
  - [x] Author the Button contract as JSON and validate it with the shared TypeScript `ComponentContract` type.
  - [x] Source Button's name, purpose and accessibility guidance from the authored JSON contract.
  - [x] Show the same authored JSON in a read-only panel that opens, closes and reflows the workbench.
  - [x] Verify contract props, variants, sizes and states against Button and its Playground example.
  - [x] Pass lint, typecheck and production build acceptance checks.
- Avatar contract milestone — COMPLETED:
  - [x] Author the Avatar contract directly in JSON and validate it with the shared TypeScript `ComponentContract` type.
  - [x] Source Avatar's name, purpose and accessibility guidance from the authored JSON contract.
  - [x] Show the authored JSON in the same read-only, collapsible panel used on the Button page.
  - [x] Verify Avatar props, sizes, supported content states and behavior against its implementation and examples.
  - [x] Pass lint, typecheck and production build acceptance checks.
- Generate `SKILL.md` and `AGENTS.md` from contracts and authored requirements.
- Ensure CI validates contracts and detects invalid or stale generated artifacts.
- Keep contracts independent of React and design tools to support potential future visual editing, Figma integration, and code-to-contract comparison.

## 4. Documentation and Requirements

- Complete component examples covering declared variants and meaningful states.
- Assemble the component reference page.
- Add layout primitives only where justified by actual requirements.
- Keep documentation independent of its design source.
- Write `requirements/` rules using MUST/SHOULD/COULD statements.
- Document accessibility and behavioral requirements.
- Enforce approved component abstractions, token usage, accessible labels and required examples.
- Document component versioning rules in `CONTRIBUTING.md`.

## 5. Validation

- Verify token changes propagate correctly.
- Verify hardcoded values are caught by enforcement.
- Verify theme switching works without component changes.
- Verify representative components conform to their contracts and requirements.
- Verify generated artifacts are reproducible and CI catches stale output.
- Evaluate AI coding-agent performance with and without generated guidance; record results in `evals/results.md`.

## 6. Future Roadmap — Not Current Scope

- Contract-to-code conformance reporting: compare implementations against contracts and identify drift in props, variants, states, token usage and accessibility.
- Contract-to-design-source validation: compare design-tool components, properties, anatomy and variable bindings against platform-independent contracts.
- Visual component contract editor with structured authoring and editing.
- Figma integration for generating and updating component sets, variants, properties and variable bindings from contracts.
- Reverse contract comparison: read implemented components back into contracts and produce reviewable diffs.
- Bidirectional synchronization across design and code.
- Token usage analysis reports.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing and accepting changes.

## 7. Deferred

- Reorganize /components into component-specific folders, colocating implementations, styles, examples, and contracts where applicable. Complete after all contracts are authored; update imports, example discovery, and tooling accordingly.
- Component scaffold automation.
- Reusable base GitHub template repository.
- Segmented-control refinements.
- Token naming convention audit.
- Token-root `$description` collision warnings.
- Figma component audit and Specs CLI exploration.
