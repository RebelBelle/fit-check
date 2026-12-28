// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { Composition, WhenToUse } from './ComponentGuidance';
import { compositionOf, pages, parseUseInstead } from './guidanceData';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (component: typeof WhenToUse, slug: string) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  act(() => root.render(createElement(component, { slug })));
  return container;
};

describe('component guidance', () => {
  it('reads every contract’s useInstead advice', () => {
    for (const { contract } of pages) {
      for (const advice of contract.useInstead ?? []) {
        expect(() => parseUseInstead(advice)).not.toThrow();
      }
    }
  });

  it('reads composition from the component source', () => {
    expect(compositionOf('Button').builtWith).toEqual(['Icon', 'Spinner']);
    expect(compositionOf('Button Icon').builtWith).toEqual([
      'Button',
      'Tooltip',
    ]);
    expect(compositionOf('Button').usedIn).toEqual([
      'Button Icon',
      'Card',
      'Dialog',
      'Dropdown',
    ]);
  });

  it('shows use cases and linked alternatives', () => {
    const view = render(WhenToUse, 'button');
    expect(view.textContent).toContain('Loading');
    expect(view.querySelector('a[href="#dialog"]')?.textContent).toBe('Dialog');
  });

  it('leaves out an empty composition row', () => {
    const view = render(Composition, 'badge');
    expect(view.textContent).not.toContain('Built With');
  });
});
