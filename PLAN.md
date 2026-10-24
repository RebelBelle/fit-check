# Fit-Check Plan

**Tag legend:** `[KL]` = Kristina's idea, judgment call, or deliberate change from the original plan. Keep these tags for future retrospectives and presentations. Untagged items are inherited from the original brief or represent implementation work.

## Principles

- Build an AI-friendly, token-driven React design system with explicit contracts, accessible behavior, enforceable rules, and generated documentation.
- Keep the system design-tool agnostic. Brand differences belong in theme files; switching themes must not require component edits.
- Use SCSS, a lightweight custom Vite documentation page, and `*.examples.tsx` files. No Storybook.
- Keep implementation incremental. Challenge unnecessary complexity and explain significant trade-offs before expanding scope.
- Maintain `DECISIONS.md` as the running decision log, with small commits and plain commit messages.

## 1. Setup and Foundation — DONE

- [x] Private repository, README, Vite + React + TypeScript.
- [x] Development tooling, folder structure, and CI for lint, typecheck, and build.
- [x] `[KL]` Reused tooling and conventions from existing projects, including Prettier, additional ESLint rules, and strict-value enforcement.
- [x] `[KL]` Replaced the separate ADR folder with a single running `DECISIONS.md`.
- [x] Theme files, three-tier token architecture, token build pipeline, and successful theme-swap test.
- [x] `[KL]` Dynamic theme discovery: themes are discovered by filename from `tokens/themes/*.json` (build) and `tokens/build/*.css` (runtime). The picker, scope, and types contain no hard-coded theme names. Adding or removing a theme is one file plus a token build.
- [x] Custom documentation shell, theme switcher, and glob-registered examples.
- [x] `[KL]` Adopted SCSS rather than CSS.
- [x] `[KL]` Git hooks: pre-commit auto-fixes staged files with lint-staged, pre-push runs the full check; CI stays the enforcement layer and now runs the format check.

## 2. Component Library — IN PROGRESS

- [x] Avatar - initials and image variants; tokenized sm/md/lg sizes.
- [x] Button — primary, secondary, outline, and ghost variants; tokenized sm/md/lg sizes.
- [x] Icon-Only Button — quiet icon button with an accessible label and tooltip.
- [x] Card — vertical and horizontal layouts, image or Avatar media, title actions, and footer actions.
- [x] Checkbox — composed Checkbox Group example with native checkbox children, tokenized sm/md/lg sizes, state, required, and orientation controls.
- [x] Checkbox Group — fieldset-based multi-select with shared messages and native required validation until at least one checkbox is selected.
- [x] Dropdown — button, icon, and avatar triggers; optional item icons, and submenu support.
- [x] Input — form group with required label, hint/error messaging, accessibility wiring, required-state control, and live email validation in the Playground.
- [x] Radio — composed Radio Group example with native radio children, shared selection, keyboard behavior, and size, state, required, and orientation controls.
- [x] Radio Group — fieldset-based single-select with native arrow-key navigation, group-level required state, and shared messages.
- [x] Select - reusing shared control tokens and the Input wrapper.
- [x] Switch — rounded native toggle with right/left label placement and tokenized sm/md/lg sizes.
- [x] Tabs — accessible tab navigation with selectable content panels and keyboard interaction.
- [x] Textarea - reusing shared control tokens and the Input wrapper.
- [x] Tooltip - placement options.
- [ ] Dialog — use Radix, with a TypeScript contract and accessibility requirements. **First component to cut if scope grows.**

Build components incrementally, reusing shared tokens and established patterns rather than introducing unnecessary abstractions.

## 3. Concrete Core-Slice Order

1. **Complete documentation templates** — finish reusable left navigation and playground; perform the lean-down pass.
2. **Build remaining components in order:**
   - [ ] Dialog (Radix; first to cut)
3. **Define and implement contracts** — establish the typed contract format, create contracts for shipped components, and generate the committed JSON snapshot.
4. **Complete documentation** — finish component examples and assemble the reference page, adding layout primitives only when needed.
5. **Add requirements and enforcement** — document accessibility and behavior rules, implement automated checks, and verify CI catches stale generated artifacts.
6. **Generate agent guidance** — generate `SKILL.md` and `AGENTS.md` from contracts and direct agents to the authored requirements.
7. **Run validation** — complete token-change and hardcoded-hex smoke tests, verify theme isolation, and run the with/without-skill evaluation.
8. **Finish contributor documentation** — document versioning rules in `CONTRIBUTING.md` and ensure key architectural decisions are recorded in `DECISIONS.md`.

