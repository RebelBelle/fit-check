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

- Establish a platform-agnostic, machine-readable JSON component contract format.
- Define and maintain a shared TypeScript type for contract validation.
- Validate the format against representative shipped components before expanding coverage.
- Establish JSON contracts as the source of truth for component specifications and documentation in Fit-Check.
- Define a JSON format for component instance configuration.
- Ensure contracts and instance configurations can be consumed deterministically without AI.
- Authored JSON contracts, contract-driven guidance, and read-only JSON panels now cover all independently documented components. Components used only through a parent API are covered by the parent contract.
- Generate SKILL.md and AGENTS.md from contracts and authored requirements.
- Ensure CI validates contracts and detects invalid or stale generated artifacts.
- Keep contracts independent of React and design tools. Platform-specific implementations and adapters may consume them.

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
- Verify component implementations conform to their contracts through deterministic validation.
- Evaluate AI coding-agent performance with and without generated guidance; record results in `evals/results.md`.

## 6. Future Roadmap — Not Current Scope

- Advanced contract-to-code conformance reporting beyond initial deterministic validation: identify drift in props, variants, states, token usage and accessibility.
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
