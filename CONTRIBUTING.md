# Contributing

Working rules for this repository live in `AGENTS.md`, and component specifications live in each component's `*.contract.json`. This file covers how changes are versioned.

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
