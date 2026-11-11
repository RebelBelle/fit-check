// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Copy, Pencil, Share, Trash } from 'lucide-react';
import { afterEach, describe, expect, it } from 'vitest';
import { Icon } from '../icon';
import { Dropdown } from './Dropdown';

// Dropdown conforms to its contract and to A11Y-01, A11Y-02, A11Y-11, A11Y-14.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = () => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <Dropdown
        label="Project Actions"
        items={[
          { label: 'Edit', icon: <Icon icon={Pencil} /> },
          { label: 'Duplicate', icon: <Icon icon={Copy} />, disabled: true },
          {
            label: 'Share',
            icon: <Icon icon={Share} />,
            submenu: [
              { label: 'Copy Link', icon: <Icon icon={Copy} /> },
              { label: 'Email', icon: <Icon icon={Pencil} /> },
            ],
          },
          { label: 'Delete', icon: <Icon icon={Trash} />, variant: 'danger' },
        ]}
      />,
    ),
  );
  return container.querySelector('button')!;
};
const open = () => {
  const trigger = render();
  act(() => trigger.click());
  return trigger;
};
const press = (key: string) =>
  act(() => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true }),
    );
  });
const focused = () => document.activeElement?.textContent;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Dropdown conformance', () => {
  it('uses a native button trigger with menu popup state and a name', () => {
    const trigger = render();
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toBe('Project Actions');
    act(() => trigger.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('labels the menu and exposes items as native menuitem buttons with native disabled', () => {
    open();
    const menu = document.querySelector('[role="menu"]')!;
    const items = [
      ...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    ];
    expect(menu.getAttribute('aria-label')).toBe('Project Actions');
    expect(items.map((item) => item.tagName)).toEqual([
      'BUTTON',
      'BUTTON',
      'BUTTON',
      'BUTTON',
    ]);
    expect(items[1].disabled).toBe(true);
  });

  it('moves among enabled items with arrows, Home, and End', () => {
    open();
    act(() =>
      document.querySelector<HTMLButtonElement>('[role="menuitem"]')!.focus(),
    );
    const steps: [string, string][] = [
      ['ArrowDown', 'Share'],
      ['ArrowDown', 'Delete'],
      ['ArrowDown', 'Edit'],
      ['ArrowUp', 'Delete'],
      ['Home', 'Edit'],
      ['End', 'Delete'],
    ];
    for (const [key, expected] of steps) {
      press(key);
      expect(focused(), key).toBe(expected);
    }
  });

  it('opens a submenu with ArrowRight and returns to its parent with ArrowLeft or Escape', () => {
    open();
    const share = [
      ...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    ].find((item) => item.textContent === 'Share')!;
    for (const back of ['ArrowLeft', 'Escape']) {
      act(() => share.focus());
      press('ArrowRight');
      expect(focused(), back).toBe('Copy Link');
      press(back);
      expect(focused(), back).toBe('Share');
    }
  });

  it('closes on Escape from the main menu and returns focus to the trigger', () => {
    const trigger = open();
    act(() =>
      document.querySelector<HTMLButtonElement>('[role="menuitem"]')!.focus(),
    );
    press('Escape');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('hides item icons and the trigger chevron from assistive technology', () => {
    const trigger = open();
    expect(trigger.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    const items = [...document.querySelectorAll('[role="menuitem"]')];
    expect(items).toHaveLength(4);
    for (const item of items) {
      const icon = item.querySelector('svg');
      expect(icon, item.textContent!).not.toBeNull();
      expect(icon!.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});
