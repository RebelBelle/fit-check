// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SegmentedControl, type SegmentedControlProps } from './index';

// Segmented Control conforms to its contract and to A11Y-01, A11Y-02, A11Y-09.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const items = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week', disabled: true },
  { value: 'month', label: 'Month' },
];

const render = (props: Partial<SegmentedControlProps> = {}) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <SegmentedControl legend="Calendar View" items={items} {...props} />,
    ),
  );
  return {
    fieldset: container.querySelector('fieldset')!,
    inputs: [...container.querySelectorAll('input')],
  };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Segmented Control conformance', () => {
  it('names the group with its legend in a fieldset', () => {
    const { fieldset } = render();
    expect(fieldset.querySelector(':scope > legend')?.textContent).toBe(
      'Calendar View',
    );
  });

  it('keeps a hidden legend as the group name', () => {
    const { fieldset } = render({ hideLegend: true });
    const legend = fieldset.querySelector(':scope > legend')!;
    expect(legend.textContent).toBe('Calendar View');
    expect(legend.classList.contains('segmented-legend-hidden')).toBe(true);
    expect(legend.hasAttribute('aria-hidden')).toBe(false);
  });

  it('labels native radios that share one name', () => {
    const { inputs } = render();
    expect(inputs.map((input) => input.type)).toEqual([
      'radio',
      'radio',
      'radio',
    ]);
    expect(inputs.map((input) => input.labels?.[0]?.textContent)).toEqual([
      'Day',
      'Week',
      'Month',
    ]);
    expect(new Set(inputs.map((input) => input.name)).size).toBe(1);
  });

  it('starts on the first enabled option and reports a new choice', () => {
    const onValueChange = vi.fn();
    const { inputs } = render({ onValueChange });
    expect(inputs[0].checked).toBe(true);
    act(() => inputs[2].click());
    expect(inputs[2].checked).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith('month');
  });

  it('keeps a controlled value until the owner changes it', () => {
    const { inputs } = render({ value: 'month' });
    act(() => inputs[0].click());
    expect(inputs[2].checked).toBe(true);
  });

  it('uses native disabled on the fieldset and on an option', () => {
    expect(render().inputs[1].disabled).toBe(true);
    expect(render({ disabled: true }).fieldset.disabled).toBe(true);
  });

  it('marks the fieldset invalid and links an error in a polite live region', () => {
    const { fieldset } = render({ error: 'Choose another view' });
    const message = document.getElementById(
      fieldset.getAttribute('aria-describedby') ?? '',
    );
    expect(fieldset.getAttribute('aria-invalid')).toBe('true');
    expect(message?.textContent).toBe('Choose another view');
    expect(message?.getAttribute('aria-live')).toBe('polite');
  });
});
