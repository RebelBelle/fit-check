# Fit-Check Roadmap

## 1. Foundation — COMPLETED

- Vite, React, TypeScript, repository structure and development tooling.
- ESLint, Prettier, token-only style linting and Git hooks.
- CI for formatting, linting, typechecking and builds.
- Three-tier token architecture and token build pipeline.
- Dynamic theme discovery and theme switching.
- Assemble the component reference page: custom documentation shell, navigation, playground and example registration.
- Navigation search: filters Foundations and Components by page or group name as you type, stays pinned to the top of the sidebar, and opens with `/`.
- Navigation groups: Components holds collapsible groups (Layout, Actions, Forms, Feedback and Status, Navigation, Data Display) listed once in `src/docs/types.ts`, in the Mantine model. All start collapsed, an opened group is remembered, the current page opens its group, and search opens every matching group. Only Components shows a page count. Sections can later become top tabs without regrouping.
- SCSS styling architecture.

## 2. Component Library

All initial components are implemented (completed); `src/components/SKILL.md` lists them.

Continue refining components as needed, following established token, accessibility and implementation patterns.

Next components, from the gaps in the Open Questions of `requirements/selection.md` and a review of other design systems, in this order:

1. Combobox has shipped a first version. Still missing: picking several options (with Chip), a loading state, a clear button, and option groups or icons.
2. Banner: page-wide status messages. Toast, which wraps Callout for floating messages, has shipped.
3. Skeleton or Progress: loading states beyond Spinner.
4. Table: compare rows of data.
5. Accordion: show and hide secondary content.
6. Chip: removable labels, used beside Combobox. Choice chips are a look of Checkbox Group and Radio Group.

Toast has shipped a first version and is not finished. Still missing:

- A `toast()` function, so any code can send one without holding the list.
- Other placements.
- Showing above an open modal Dialog.
- A keyboard shortcut to reach the toasts.
- A neutral variant, with no status.
- Auto-dismiss time: a playground control to try it, and a decision on the default. Today it is the `duration` prop, 5 seconds.

Lower priority, not yet ordered:

- Empty State: say that there is nothing to show yet, and what to do next.
- Stat Tile: show one figure and what it measures, so it can be read at a glance.
- Top Bar: app-wide identity, navigation and account actions on every page.
- Popover: non-modal surface for interactive content.
- Pagination: split long data sets into pages; goes with Table.
- Side Navigation: a navigation menu for an app's side panel.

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
10. Overview page: an intro beside drifting component previews with a pause button, with Foundations and Components links beneath the intro.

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
- A contract claim with no test yet is allowed when tagged Unverified.
- Amend A11Y-14 to cover images inside a named `role="img"` ancestor.

## 11. Component Scaffold Automation - COMPLETED

Deterministic and agent-agnostic, in two steps:

1. Contract-driven registration: a script, run by `npm run generate`, derives instance contracts, instance types, and the React renderer map from contract files, so a new contract is registered without hand-editing `instance-contracts.ts`, `instances.core.ts`, or `instances.tsx`; CI fails when the output is stale.

2. Scaffold from a contract: one command fills the contract's folder with a component stub (the contract's props, variants, and slots), styles, an example using the contract's variants, and `index.ts`, then runs registration, token build, and guidance generation. It never overwrites a file and adds no component token file; CI fails until the stub's states and controls are finished.

## 12. Guardrails Against AI Guesswork

Goal: wherever the system is silent, outdated, or contradicts itself, an agent finds an explicit answer or an explicit "stop and ask" instead of filling the gap itself. Every rule here is machine-readable, validated in CI, and carried into the generated `SKILL.md` and `AGENTS.md`.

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
   - Open: does a contract with open questions have to be `experimental`? Where do product-wide open questions live?

