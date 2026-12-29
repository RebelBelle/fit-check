// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Radio } from '../radio';
import { RadioGroup, type RadioGroupProps } from './RadioGroup';

// Radio Group conforms to its contract and to A11Y-01, A11Y-02, A11Y-08, A11Y-09.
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

const group = (props: Partial<RadioGroupProps> = {}) => {
  const container = render(
    <RadioGroup legend="Plan" name="plan" {...props}>
      <Radio label="Basic" value="basic" />
      <Radio label="Pro" value="pro" />
    </RadioGroup>,
  );
  return {
    fieldset: container.querySelector('fieldset')!,
    inputs: [...container.querySelectorAll('input')],
  };
};

describe('Radio Group conformance', () => {
  it('names the group with its legend in a fieldset', () => {
    const { fieldset } = group();
    expect(fieldset.querySelector(':scope > legend')?.textContent).toBe('Plan');
  });

  it("labels each radio's native input", () => {
    const { inputs } = group();
    expect(inputs.map((input) => input.type)).toEqual(['radio', 'radio']);
    expect(inputs.map((input) => input.labels?.[0]?.textContent)).toEqual([
      'Basic',
      'Pro',
    ]);
  });

  it('gives every radio the group name', () => {
    expect(group().inputs.every((input) => input.name === 'plan')).toBe(true);
  });

  it('uses native required on every radio', () => {
    expect(group({ required: true }).inputs.every((i) => i.required)).toBe(
      true,
    );
  });

  it('marks the fieldset invalid and links an error in a polite live region', () => {
    const { fieldset } = group({ error: 'Choose a plan' });
    expect(fieldset.getAttribute('aria-invalid')).toBe('true');
    expect(messageFor(fieldset)?.textContent).toBe('Choose a plan');
    expect(messageFor(fieldset)?.getAttribute('aria-live')).toBe('polite');
  });

  it("uses the fieldset's native disabled attribute", () => {
    const { fieldset, inputs } = group({ disabled: true });
    expect(fieldset.disabled).toBe(true);
    expect(inputs.every((input) => input.matches(':disabled'))).toBe(true);
  });

  it('keeps native radio inputs and their labels as chips', () => {
    const { fieldset, inputs } = group({ appearance: 'chip' });
    expect(fieldset.querySelector('.form-chips')).not.toBeNull();
    expect(inputs.map((input) => input.type)).toEqual(['radio', 'radio']);
    expect(inputs.map((input) => input.labels?.[0]?.textContent)).toEqual([
      'Basic',
      'Pro',
    ]);
  });
});
