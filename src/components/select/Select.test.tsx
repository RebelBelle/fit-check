// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Select, type SelectProps } from './Select';

// Select conforms to its contract and to A11Y-01, A11Y-02, A11Y-08, A11Y-09, A11Y-14.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (props: SelectProps) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <Select {...props}>
        <option value="">Choose a role</option>
        <option value="admin">Admin</option>
      </Select>,
    ),
  );
  const input = container.querySelector('select')!;
  const label = container.querySelector('label')!;
  const message = document.getElementById(`${input.id}-message`)!;
  return { input, label, message };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Select conformance', () => {
  it('names the select with its visible label', () => {
    const { input, label } = render({ label: 'Role' });
    expect(label.htmlFor).toBe(input.id);
    expect(input.labels?.[0]?.textContent).toBe('Role');
  });

  it('uses native required and flags the label for its marker', () => {
    const { input, label } = render({ label: 'Role', required: true });
    expect(input.required).toBe(true);
    expect(label.dataset.required).toBe('true');
  });

  it('marks errors invalid and links them in a polite live region', () => {
    const { input, message } = render({
      label: 'Role',
      hint: 'We never share it',
      error: 'Field is required',
    });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('Field is required');
    expect(message.getAttribute('aria-live')).toBe('polite');
  });

  it('links a hint without marking the select invalid', () => {
    const { input, message } = render({
      label: 'Role',
      hint: 'We never share it',
    });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('We never share it');
  });

  it('renders a native select element', () => {
    expect(render({ label: 'Role' }).input.tagName).toBe('SELECT');
  });

  it('hides the decorative caret from assistive technology', () => {
    const { input } = render({ label: 'Role' });
    const caret = input.parentElement!.querySelector('svg')!;
    expect(caret.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses the native disabled attribute', () => {
    expect(render({ label: 'Role', disabled: true }).input.disabled).toBe(true);
  });
});
