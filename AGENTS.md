# Agent Rules

## Working Agreement
- Do only what the task names. If something else seems necessary, stop and ask.
- Before adding a file, folder, dependency, prop, variant, or utility class, state why it is needed now. If the task didn't name it, don't add it.
- Keep diffs small. If a task needs more than ~6 files, stop and explain.
- Don't refactor, rename, or reformat code outside the task.

## Structure (fixed)
- `tokens/` holds design tokens. `tokens/themes/` holds one file per theme and contains values only.
- `src/components/` holds design-system components, one folder per component.
- `src/theming/` holds theme runtime code only (scope wrapper, theme types).
- `src/docs/` holds docs examples (`*.examples.tsx`) and their styles.
- `App.scss` holds docs-shell styles under the `--tool-*` namespace.
- Do not create new top-level or `src/` folders.

## Tokens
- Components read semantic or component tokens only. No raw colors, sizes, radii, shadows, or durations in component styles.
- All themes define exactly the same token names. Themes change values, never shape.
- Brand differences live in theme files only. A component never mentions a brand.
- Docs tokens (`--tool-*`) and product tokens never share names.

## Styles
- SCSS only. No `.css` files.
- Class names are prefixed per component to avoid global collisions.
- Honor `prefers-reduced-motion`. Use `:focus-visible` for focus styles.

## Components
- Native elements first (`button`, `input`). Accessible by default: visible focus, native disabled state, labels on icon-only controls.
- Variants and sizes are only the ones listed in the task. Sizes use `sm`/`md`/`lg`.

## Docs
- One `*.examples.tsx` per component, registered by glob and keyed by component name.
- Do not build a shared playground template until a second component example exists.

## Non-goals (do not build unless asked)
- Layout primitives (Stack, Grid, Container, Text), utility classes, icon systems, polymorphic `as`/`asChild`, animation libraries, loading states, Storybook, contract generation, enforcement scripts.

## Decisions
- Log any structural or architectural decision as 1-2 lines in `DECISIONS.md`. Keep entries general, with no specific brand names.