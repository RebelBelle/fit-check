# Decisions

## 2026-10-27

- App shell tokens use `--app-*` to distinguish system UI from themeable `--product-*` values.

## 2026-10-26

- Documentation accent shades are generated deterministically from one OKLCH seed in Sass; semantic shell colors reference scale steps, and chroma tapers toward neutral at both ends with sRGB gamut mapping.

## 2026-10-24

- Dialog uses the native `<dialog>` element rather than a third-party primitive, consistent with the preference for native controls.

## 2026-10-22

- Themes are discovered by filename: the stem is the theme ID, and theme names are never hard-coded.

## 2026-10-20

- Docs navigation groups components by purpose, with related form fields under a subgroup within Components rather than purely alphabetically; group membership is explicit example metadata.
- Checkbox and Radio groups are separate fieldset-based components that compose options as children and own selection state and shared form messaging.
- Radio options require a Radio Group so native shared-name keyboard behavior stays consistent.
- Required state for radio options belongs to the group.
- CheckboxGroup required means at least one option is checked and uses native validation by toggling the required attribute on its checkboxes while none are selected.
- Components that require a group context fail loudly in every environment when used outside that group.
- Native checkbox and radio inputs are preferred over third-party control primitives.

## 2026-10-19

- Vite bundles imported docs and component SCSS into stable `styles.css`; generated theme CSS stays in the module graph and is included in the production stylesheets.
- `npm run build` rebuilds and validates generated theme CSS before TypeScript and Vite; `npm run check` runs formatting check, lint, tests, and build in sequence.
- Prefer reusable semantic scales where practical; components should select scale steps instead of defining one-off values, with theme-specific values supplied at the foundation tier.
- Expand the component scope to include Dropdown, Tooltip, Icon-Only Button, and Avatar.

## 2026-10-18

- Shared `control` tokens drive sizing, borders, focus, and disabled state for form controls. Button and form tokens reference them. Components own only what is unique to them.

## 2026-10-17

- Repo is private for now.
- Scope: Button, Input, Card, and Dialog. Layout primitives and AppShell components are deferred until a component needs them.
- Brands live in theme files only. Success test: swap themes with zero component edits.
- Tokens: DTCG JSON in three tiers (foundation, semantic, component), built with Style Dictionary into `tokens/build` and compiled to CSS variables. Themes change foundation values only.
- Themes: `theme-1` and `theme-2` are generic and share the same semantic names. Theme values live in `tokens/themes`; theme runtime code lives in `src/theming`. Swap test passed with zero component edits and nothing needed fixing.
- Docs: custom lightweight page with glob-registered `*.examples.tsx`, not Storybook. Sidebar, page text, and the shared playground template are generated from the example modules, so a new component needs only its example file.
- Docs UI owns `--app-*` tokens; product themes provide `--product-*` tokens only inside `ProductThemeScope`. Switching themes never restyles the docs shell.
- Styles are SCSS; generated token CSS is the exception.
- Design-tool agnostic: nothing depends on a specific design source.
- Design-tool audit is optional and post-core; generic themes stand in for now.
- Single running DECISIONS log. No separate `adr/` folder.
- Tooling: Prettier with eslint-config-prettier; Stylelint applies `strict-value` to selected properties in component styles.
- No extra Button class namespace or keyed example registry; examples remain glob-registered.
- Accepted risk: GHSA-vfj7-8cjw-p6xm (braces) via stylelint. Dev-only, no untrusted input, no patched version. Recheck around 2026-10-31.