3. Source authority and consistency
   - Problem: precedence between contracts and requirements is set, but not for the other sources an agent reads (tokens, implementation, docs pages, generated guidance, `PRODUCT.md`, `DESIGN.md`, and later design-tool files), and the same idea can go by different names in each.
   - Rules: one authority order covers every source, with which sources are authored and which are generated. Generated files are never authoritative over their inputs. A terminology map lists each canonical term and the names it goes by elsewhere (code, docs, UI text, design tools), such as "component" in the UI for "contract". When two sources disagree, the check reports the conflict and which source wins; it never resolves it silently, and an agent reports it rather than choosing.
   - Limits: design-tool sources are listed as future, non-authoritative inputs only; comparing against them stays in Later. Reuses existing stale-output and contract-conflict checks where possible.
   - Done: the authority order and terminology map are written once and included in generated guidance; each source records its version or generation state; CI fails on a known conflict (for example, a term used against its mapping, a docs or guidance statement that contradicts its contract, or a stale generated file) and names both sources.
   - Open: which conflicts can be detected deterministically and which need a review step? Does the terminology map cover UI text, or only system terms?

4. Foundation change boundaries
   - Problem: step 2 bounds component work, but token and theme work (color, typography, spacing, radius, motion, layout) has no stated limits, so an agent asked to improve a foundation can rename roles, drop states, or reshape themes.
   - Rules: each foundation area states what may change (values, scale steps), what stays fixed (semantic role names, state set, theme shape, tier references), and its review criteria. Color: roles stay distinct, every state is covered, contrast passes, and each theme behaves correctly. Typography: hierarchy holds and body text stays readable across sizes.
   - Limits: authored as rules that flow into generated guidance; no new top-level files or folders.
   - Done: generated guidance lists the fixed and changeable parts and the review criteria for each area; CI fails when a foundation change renames or removes a semantic role.
   - Open: which review criteria become Checked-by tests, and which stay a human review list?

5. Theme contrast check
   - Problem: the token build checks contrast only for the action color against white; every other contrast check needs the browser audit, so a new or changed theme can fail contrast and still pass CI.
   - Rules: every semantic foreground and border color meets WCAG 2.2 AA against the backgrounds it is used on, in every theme, computed from the built tokens without a browser. Themes are discovered by filename, never named.
   - Done: CI fails on a pair below threshold and names the theme, the pair, and the ratio.
   - Open: where are foreground/background pairings declared: in the semantic tokens, or in a separate pairing list?

6. Token deprecation and migration maps
   - Problem: step 1 covers whole components only. `PRODUCT.md` says tokens are deprecated before removal, but tokens have no deprecation mechanism, and renamed tokens, props, and variants have no machine-readable mapping a script or agent can apply.
   - Rules: a deprecated token uses DTCG `$deprecated`, names its replacement, and keeps working until a breaking release. Contract migration guidance from step 1 becomes a machine-readable old-to-new mapping for props and variants, not prose only.
   - Done: the build warns when a deprecated token is used; one command rewrites deprecated token, prop, and variant names to their replacements; generated guidance tells agents never to use a deprecated name in new work.
   - Open: does the migration command rewrite code, or only report what to change?

7. Role-named radius and elevation
   - Problem: semantic `radius.sm/md/lg` and `elevation.md/lg` are scale names, so an agent cannot tell a control's radius from an overlay's and picks by appearance. `radius.sm/md/lg` also only rename `border-radius.*`, against the token rules.
   - Rules: semantic radius and elevation tokens name roles (for example control, container, nested surface, overlay; raised, floating, overlay). A nested surface's radius relates to its container's. Size scales live only in the foundation tier.
   - Limits: renaming `--product-*` variables is breaking, so it goes through step 6's migration map and the `CONTRIBUTING.md` versioning rules.
   - Done: no semantic radius or elevation token is a scale name, and components read role tokens only.
   - Open: is nested radius computed (outer radius minus padding) or authored?

8. Token purpose metadata
   - Problem: no token file has a `$description`; names say what a role is but not when to use it, when not to, or what it is easily confused with.
   - Rules: every semantic token carries a `$description` covering purpose, when to use it, and what to avoid. Component tokens need one only when the name does not make the purpose clear.
   - Done: CI fails on a semantic token without a description; descriptions appear in generated guidance and on the Foundations pages.
   - Open: should component tokens require descriptions too?

9. Token dependency trace
   - Problem: when a foundation value changes, nothing shows which semantic tokens, component tokens, and components depend on it, which is the review list step 4 needs.
   - Done: one command lists every token and component that references a given token, directly or through aliases, and step 4's review uses it.
   - Open: does it run in CI on token changes, or only on demand?

