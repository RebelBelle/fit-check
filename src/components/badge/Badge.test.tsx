// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

// Badge conforms to its contract and to A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Badge conformance', () => {
  it('hides the dot and keeps the label as text', () => {
    const badge = render(<Badge variant="success">Active</Badge>);
    expect(badge.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(badge.textContent).toBe('Active');
  });

  it('shows no dot on the neutral and accent pills', () => {
    expect(render(<Badge>Draft</Badge>).querySelector('svg')).toBeNull();
    expect(
      render(<Badge variant="accent">New</Badge>).querySelector('svg'),
    ).toBeNull();
  });

  it('is a non-interactive span with the neutral variant by default', () => {
    const badge = render(<Badge>Draft</Badge>);
    expect(badge.tagName).toBe('SPAN');
    expect(badge.hasAttribute('tabindex')).toBe(false);
    expect(badge.hasAttribute('role')).toBe(false);
    expect(badge.classList.contains('badge-neutral')).toBe(true);
  });
});
