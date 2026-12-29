// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Checkbox } from '../checkbox';
import { CheckboxGroup, type CheckboxGroupProps } from './CheckboxGroup';

// Checkbox Group conforms to its contract and to A11Y-01, A11Y-02, A11Y-08, A11Y-09.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (element: ReactElement) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(element));
  return container;
};
const messageFor = (element: Element) =>
  document.getElementById(element.getAttribute('aria-describedby') ?? '');

afterEach(() => {
  document.body.innerHTML = '';
});

const group = (props: Partial<CheckboxGroupProps> = {}) => {
  const container = render(
    <CheckboxGroup legend="Notifications" name="notifications" {...props}>
      <Checkbox label="Email" value="email" />
      <Checkbox label="SMS" value="sms" />
    </CheckboxGroup>,
  );
  return {
    fieldset: container.querySelector('fieldset')!,
    inputs: [...container.querySelectorAll('input')],
  };
};

describe('Checkbox Group conformance', () => {
  it('names the group with its legend in a fieldset', () => {
    const { fieldset } = group();
    expect(fieldset.querySelector(':scope > legend')?.textContent).toBe(
      'Notifications',
    );
  });

  it("labels each option's native checkbox", () => {
    const { inputs } = group();
    expect(inputs.map((input) => input.type)).toEqual(['checkbox', 'checkbox']);
    expect(inputs.map((input) => input.labels?.[0]?.textContent)).toEqual([
      'Email',
      'SMS',
    ]);
  });

  it('requires every option natively until one is checked', () => {
    expect(group({ required: true }).inputs.every((i) => i.required)).toBe(
      true,
    );
    const checked = group({ required: true, defaultValue: ['sms'] }).inputs;
    expect(checked.some((input) => input.required)).toBe(false);
  });

  it('marks the fieldset invalid and links an error in a polite live region', () => {
    const { fieldset } = group({ error: 'Choose at least one' });
    expect(fieldset.getAttribute('aria-invalid')).toBe('true');
    expect(messageFor(fieldset)?.textContent).toBe('Choose at least one');
    expect(messageFor(fieldset)?.getAttribute('aria-live')).toBe('polite');
  });

  it("uses the fieldset's native disabled attribute", () => {
    const { fieldset, inputs } = group({ disabled: true });
    expect(fieldset.disabled).toBe(true);
    expect(inputs.every((input) => input.matches(':disabled'))).toBe(true);
  });

  it('keeps native checkbox inputs and their labels as chips', () => {
    const { fieldset, inputs } = group({ appearance: 'chip' });
    expect(fieldset.querySelector('.form-chips')).not.toBeNull();
    expect(inputs.map((input) => input.type)).toEqual(['checkbox', 'checkbox']);
    expect(inputs.map((input) => input.labels?.[0]?.textContent)).toEqual([
      'Email',
      'SMS',
    ]);
  });
});