## 13. Governance

Policy lives in `PRODUCT.md`; this section holds only the remaining work.

1. Releases: add `CHANGELOG.md` with Added, Changed, Deprecated, Removed, and Fixed sections. Tag `0.1.0` for the current state. Add a release step to the `CONTRIBUTING.md` checklist: classify, bump `package.json`, update the changelog, tag. Decide the cadence: per change or batched.
2. Affected surfaces: generated files update themselves, but authored ones (`DESIGN.md`, `CONTRIBUTING.md`, Foundations docs, future `figma/`) can fall behind an accepted change. Done: each changelog entry names the authored files it affects, and the release step confirms each one changed or is marked no change needed.

## 14. Figma Parity (minimal)

One-way sync from code. Generate component sets, variants, properties, and variable bindings from contracts.

- **Skills:** `figma-tokens` (tokens to Variables), `figma-parity` (audit and fix drift), `new-figma-component` (new component pages).
- **Variables:** foundation and semantic tokens only, in 3 collections: Primitives (hidden), Theme (one mode per theme), and Mode (light/dark). Component tokens stay in code.
- **Styles:** composite tokens (typography, shadow) become Styles built from Variables.
- **Properties:** names and options match contract props exactly. A rename is reviewed like an API change. Behavior-only props are listed in the component description.
- **Export:** publish one DTCG file per theme and mode.
- **Drift check:** `figma-parity` reports and fixes drift in components, props, anatomy, and bindings.

Non-goal: syncing from Figma to code.

## 15. Rule Results on Component Pages

- Problem: a component page lists the rules it cites but not whether the current theme breaks one, so a designer or developer needs the code or a terminal to find out.
- Limits: most rules need a person to check them, so there is no overall score. Only rules an automated check can measure report a result.
- Rules: a result appears with the rule it belongs to, in plain words, and follows the selected theme. A rule with no result is not shown as met. Brand colors are reported, never changed.
- Done: every problem an automated check finds in a theme shows on each component it affects, and CI fails when a component has a problem under a rule it does not cite.
- Built: text, icon, and dot contrast against white for the colors a component sets itself (`contrast.json`, rules `A11Y-04` and `A11Y-05`).
- Open: components that reuse another's colors, such as Button Icon and Dropdown, report nothing. Which checks come next?

## Later

- An easier way to bring components into an app than copying files by hand.
- Let the second accent color also paint selected states, such as a chosen Chip, so they stand out. A theme can already do this one component at a time.
- Show `requirements/selection.md` in the docs site, so people get the guidance agents already have: a "When to Use" section on each component page first, then a searchable "Which Component?" page. Both read from the existing files, with no second copy.
- Visual Contract Editor (shelved 2026-12-18): a dev-only New Component page that edits a contract and scaffolds it. Revisit only with a way to finish the look, such as an agent handoff or visual styling controls.
- A Create permission that limits who can add components.
- A `link` Button variant (an action styled like a link, as in shadcn/ui, Park UI, and Bootstrap `btn-link`), only once a real case needs one, such as an inline action in running text.
- Small token-backed utility class set (spacing, text, visually hidden) with rules that utilities never replace components.
- Advanced contract-to-code conformance reporting: drift in props, variants, states, and token usage beyond the current deterministic checks.
- Reverse contract comparison: read implemented components back into contracts and produce reviewable diffs.
- Cross-platform factories for iOS and Android.
- ADR-style contributor skills for creating, implementing, and accepting changes.
- Contribution intake: GitHub issue templates for new component, enhancement, and bug. A proposal states purpose, checks existing contracts' `useInstead`, lists variants and states, and cites requirements.
- Let a theme override the calculated dark colors, for a brand whose dark mode is already established. Not a priority.
- Theme gaps to weigh, not a to-do list. A difference can be a flaw in the app being themed, not a gap in Fit-Check:
  - Gradients beyond the primary button, Dialog header and footer, Avatar, gradient cards and gradient heading words, and a Toast icon block.
  - Components: rating buttons.
- Let a theme justify footer buttons in small confirm or error dialogs only. `dialog.footer.button-grow` covers every dialog, including large ones with a lot of content, and a dialog can't opt out.
