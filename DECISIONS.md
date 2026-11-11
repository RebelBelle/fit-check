# Decisions

## 2026-11-10 — Contracts over requirements

- Contracts are the rule; requirements are the floor every contract must meet. A contract may add to or narrow a requirement but never weaken a MUST. Conflicts fail CI, and a person fixes the contract or amends the requirement.

## 2026-11-08 — Themes as seeds and bases

- Theme files hold color seeds and a few base sizes; the token build generates every color, spacing, size, type, and radius step from them.

## 2026-11-07 — Single source of scope

- `PLAN.md` owns project scope; `AGENTS.md` owns working rules and defers to the plan for what to build.

## 2026-11-05 — Layout primitives

- Grid handles responsive tracks; Flex handles one-axis alignment. Both are available to normalized JSON instance trees through their contracts.

## 2026-11-02 — JSON component instances and coverage boundaries

- Component instances use stable registry keys and a JSON-safe normalized tree, independent of renderer adapters.
- Components used only through a parent component are documented by the parent contract; avoid duplicating contracts for them.

## 2026-10-27 — Token namespaces

- App-shell tokens use `--app-*` to distinguish documentation UI from themeable `--product-*` values.

## 2026-10-26 — Documentation accent generation

- Documentation accent shades are generated deterministically from one OKLCH seed in Sass. Semantic shell colors reference scale steps, with chroma tapering toward neutral and sRGB gamut mapping.

## 2026-10-24 — Native Dialog

- Dialog uses the native `<dialog>` element rather than a third-party primitive, consistent with the preference for native controls.

## 2026-10-22 — Dynamic theme discovery

- Themes are discovered by filename; the filename stem is the theme ID. Theme names are never hard-coded.

## 2026-10-20 — Native form controls and group architecture

- Checkbox and Radio groups are separate fieldset-based components that own selection state and shared form messaging.
- Radio options require a Radio Group; required state belongs to the group.
- CheckboxGroup required means at least one option is selected and uses native checkbox validation.
- Components requiring group context fail loudly when used outside that context.
- Native checkbox and radio inputs are preferred over third-party control primitives.

## 2026-10-18 — Shared control tokens

- Shared `control` tokens own common form-control sizing, borders, focus, and disabled styling. Components read them directly; component tokens exist only for properties a component decides for itself.

## 2026-10-17 — Design-system architecture

- Brands belong in theme files only. Theme switching must require zero component edits.
- Tokens use three DTCG JSON tiers (foundation, semantic, component), built with Style Dictionary into CSS variables. Themes change foundation values only.
- Themes share semantic token names; theme-specific values belong in foundation tokens.
- Documentation uses a lightweight custom Vite page with glob-registered examples, not Storybook.
- Documentation UI owns `--app-*` tokens; product themes provide `--product-*` tokens within `ProductThemeScope`.
- Styles use SCSS; generated token CSS is the exception.
- The architecture remains independent of any particular design tool.
- Maintain one running decisions log rather than separate ADR files.
