# Accessibility Requirements

These requirements apply to every shipped component in every theme. The keywords MUST, SHOULD, and COULD follow RFC 2119. Each rule names its source and what checks it today; rules marked _Manual_ are candidates for automated enforcement. A `Tests:` line names each automated check as `file › suite › test`; CI fails when a named test no longer exists, or when a rule claims an automated check without one. The accessibility test (`src/docs/accessibility.test.tsx`) runs axe on every example in every playground option; checks that need real layout, such as contrast and target size, run in the browser audit.

Target: WCAG 2.2 AA.

## MUST

**A11Y-01 Native semantics.** Components MUST use the native element for a native role (`button`, `input`, `select`, `textarea`, `fieldset` with `legend`, `dialog`) and add ARIA only where no native element exists.
Source: WCAG 4.1.2. Checked by: accessibility test (valid roles and ARIA in every example option); native element choice _Manual_.
Tests: `src/docs/accessibility.test.tsx › accessibility of every example › $slug has no structural violations in any playground option`.

**A11Y-02 Accessible names.** Every interactive element MUST have an accessible name. Icon-only controls MUST require a text label, and form controls MUST use a visible `label` or `legend`.
Source: WCAG 4.1.2, 2.5.3. Checked by: accessibility test (every example, every playground option); contract label test (labels and legends are required or have a default).
Tests: `src/docs/accessibility.test.tsx › accessibility of every example › $slug has no structural violations in any playground option`; `scripts/generate-guidance.test.ts › contracts that need an accessible name require their label or legend`.

**A11Y-03 Focus visible.** Every focusable element MUST show a `:focus-visible` indicator built from the shared focus tokens, with at least 3:1 contrast against adjacent colors. A field with a border may show focus as a border color change plus a soft glow; the border then carries the 3:1 contrast.
Source: WCAG 2.4.7, 1.4.11. Checked by: lint (focus widths and offsets must be tokens); contrast _Manual_.
Tests: `scripts/component-rules.test.ts › stylelint flags hardcoded values in component styles`.

**A11Y-04 Text contrast.** Text MUST meet 4.5:1 (3:1 for large text) against its background in every theme. Disabled text is exempt. A theme MAY set a primary or status color below this as a brand choice; the token build warns.
Source: WCAG 1.4.3; audit finding on the avatar overflow badge. Checked by: Avatar test (initials on every background except a theme’s primary color); other components _Manual_.
Tests: `src/components/avatar/Avatar.test.tsx › Avatar accessibility › initials meet 4.5:1 on every background except the brand color`.

**A11Y-05 Non-text contrast.** Control boundaries and state indicators (borders, checkmarks, radio dots, focus rings, selected underlines) MUST meet 3:1 against adjacent colors. Decorative dividers are exempt.
Source: WCAG 1.4.11. Checked by: _Manual_.

**A11Y-06 Content on hover or focus.** Content that appears on hover or focus, such as a tooltip, MUST be dismissible with Escape without moving focus, MUST stay visible while the pointer is over it, and MUST stay until hover and focus end or it is dismissed.
Source: WCAG 1.4.13; audit finding on Tooltip. Checked by: Tooltip test (focus, Escape, reopen, hover persistence).
Tests: `src/components/tooltip/Tooltip.test.tsx › Tooltip conformance › opens on focus and describes the trigger`; `src/components/tooltip/Tooltip.test.tsx › Tooltip conformance › dismisses on Escape without moving focus, until focus restarts`; `src/components/tooltip/Tooltip.test.tsx › Tooltip conformance › stays open while the pointer moves onto it, and closes after hover ends`.

**A11Y-07 Target size.** Pointer targets MUST be at least 24 by 24 CSS pixels, or keep a 24px zone around each target that no other target overlaps, at every size.
Source: WCAG 2.5.8; audit finding on small Radio targets. Checked by: _Manual_; Checkbox and Radio option rows use the `control.min-target-size` token.

