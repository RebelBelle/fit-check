# Fit Check

**A design system built for people and coding agents alike.**

![Fit Check documentation site showing the Overview page with component previews and links to Foundations and Components](public/screenshots/overview.webp)

## Contents

- [The Idea](#the-idea)
- [Tokens](#tokens)
- [Contracts](#contracts)
- [AI Readiness](#ai-readiness)
- [Governance](#governance)
- [Run It](#run-it)

## The Idea

Design systems were written for people. People read the docs, ask a teammate, and notice when something looks off. Coding agents fill the gaps with a guess: a slightly different button, a prop that doesn't exist, a hard-coded hex color where a token belongs, a one-off card that almost matches the real one.

Fit Check writes down what teams usually keep in their heads. Every component has a contract for what it can do, rules for what it must do, and checks that catch what doesn't fit. People and agents work from the same source.

| Question                            | Answer                                            |
| ----------------------------------- | ------------------------------------------------- |
| What can this component do?         | Its JSON contract: props, variants, states, slots |
| Which component do I use?           | [A selection table](requirements/selection.md)    |
| What must it always do?             | Numbered MUST and SHOULD requirements             |
| What stops the rules from drifting? | CI: tests, linting, and stale-output checks       |

## Tokens

Tokens are authored as [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/format/) JSON and built with Style Dictionary into CSS variables, in three tiers. Each tier reads only the one below it.

```
foundation   theme-1: brand seed color ─► generated color scale
semantic     action.primary.background
component    button.primary.background ─► --product-button-primary-background
```

- **Themes are seeds and bases.** A theme picks a few colors, base sizes, and three corner radii. The build generates the color, spacing, size, and type steps. It also sets the control border width and the status colors. The primary color (or gradient) and status colors are used exactly as set; the build warns when one is below its WCAG contrast with white, and the Colors page says so on that color.
- **Themes cascade and can override anything.** Set `control.radius` and every control follows; set `control.input-button.radius` and only buttons and fields do; set `button.radius` and only buttons change; set `button.lg.radius` and only large buttons do. Any semantic or component token can be set in a theme file at the same path.
- **Themes are discovered, not registered.** Add a JSON file and it appears in the picker. Every theme defines the same foundation values.
- **No raw values in components.** Stylelint rejects hex colors, pixel sizes, and hand-written easing curves.

![The Button page: changing variant, size, icon, and state updates the preview, then the code and requirements panels open](public/screenshots/demo.webp)

## Contracts

Every component has a platform-agnostic [JSON contract](src/components/button/Button.contract.json). It is the source of truth, and the rest follows from it:

![A JSON contract drives the component stub, conformance test, UI as data, documentation site, and agent guidance. Written requirements also feed the docs and guidance, and CI checks the results](public/screenshots/contract-flow.webp)

- **Docs.** Playground controls and accessibility notes come from the contract.
- **Scaffolding.** `npm run scaffold` turns a new contract into a component stub. CI fails until it is finished.
- **UI as data.** A validated JSON tree can render a form or dialog, with no AI involved.
- **Conformance.** A test compares each contract with the component's real props.

## AI Readiness

- **Generated agent guidance.** [`SKILL.md`](src/components/SKILL.md) and [`AGENTS.md`](src/components/AGENTS.md) are built from the contracts and requirements, so they cannot go stale unnoticed.
- **Explicit limits.** Contracts say what exists, and [working rules](AGENTS.md) tell agents to stop and ask rather than invent.

## Governance

A library becomes a system through the decisions around it.

- **Accessible by default.** Native elements first, visible focus, reduced motion, and WCAG 2.2 AA as the target. Automated axe checks cover component options, and rules that need a human are marked as manual.
- **Versioning.** [Contributing](CONTRIBUTING.md) defines what is breaking, minor, or a patch, down to token changes.
- **Ownership.** [One owner approves](PRODUCT.md#governance) changes to contracts, tokens, and the public API. Agents propose.

## Run It

Built with React 19, TypeScript, Vite, SCSS, Style Dictionary, Vitest, and axe-core. You need Node.js 22.22 or later.

```bash
npm install
npm run dev
```

Run `npm run check` for formatting, linting, tests, the build, and a check that generated tokens are current.

<sub>All rights reserved. The code is published for viewing only. See [LICENSE](LICENSE).</sub>
