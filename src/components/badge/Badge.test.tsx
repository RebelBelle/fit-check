// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

// Badge conforms to its contract.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Badge conformance', () => {
  it('is a non-interactive span with the neutral variant by default', () => {
    const badge = render(<Badge>Draft</Badge>);
    expect(badge.tagName).toBe('SPAN');
    expect(badge.hasAttribute('tabindex')).toBe(false);
    expect(badge.hasAttribute('role')).toBe(false);
    expect(badge.classList.contains('badge-neutral')).toBe(true);
    expect(badge.textContent).toBe('Draft');
  });
});
