---
name: next-contract
description: Identify, author, integrate, and verify the next uncovered Fit-Check component contract. Use for continuing component contract coverage in this repository; not for audits or schema redesign.
---

# Next Fit-Check Component Contract

Create the next missing component contract using the repository's authored JSON pattern. Keep the contract accurate to the shipped component and use the same JSON as the source for its documentation guidance and read-only panel.

## Workflow

1. Read `PLAN.md`, list `src/components/*.contract.json`, and inspect the component library and registered examples. Select the next uncovered component from the roadmap/library order; do not ask the user to choose it.
2. Before authoring, inspect the component's implementation/API, SCSS, playground example, relevant documentation, token sources, and components it composes. Verify props, defaults, variants, states, conditional and fallback behavior, layout, accessibility, and example-specific behavior from those sources.
3. Create one platform-independent, data-only `*.contract.json` using the existing `ComponentContract` format. Validate it with `validateComponentContract` from `src/components/contracts.types.ts`.
4. Integrate that same JSON into the component example and documentation workflow. Derive the page title, purpose, and accessibility notes from the validated contract. Add the contract to `src/App.tsx` so the existing read-only JSON panel and collapsible behavior consume the authored JSON directly.
5. Add or update the component's **By Intent** row in `requirements/selection.md`, then run `npm run generate`.
6. Keep `PLAN.md` concise and milestone-oriented. Update only the general contract-coverage milestone when appropriate. Never add per-component checklists, schema descriptions, verification steps, or execution logs.
7. Run formatting, lint, typecheck, production build, and contract validation when available. Check the final diff and report the selected component, files changed, source verification, checks, and unresolved discrepancies. Do not commit unless asked.

## Contract authoring rules

- Keep the contract independent of React and design tools. JSON is the sole authored contract source; do not add a TypeScript contract, snapshot, generator, editor, or design-tool integration.
- Preserve the established fields: `schemaVersion`, `name`, `purpose`, `useInstead`, `variants`, `slots`, `propsCoverage`, `props`, `states`, `behaviour`, `layout`, `a11y`, `tokens`, `composition`, and `rules`.
- Prefer concise flat lists, simple state identifiers, simple slot names/descriptions, and selected props supported by the existing type. Use `propsCoverage: "selected"` when the list is not exhaustive; explain omitted complex props or forwarded native attributes in `rules` or `behaviour`.
- Keep content configurations distinct from interactive/visual states and variants. Do not claim behavior, defaults, constraints, or accessibility guarantees the source does not provide.
- List only component-tier token paths that exist and are consumed by the component. Verify them against SCSS and `tokens/components/`; do not repeat semantic token lineage.
- Avoid unnecessary metadata, IDs, nesting, abstractions, or schema changes. Do not alter component behavior or unrelated example content; limit example edits to contract-driven documentation metadata.
- Keep the change within the repository's six-file limit. If required work would exceed it, stop and explain why.

## Mandatory implementation verification

Do not treat a plausible contract as verified. Check every documented detail against source:

- Confirm API props and types, defaults, variants, required content, forwarded attributes, and composition.
- Trace conditional behavior, fallback precedence, disabled/required/error handling, and callbacks directly through implementation code.
- Confirm layout, visual states, reduced-motion behavior, and token usage against SCSS and token sources.
- Confirm the playground's controls and examples match the described variants and behavior; distinguish example-only logic from component behavior.
- Verify accessibility claims against rendered elements, labels, relationships, ARIA, native semantics, keyboard behavior, focus handling, and live regions.
- If source behavior conflicts with a claim or intended behavior is ambiguous, make the contract describe only what is verified and report the discrepancy. Do not silently change the component.

## Documentation and validation

- Import the authored JSON in the component's `*.examples.tsx` file, validate it with `validateComponentContract`, and use its `name`, `purpose`, and `a11y` for page metadata.
- In `src/App.tsx`, follow the existing completed-contract pattern: import and validate the JSON, stringify the authored data for display, and include the page in the contract-page, active-contract, and JSON-panel selection logic. Reuse the existing panel; do not add another panel abstraction or duplicate contract content.
- Verify each contract token path exists in the appropriate component token source and is consumed by the component. Run the validator against the actual JSON, plus `npm run format`, `npm run lint`, `npm run typecheck`, and `npm run build`. Report only checks that actually ran; distinguish build warnings from failures.
