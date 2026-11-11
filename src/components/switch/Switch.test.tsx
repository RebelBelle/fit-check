// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Switch, type SwitchProps } from './Switch';

// Switch conforms to its contract and to A11Y-01, A11Y-02, A11Y-14.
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

const toggle = (props: Partial<SwitchProps> = {}) =>
  render(<Switch label="Dark mode" {...props} />).querySelector('input')!;

describe('Switch conformance', () => {
  it('uses a native checkbox with role switch', () => {
    const input = toggle();
    expect(input.type).toBe('checkbox');
    expect(input.getAttribute('role')).toBe('switch');
  });

  it('names the switch with its visible label', () => {
    expect(toggle().labels?.[0]?.textContent).toBe('Dark mode');
  });

  it('hides the decorative track and thumb from assistive technology', () => {
    const track = toggle().parentElement!.querySelector('.switch-track')!;
    expect(track.getAttribute('aria-hidden')).toBe('true');
    expect(track.querySelector('.switch-thumb')).not.toBeNull();
  });

  it('links a hint in a polite live region', () => {
    const input = toggle({ hint: 'Follows your system setting' });
    expect(messageFor(input)?.textContent).toBe('Follows your system setting');
    expect(messageFor(input)?.getAttribute('aria-live')).toBe('polite');
  });
});
