// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';

// Checkbox conforms to its contract and to A11Y-01, A11Y-02, A11Y-08, A11Y-09.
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

const checkbox = (props: Partial<Parameters<typeof Checkbox>[0]> = {}) =>
  render(<Checkbox label="Email me weekly updates" {...props} />).querySelector(
    'input',
  )!;

describe('Checkbox conformance', () => {
  it('renders a native checkbox', () => {
    expect(checkbox().type).toBe('checkbox');
  });

  it('names the checkbox with its visible label', () => {
    expect(checkbox().labels?.[0]?.textContent).toBe('Email me weekly updates');
  });

  it('uses native required on a standalone checkbox', () => {
    expect(checkbox({ required: true }).required).toBe(true);
  });

  it('marks errors invalid and links them in a polite live region', () => {
    const input = checkbox({ hint: 'Optional', error: 'Field is required' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(messageFor(input)?.textContent).toBe('Field is required');
    expect(messageFor(input)?.getAttribute('aria-live')).toBe('polite');
  });

  it('links a hint without marking the checkbox invalid', () => {
    const input = checkbox({ hint: 'Sent on Mondays' });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(messageFor(input)?.textContent).toBe('Sent on Mondays');
  });
});