## 4. Documentation and Reference Page

- [ ] `[KL]` Complete reusable documentation templates, including left navigation and a playground; finish the lean-down pass.
- [ ] Finish examples for the component set, covering declared variants and meaningful states.
- [ ] Assemble a useful reference page with a page header, component grid, form, and confirm dialog if Dialog ships.
- [ ] Add Stack, Grid, Container, Text, and AppShell only where a component or reference-page requirement justifies them. Reuse existing shell work rather than rebuilding it.
- [ ] Keep documentation independent of its design source.

## 5. Contracts and Generated Artifacts

- [ ] Define the typed, data-only `*.contract.ts` format and document it in `DECISIONS.md`.
- [ ] Create contracts for shipped components, covering purpose, alternatives, variants, slots, states, behavior, layout, accessibility, token allow-lists, composition, and rules as applicable.
- [ ] Generate and commit a JSON snapshot of the contracts.
- [ ] Generate `SKILL.md` and `AGENTS.md` from the contracts, directing agents to the generated contracts and authored requirements.
- [ ] Ensure generated artifacts are reproducible and CI detects stale or uncommitted generated files.

## 6. Enforcement and Authored Documentation

- [ ] Enforce no raw values and no foundation-token usage inside components.
- [ ] Enforce approved Button/Input abstractions rather than raw `<button>` / `<input>` elements.
- [ ] Require accessible labels for icon-only buttons and required labels for Input.
- [ ] Require examples for declared states and consistent sm/md/lg sizing where applicable.
- [ ] Write `requirements/` rules using MUST/SHOULD/COULD statements, including general behavior and accessibility requirements for shipped components.
- [ ] Add Dialog accessibility requirements only if Dialog ships.
- [ ] Document breaking, minor, and patch changes in `CONTRIBUTING.md`: prop removal/change is breaking; adding an element or variant is minor; rebinding a token is a patch.
- [ ] Record token-tier, theme-isolation, and contract-format decisions in `DECISIONS.md`.
- [ ] `[KL]` Theme completeness check: fail the token build when a theme JSON is missing a required token, since discovery now accepts any file in `tokens/themes/`.

## 7. Validation

- [ ] Smoke test: change a token and verify its effect.
- [ ] Smoke test: introduce a hardcoded hex value and verify enforcement.
- [ ] Smoke test: point an AI coding agent at the repository and evaluate its ability to follow the system.
- [ ] Run a with/without-skill comparison on two tasks and record results in `evals/results.md`.
- [ ] Verify theme switching works without component edits.
- [ ] Verify representative components are implemented and documented consistently with their contracts and requirements.

## Nice-to-Have — After the Core Slice

1. Audit Button, Input, Card, Dropdown, Tooltip, Icon-Only Button, and Avatar against the 11-item Figma checklist and detached-frame scan; include Dialog if shipped. Record findings in `figma/AUDIT.md`.
2. Run the one-hour Specs CLI spike only if the audit is complete and a Figma file exists. Check feature availability and cost first; retain Fit-Check's own contract format.

## Deferred

- `[KL]` Component scaffold script — build components by hand first, then automate.
- `[KL]` Reusable base GitHub template repository with guidance files.
- `[KL]` Segmented-control width refinements.
- `[KL]` Token naming convention audit.
- Token-root `$description` collision warnings.

## Dropped as Overkill

- `[KL]` Button class prefix.
- `[KL]` Keyed example registry; revisit only if needed.
- `[KL]` Input tooltip prop and separate description/helperText, consolidated into hint.

## Roadmap Ideas — Not Current Scope

- Round-trip Figma-to-code transforms.
- Bi-directional sync across surfaces.
- Token usage analysis reports.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing, and accepting changes.

## Cut Line

1. Drop Dialog first. Remove its reference-page example and accessibility requirement; exclude it from the initial audit.
2. Reduce the agent evaluation from two tasks to one.
3. Trim the reference page.

**Protect the core purpose:** contracts, generated artifacts, basic enforcement, theme-isolation validation, and a minimum agent-usage evaluation must remain in scope.
