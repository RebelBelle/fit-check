// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { componentGroups, type ExampleModule } from './docs/types';

// Contrast and target size need real layout, so the browser audit covers them
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }) as unknown as MediaQueryList;
Element.prototype.scrollIntoView ??= () => {};

let root: Root;
let container: HTMLDivElement;

const renderAt = async (hash: string) => {
  window.location.hash = hash;
  container = document.createElement('div');
  document.body.replaceChildren(container);
  root = createRoot(container);
  await act(async () => root.render(createElement(App)));
};

const violations = async (label: string) => {
  const results = await axe.run(document.body, {
    runOnly: {
      type: 'tag',
      values: [
        'wcag2a',
        'wcag2aa',
        'wcag21a',
        'wcag21aa',
        'wcag22aa',
        'best-practice',
      ],
    },
    rules: {
      'color-contrast': { enabled: false },
      'target-size': { enabled: false },
    },
  });
  return results.violations.map(
    (violation) =>
      `${label}: ${violation.id} (${violation.nodes
        .map((node) => node.target.join(' '))
        .join(', ')})`,
  );
};

const button = (name: string) =>
  [...container.querySelectorAll('button')].find(
    (element) =>
      element.getAttribute('aria-label') === name ||
      element.textContent?.trim() === name,
  )!;

const press = async (element: Element, key: string) =>
  act(async () => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  });

beforeEach(() => {
  document.documentElement.lang = 'en';
});

afterEach(async () => {
  await act(async () => root.unmount());
});

describe('docs shell accessibility', () => {
  it.each([
    ['Overview', ''],
    ['Button page', 'button'],
  ])('%s has no structural violations', async (label, hash) => {
    await renderAt(hash);
    expect(await violations(label)).toEqual([]);
  });

  it('has no structural violations with each side panel open', async () => {
    await renderAt('button');
    const problems: string[] = [];
    for (const panel of ['Code', 'Requirements']) {
      await act(async () => button(panel).click());
      problems.push(...(await violations(`${panel} panel`)));
      await act(async () => button('Close').click());
    }
    expect(problems).toEqual([]);
  });
});

describe('overview', () => {
  it('pauses and resumes the motion', async () => {
    await renderAt('');
    await act(async () => button('Pause Motion').click());
    expect(button('Play Motion')).toBeDefined();
    await act(async () => button('Play Motion').click());
    expect(button('Pause Motion')).toBeDefined();
  });

  it('links each card name to a page', async () => {
    await renderAt('');
    const hrefs = [...container.querySelectorAll('.app-accent-block a')].map(
      (link) => link.getAttribute('href'),
    );
    expect(hrefs).toEqual([
      '#colors',
      '#motion',
      '#typography',
      ...componentGroups.map(
        (group) => `#${group.titles[0].toLowerCase().replaceAll(' ', '')}`,
      ),
    ]);
  });
});

describe('theme menu', () => {
  it('opens, moves, and closes from the keyboard', async () => {
    await renderAt('');
    const trigger = container.querySelector<HTMLButtonElement>(
      '.app-dropdown-trigger',
    )!;
    const options = () => [
      ...container.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      ),
    ];

    await press(trigger, 'ArrowDown');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const selected = options().findIndex(
      (option) => option.getAttribute('aria-checked') === 'true',
    );
    expect(document.activeElement).toBe(options()[selected]);

    await press(document.activeElement!, 'End');
    expect(document.activeElement).toBe(options().at(-1));
    await press(document.activeElement!, 'ArrowDown');
    expect(document.activeElement).toBe(options()[0]);
    await press(document.activeElement!, 'ArrowUp');
    expect(document.activeElement).toBe(options().at(-1));
    await press(document.activeElement!, 'Home');
    expect(document.activeElement).toBe(options()[0]);

    await press(document.activeElement!, 'Escape');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('chooses a theme and returns focus to the trigger', async () => {
    await renderAt('');
    const trigger = container.querySelector<HTMLButtonElement>(
      '.app-dropdown-trigger',
    )!;
    await act(async () => trigger.click());
    const last = [
      ...container.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      ),
    ].at(-1)!;
    const label = last.textContent;
    await act(async () => last.click());
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toBe(label);
    expect(document.activeElement).toBe(trigger);
  });
});

describe('navigation groups', () => {
  const groupToggle = (label: string) =>
    container.querySelector<HTMLButtonElement>(
      `[aria-controls="nav-group-${label.toLowerCase()}"]`,
    )!;
  const groupList = (label: string) =>
    container.querySelector<HTMLUListElement>(
      `#nav-group-${label.toLowerCase()}`,
    )!;

  beforeEach(() => localStorage.clear());

  it('puts every component page in exactly one group', () => {
    const titles = Object.values(
      import.meta.glob<ExampleModule>('./components/**/*.examples.tsx', {
        eager: true,
        import: 'default',
      }),
    ).map((example) => example.title);
    const grouped = componentGroups.flatMap((group) => group.titles);

    expect(grouped.toSorted()).toEqual(titles.toSorted());
  });

  it('switches the docs to dark mode and remembers it', async () => {
    const toggle = () =>
      container.querySelector<HTMLButtonElement>('[aria-label="Dark Mode"]')!;
    await renderAt('');
    expect(toggle().dataset.tooltip).toBe('Switch to Dark Mode');
    await act(async () => toggle().click());
    expect(toggle().dataset.tooltip).toBe('Switch to Light Mode');
    expect(document.documentElement.dataset.colorMode).toBe('dark');
    await act(async () => root.unmount());

    await renderAt('');
    expect(toggle().getAttribute('role')).toBe('switch');
    expect(toggle().getAttribute('aria-checked')).toBe('true');
    await act(async () => toggle().click());
    expect(document.documentElement.dataset.colorMode).toBeUndefined();
  });

  it('starts collapsed, remembers an opened group, and opens the current page group', async () => {
    await renderAt('');
    expect(groupToggle('Forms').getAttribute('aria-expanded')).toBe('false');
    expect(groupList('Forms').hidden).toBe(true);

    await act(async () => groupToggle('Layout').click());
    expect(groupList('Layout').hidden).toBe(false);
    await act(async () => root.unmount());

    await renderAt('');
    expect(groupList('Layout').hidden).toBe(false);
    await act(async () => {
      window.location.hash = 'input';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(groupList('Forms').hidden).toBe(false);
  });
});
