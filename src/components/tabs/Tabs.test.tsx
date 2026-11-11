// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Tabs } from './Tabs';

// Tabs conforms to its contract and to the A11Y-11 composite keyboard model.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = () => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <Tabs
        label="Settings"
        items={[
          { value: 'a', label: 'Account', content: 'Account panel' },
          {
            value: 'b',
            label: 'Billing',
            content: 'Billing panel',
            disabled: true,
          },
          { value: 'c', label: 'Members', content: 'Members panel' },
        ]}
      />,
    ),
  );
  return [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
};
const press = (key: string) =>
  act(() => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true }),
    );
  });
const selected = (tabs: HTMLButtonElement[]) =>
  tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Tabs conformance', () => {
  it('names the tab list and links every tab to its panel', () => {
    const tabs = render();
    expect(
      document.querySelector('[role="tablist"]')?.getAttribute('aria-label'),
    ).toBe('Settings');
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls')!);
      expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id);
    }
    expect(tabs.map((tab) => tab.tagName)).toEqual([
      'BUTTON',
      'BUTTON',
      'BUTTON',
    ]);
    expect(tabs[1].disabled).toBe(true);
  });

  it('makes every panel focusable', () => {
    render();
    const panels = [
      ...document.querySelectorAll<HTMLElement>('[role="tabpanel"]'),
    ];
    expect(panels.length).toBeGreaterThan(0);
    expect(panels.every((panel) => panel.tabIndex === 0)).toBe(true);
  });

  it('keeps only the selected tab in the tab sequence', () => {
    const tabs = render();
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
  });

  it('moves with arrows, wraps, skips disabled tabs, and jumps with Home and End', () => {
    const tabs = render();
    act(() => tabs[0].focus());
    const steps: [string, string][] = [
      ['ArrowRight', 'Members'],
      ['ArrowRight', 'Account'],
      ['ArrowLeft', 'Members'],
      ['Home', 'Account'],
      ['End', 'Members'],
    ];
    for (const [key, expected] of steps) {
      press(key);
      expect(selected(tabs), key).toBe(expected);
      expect(document.activeElement?.textContent, key).toBe(expected);
    }
  });
});
