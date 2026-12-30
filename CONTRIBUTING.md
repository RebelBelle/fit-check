# Contributing

Working rules for this repository live in `AGENTS.md`, and component specifications live in each component's `*.contract.json`. This file covers how tokens, props, and slots are named, how dark mode colors are calculated, and how changes are versioned.

## Token Naming

Token files follow the [DTCG 2025.10 format](https://www.designtokens.org/tr/2025.10/format/); a test rejects invalid names and value shapes. The one addition is a `keyword` type (`start`, `center`, `end`) for alignment, which DTCG can't express. Names describe a role, never a brand or a raw value.

- **Segments.** Each dot-separated segment is lowercase kebab-case. Dots only separate groups.
- **Order.** Broad to narrow: scope (a component or semantic role), then variant or part, then size, then property, then state. For example, `button.primary.background` and `control.sm.height`.
- **Properties.** A compound property is one segment named like its CSS property: `border-width`, `font-size`, `max-width`, `padding-inline`. Don't split it into `border.width`.
- **Colors.** Component color properties are `background`, `foreground`, and `border`. `surface` and `text` name semantic groups only.
- **Sizes.** `sm`, `md`, and `lg` are their own segment, never a prefix such as `sm-max-width`. A size comes last in a single-property scale (`radius.md`, `icon-size.md`) and before the property when it groups several (`control.md.height`).
- **States.** A state follows the property it changes: `border-hover`, `background-hover`. A state alone (`button.primary.hover`) is the hovered background.
- **Foundation.** Theme files hold seeds and bases (`color.brand.seed`, `space.unit`). Generated scales use numeric steps for colors (`0` to `950`) and size steps for dimensions.
- **Overrides.** A theme file may set any semantic or component token at the same path, such as `form.field.border-width`, with a value or a semantic reference. The build rejects a path that matches no token.

## Dark Color Mode

- **Dark colors.** `data-color-mode="dark"` switches to dark colors. Put it on a theme scope or anything inside it for one part, or on any ancestor, such as `<html>`, for the whole page. `data-color-mode="system"` follows the operating system setting. Also, a theme can set `toast.color-mode` or `callout.color-mode` to `dark`. The build calculates the colors, so never hand-pick them: the surface is the theme's darkest neutral, and each color sits as far above it as it sat below the light surface. Brand and status colors are never made darker, and fills with text on them stay as they are.
- **Dark elevation.** Shadows stay dark: black, at twice their light strength, never light (a light shadow reads as a glow). A higher surface is lighter: cards, dialogs, drawers, toasts, and menus sit one level above the dark surface, and a shadowed control on them one level more. Status colors are lightened just enough to read on the highest raised surface as well as they did in light, up to 4.5:1. After [Fluent](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/alias/darkColor.ts) (shadow strength) and [Atlassian](https://atlassian.design/foundations/elevation) (lighter raised surfaces).

## Props and Slots

These rules keep prop names consistent and decide whether an entry with a shared name is a prop or a slot.

- **`placement`.** Where a floating layer sits against its trigger, such as a tooltip: `auto`, `top`, `bottom`, `left`, `right`. Physical sides, because the screen edge is what matters.
- **`<part>Position`.** Where a part sits inside a component, such as `iconPosition` or `labelPosition`: `start` or `end`, so it follows the reading direction.
- **`orientation`.** Which way a component's contents run: `vertical` or `horizontal`. Flex keeps `direction` because it mirrors the CSS property.
- **`label`.** A `label` prop is a string used as an accessible name, such as a tab list's or an icon's name; it may also appear in supporting UI like a tooltip. A `label` slot is the visible label of a form field. Use the prop when no visible label is rendered, and the slot when one is.
- **Lists.** A list of plain data, such as menu items with a string label, an icon, and callbacks, is an array prop. A list whose entries hold mixed content, such as tabs whose labels and panels can contain other components, is a slot with child definitions, since prop types cannot describe mixed content. Either way the React API takes an `items` prop.

## Component Versioning

Fit-Check follows [Semantic Versioning](https://semver.org/). The design system ships as one package, so the package version moves with the most significant change in a release. A component's public API is everything its contract states, plus the `--product-*` variable names its styles and consumers rely on.

Before `1.0.0`, a breaking change bumps the minor version and everything else bumps the patch version.

### Major: Breaking Changes

Anything that can break existing code, JSON instances, or theme files:

- Removing or renaming a prop, variant value, size, slot, or state, or changing a prop's type.
- Changing a default value, such as a default size or heading level.
- Removing or renaming a token or its `--product-*` variable.
- Changing documented behavior or accessibility semantics that consumers depend on, such as a keyboard model, a role, or which element receives focus.
- Changing the contract format in a way that bumps `schemaVersion`.

Example: renaming Tooltip's `trigger` slot to `children` breaks JSON instances that used `trigger`.

### Minor: Additions

New capability that leaves existing usage working unchanged:

- Adding a component, an optional prop, a variant value, a size, a slot, or a state.
- Adding an element to a component, such as an icon or a description.
- Adding a token, or a theme with the same shape as the others.

Example: adding `sm`, `md`, and `lg` sizes to Tabs, with `md` as the default.

### Patch: Fixes and Rebinding

Changes that keep the API and correct how it looks or behaves:

- Rebinding a token to a different value or reference, such as a lighter disabled text color.
- Fixing a bug so a component does what its contract already states.
- Accessibility fixes that do not change the documented API.
- Documentation, examples, and generated guidance updates.

Example: pointing `disabled.text` at a lighter neutral step to make disabled text read as disabled.

### Checklist

1. Classify the change with the categories above. When a change fits more than one, the most significant category wins.
2. Update the contract first, then the component, tokens, and example, so they agree.
3. Run `npm run check`; it verifies contracts, tokens, generated guidance, and accessibility.
