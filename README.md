# Fit Check

**Your coding agent can build a page in minutes. Fit Check is how you make sure it still looks like your product.**

![Fit Check documentation site showing the Overview page with foundation and component cards](public/screenshots/overview.webp)

## Contents

- [Why I Built It](#why-i-built-it)
- [Tokens](#tokens)
- [Contracts](#contracts)
- [AI Readiness](#ai-readiness)
- [Governance](#governance)
- [Run It](#run-it)

## Why I Built It

Ask an agent for a page and you get one, fast. Ask for five and they drift: a slightly different button, a prop that doesn't exist, a hex color from nowhere. Each slip is small, and someone has to catch every one by hand.

The goal is a starter kit for building a site or app with coding agents. You start with accessible components and add your brand. Written rules tell the agent what exists, and automated checks catch what doesn't fit. Every page gets a fit check.

> **Today:** 25 components with contracts, rules, and checks, working inside this repository. It can't be installed yet.<br>
> **Next:** a kit you can start your own project from.

The idea is that neither a new teammate nor an agent has to guess:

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

- **Themes are seeds and bases.** A theme picks a few colors and base sizes. The build generates the color, spacing, size, type, and radius steps.
- **Themes are discovered, not registered.** Add a JSON file and it appears in the picker. Every theme has the same shape.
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
- **Measured, not assumed.** In a [small evaluation](evals/results.md), agents scored full marks with and without the generated guidance, and were no faster with it. Three small tasks prove little, and the write-up says so.

## Governance

A library becomes a system through the decisions around it.

- **Accessible by default.** Native elements first, visible focus, reduced motion, and WCAG 2.2 AA as the target. Automated axe checks cover component options, and rules that need a human are marked as manual.
- **Versioning.** [Contributing](CONTRIBUTING.md) defines what is breaking, minor, or a patch, down to token changes.
- **Ownership.** [One owner approves](PRODUCT.md#governance) changes to contracts, tokens, and the public API. Agents propose.
- **A public roadmap.** [PLAN.md](PLAN.md) separates what is built from what comes next: component lifecycle status, token deprecation, contrast checks, and Figma parity.

## Run It

Built with React 19, TypeScript, Vite, SCSS, Style Dictionary, Vitest, and axe-core. You need Node.js 22.22 or later.

```bash
npm install
npm run dev
```

Run `npm run check` for formatting, linting, tests, the build, and a check that generated tokens are current.

<sub>All rights reserved. The code is published for viewing only. See [LICENSE](LICENSE).</sub>
