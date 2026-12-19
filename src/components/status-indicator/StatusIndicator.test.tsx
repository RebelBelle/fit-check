// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StatusIndicator } from './StatusIndicator';

// Status Indicator conforms to its contract and to A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Status Indicator conformance', () => {
  it('hides the dot and keeps the label as text', () => {
    const status = render(
      <StatusIndicator variant="success">Active</StatusIndicator>,
    );
    expect(status.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(status.textContent).toBe('Active');
  });

  it('is a non-interactive span with the info variant by default', () => {
    const status = render(<StatusIndicator>In review</StatusIndicator>);
    expect(status.tagName).toBe('SPAN');
    expect(status.hasAttribute('tabindex')).toBe(false);
    expect(status.hasAttribute('role')).toBe(false);
    expect(status.classList.contains('status-indicator-info')).toBe(true);
  });
});
