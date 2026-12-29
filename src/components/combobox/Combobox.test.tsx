// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Combobox, type ComboboxProps } from './Combobox';

// Combobox conforms to its contract and to A11Y-02, A11Y-11, BEH-03.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const options = [
  { value: 'au', label: 'Australia' },
  { value: 'at', label: 'Austria' },
  { value: 'br', label: 'Brazil', disabled: true },
  { value: 'ca', label: 'Canada' },
];

const render = (props: Partial<ComboboxProps> = {}) => {
  const form = document.body.appendChild(document.createElement('form'));
  act(() =>
    createRoot(form).render(
      <Combobox label="Country" name="country" options={options} {...props} />,
    ),
  );
  const input = form.querySelector<HTMLInputElement>('[role="combobox"]')!;
  const hidden = form.querySelector<HTMLInputElement>('[type="hidden"]')!;
  const shown = () =>
    [...form.querySelectorAll('[role="option"]')].map(
      (option) => option.textContent,
    );
  const active = () =>
    document.getElementById(input.getAttribute('aria-activedescendant') ?? '')
      ?.textContent;
  return { form, input, hidden, shown, active };
};

const type = (input: HTMLInputElement, text: string) =>
  act(() => {
    input.focus();
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

const press = (input: HTMLInputElement, key: string) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    input.dispatchEvent(event);
  });
  return event;
};

const leave = (input: HTMLInputElement) => act(() => input.blur());

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Combobox conformance', () => {
  it('exposes a native input as a combobox that controls its listbox', () => {
    const { form, input } = render();
    expect(input.tagName).toBe('INPUT');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    press(input, 'ArrowDown');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-controls')).toBe(
      form.querySelector('[role="listbox"]')!.id,
    );
  });

  it('names the input, the list, and the arrow button', () => {
    const { form, input } = render();
    expect(input.labels?.[0]?.textContent).toBe('Country');
    press(input, 'ArrowDown');
    const list = form.querySelector('[role="listbox"]')!;
    const name = list.getAttribute('aria-labelledby')!;
    expect(document.getElementById(name)?.textContent).toBe('Country');
    expect(form.querySelector('button')!.getAttribute('aria-label')).toBe(
      'Show Options',
    );
  });

  it('narrows the list by any part of a label, ignoring case', () => {
    const { input, shown } = render();
    type(input, 'TR');
    expect(shown()).toEqual(['Australia', 'Austria']);
  });

  it('moves the highlight with arrows, Home, and End, skipping disabled options', () => {
    const { input, active } = render();
    press(input, 'ArrowUp');
    expect(active()).toBe('Canada');
    press(input, 'ArrowDown');
    expect(active()).toBe('Australia');
    press(input, 'ArrowDown');
    press(input, 'ArrowDown');
    expect(active()).toBe('Canada');
    press(input, 'Home');
    expect(active()).toBe('Australia');
    press(input, 'End');
    expect(active()).toBe('Canada');
  });

  it('picks the highlighted option with Enter and submits its value', () => {
    const onValueChange = vi.fn();
    const { input, hidden } = render({ onValueChange });
    type(input, 'can');
    press(input, 'ArrowDown');
    expect(press(input, 'Enter').defaultPrevented).toBe(true);
    expect(input.value).toBe('Canada');
    expect(hidden.value).toBe('ca');
    expect(onValueChange).toHaveBeenLastCalledWith('ca');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps only listed options by default', () => {
    const { input, hidden } = render({ defaultValue: 'ca' });
    type(input, 'Narnia');
    leave(input);
    expect(input.value).toBe('Canada');
    type(input, 'austria');
    leave(input);
    expect([input.value, hidden.value]).toEqual(['Austria', 'at']);
    type(input, '');
    leave(input);
    expect(hidden.value).toBe('');
  });

  it('keeps typed text when custom values are allowed', () => {
    const { input, hidden, shown } = render({ allowsCustomValue: true });
    type(input, 'Narnia');
    expect(shown()).toEqual([]);
    expect(press(input, 'Enter').defaultPrevented).toBe(false);
    leave(input);
    expect([input.value, hidden.value]).toEqual(['Narnia', 'Narnia']);
  });

  it('closes on Escape first, then clears', () => {
    const { input } = render({ defaultValue: 'ca' });
    press(input, 'ArrowDown');
    press(input, 'Escape');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Canada');
    press(input, 'Escape');
    expect(input.value).toBe('');
    expect(press(input, 'Escape').defaultPrevented).toBe(false);
  });

  it('announces when nothing matches', () => {
    const { form, input } = render();
    type(input, 'zzz');
    expect(form.querySelector('[role="status"]')!.textContent).toBe(
      'No results',
    );
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('returns to the default value on form reset', () => {
    const { form, input } = render({ defaultValue: 'ca' });
    type(input, '');
    leave(input);
    act(() => form.reset());
    expect(input.value).toBe('Canada');
  });
});