**A11Y-08 Required fields.** Required state MUST use the native `required` attribute (or the group's equivalent). A visible required marker MUST be decorative and hidden from assistive technology.
Source: WCAG 1.3.1, 3.3.2. Checked by: Input test (native required); component rules test (decorative marker).
Tests: `src/components/input/Input.test.tsx › Input conformance › uses native required and flags the label for its marker`; `scripts/component-rules.test.ts › required markers are hidden from assistive technology`.

**A11Y-09 Errors.** A field with an error MUST set `aria-invalid="true"` and reference its message through `aria-describedby`; the message container MUST use a polite live region.
Source: WCAG 3.3.1, 4.1.3. Checked by: Input test (aria-invalid, aria-describedby, polite live region).
Tests: `src/components/input/Input.test.tsx › Input conformance › marks errors invalid and links them in a polite live region`.

**A11Y-10 Modal dialogs.** A modal dialog MUST move focus inside when it opens, keep focus inside while open, close on Escape, and return focus to the element that opened it.
Source: WCAG 2.4.3, 2.1.2. Checked by: _Manual_ keyboard test.

**A11Y-11 Composite widgets.** Tabs, menus, and other composite widgets MUST follow the WAI-ARIA Authoring Practices keyboard model: arrow keys move within the widget, Home and End jump to the ends, disabled items are skipped, and Escape closes one level at a time.
Source: WCAG 2.1.1; WAI-ARIA APG. Checked by: Tabs test (arrows, wrap, Home, End, disabled skip); Dropdown test (arrows, wrap, Home, End, disabled skip, submenus, Escape by level).
Tests: `src/components/tabs/Tabs.test.tsx › Tabs conformance › moves with arrows, wraps, skips disabled tabs, and jumps with Home and End`; `src/components/dropdown/Dropdown.test.tsx › Dropdown conformance › moves among enabled items with arrows, Home, and End`; `src/components/dropdown/Dropdown.test.tsx › Dropdown conformance › opens a submenu with ArrowRight and returns to its parent with ArrowLeft or Escape`; `src/components/dropdown/Dropdown.test.tsx › Dropdown conformance › closes on Escape from the main menu and returns focus to the trigger`.

**A11Y-12 One announcement.** A component MUST NOT expose the same text as both its accessible name and its description.
Source: audit finding on Button Icon. Checked by: _Manual_.

**A11Y-13 Reduced motion.** Non-essential motion MUST be removed or reduced under `prefers-reduced-motion: reduce`.
Source: WCAG 2.3.3 (AAA, adopted). Checked by: _Manual_; every animated stylesheet currently has a reduced-motion rule.

**A11Y-14 Images and icons.** Decorative images and icons MUST be hidden from assistive technology. An image MUST have `alt` text that conveys its content, unless it sits inside an ancestor that has `role="img"` and an accessible name; that image MUST be decorative (`alt=""`) so the name is announced once. An icon that carries meaning on its own MUST expose `role="img"` and a label.
Source: WCAG 1.1.1. Checked by: accessibility test (image and SVG names); component rules test (icons render only through Icon); image `alt` content _Manual_.
Tests: `src/docs/accessibility.test.tsx › accessibility of every example › $slug has no structural violations in any playground option`; `scripts/component-rules.test.ts › components render Lucide icons only through Icon`.

**A11Y-19 Reading order.** Layout components MUST keep visual order the same as source order, so reading and focus order match what people see. They MUST NOT offer reversed directions, `order`, or explicit placement that moves content out of sequence.
Source: WCAG 1.3.2, 2.4.3. Checked by: _Manual_; Flex and Grid contracts expose no reordering options.

## SHOULD

**A11Y-15 Heading levels.** Components that render a heading inside page content SHOULD let consumers set its level so it fits the page outline without skipping levels. Modal dialogs use a fixed level, because they open their own outline.
Source: WCAG 1.3.1; audit finding on Card. Checked by: accessibility test (heading order).
Tests: `src/docs/accessibility.test.tsx › accessibility of every example › $slug has no structural violations in any playground option`.

**A11Y-16 Distinguishable repeated controls.** Controls that repeat across instances, such as a card's title actions, SHOULD have names that identify their instance.
Source: WCAG 2.4.6; audit finding on Card. Checked by: _Manual_.

**A11Y-17 Sentence-case messages.** Hints, errors, and other running text SHOULD follow the UI text rules in the root `AGENTS.md`.
Source: project UI text rules. Checked by: _Manual_.

## COULD

**A11Y-18 Forced colors.** Components COULD verify their boundaries, focus rings, and selected states under `forced-colors: active`.
Source: WCAG 1.4.11 in high-contrast modes. Checked by: _Manual_, with forced colors emulated in Chrome DevTools.
