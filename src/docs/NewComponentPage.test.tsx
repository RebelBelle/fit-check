// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { NewComponentPage } from './NewComponentPage';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe('NewComponentPage', () => {
  it('shows the heading and an empty state for each section', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    act(() => root.render(createElement(NewComponentPage)));

    expect(container.querySelector('h1')?.textContent).toBe('New Component');
    const sections = [
      ...container.querySelectorAll('section[aria-labelledby]'),
    ];
    expect(
      sections.map((section) => section.querySelector('h2')?.textContent),
    ).toEqual(['Preview', 'Playground', 'Accessibility']);
    for (const section of sections)
      expect(section.querySelector('.missing-example')?.textContent).toMatch(
        /once the component exists\.$/,
      );

    act(() => root.unmount());
  });
});
