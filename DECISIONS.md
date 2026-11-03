# Decisions

## 2026-11-03 — Component folder structure

- Component implementations, styles, examples, contracts and related tests are colocated in lowercase component folders with a public `index.ts`; shared documentation and instance infrastructure remain shared.

## 2026-11-02 — JSON component instances

- Component instances use stable registry keys, JSON-safe props, and named slots; the first renderer slice supports Button text content and selected scalar props.

## 2026-11-01 — Contract coverage boundaries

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

- Shared `control` tokens own common form-control sizing, borders, focus, and disabled styling. Button and form tokens reference them; components own only unique properties.

## 2026-10-17 — Design-system architecture

- Brands belong in theme files only. Theme switching must require zero component edits.
- Tokens use three DTCG JSON tiers (foundation, semantic, component), built with Style Dictionary into CSS variables. Themes change foundation values only.
- Themes share semantic token names; theme-specific values belong in foundation tokens.
- Documentation uses a lightweight custom Vite page with glob-registered examples, not Storybook.
- Documentation UI owns `--app-*` tokens; product themes provide `--product-*` tokens within `ProductThemeScope`.
- Styles use SCSS; generated token CSS is the exception.
- The architecture remains independent of any particular design tool.
- Maintain one running decisions log rather than separate ADR files.
