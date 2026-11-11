# Behavior Requirements

These requirements describe how shipped components behave, independent of theme. The keywords MUST, SHOULD, and COULD follow RFC 2119. Token, styling, and documentation rules live in the root `AGENTS.md`; these rules do not repeat them.

## MUST

**BEH-01 Busy actions.** A control in a loading or busy state MUST block every activation: pointer, Enter, Space, and form submission. It MUST stay focusable, keep its label as its accessible name, and expose `aria-busy`.
Source: audit finding on Button and Button Icon. Checked by: _Manual_ keyboard test.

**BEH-02 Disabled state.** Disabled controls MUST use the native `disabled` attribute and the shared disabled tokens. The label or legend of a disabled field MUST use the disabled text color along with the control.
Source: audit; contract behavior lines. Checked by: _Manual_.

**BEH-03 Controlled or uncontrolled.** Components with paired props (`value` and `defaultValue`, `checked` and `defaultChecked`, `open` and `onOpenChange`) MUST stay either controlled or uncontrolled for their lifetime and MUST NOT switch between the two.
Source: React controlled-input rules; playground bug found during migration. Checked by: _Manual_ playground sweep for React's controlled and uncontrolled warnings in the console.

**BEH-04 Overlays.** Menus, tooltips, and dialogs MUST close on Escape. Menus and dialogs MUST return focus to their trigger when they close, and MUST keep their content within the viewport.
Source: audit keyboard tests. Checked by: _Manual_.

**BEH-05 Nested Escape.** When overlays nest, Escape MUST close only the innermost one.
Source: Dropdown submenu and Tooltip in Dialog behavior. Checked by: _Manual_.

**BEH-06 Theme independence.** Component behavior MUST be identical in every theme. Only token values change between themes.
Source: product principle. Checked by: token tests (every used `--product-*` variable is defined by every theme, themes share one shape, tiers reference only the tier below); component rules test (component styles read only `--product-*` or their own variables).

**BEH-07 Contract fidelity.** A component MUST do what its contract states, and its contract MUST list every token its styles read.
Source: contracts are the source of truth. Checked by: contract validation, contract token list test, playground state coverage test, required examples test.

## SHOULD

**BEH-08 Size scale.** Controls with sizes SHOULD offer `sm`, `md`, and `lg` from the shared control height scale, so components of the same size line up.
Source: Tabs size audit. Checked by: _Manual_.

**BEH-09 Interaction feedback.** Interactive controls SHOULD show hover, active, and focus states, using the shared motion and press-offset tokens.
Source: docs identity and existing components. Checked by: playground state coverage test.

**BEH-10 Preview fidelity.** Every contract state SHOULD be reachable in the component's playground, through a control or by interacting with the preview.
Source: plan step 3. Checked by: playground state coverage test.

## COULD

**BEH-11 Touch input.** Components COULD verify hover-only behavior has a touch equivalent; Tooltip currently opens on focus but not on touch.
Source: Tooltip behavior. Checked by: not yet audited.
