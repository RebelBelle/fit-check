// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Callout } from './Callout';

// Callout conforms to its contract and to A11Y-01 and A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Callout conformance', () => {
  it('uses a polite status live region', () => {
    expect(render(<Callout>Saved</Callout>).getAttribute('role')).toBe(
      'status',
    );
  });

  it('names the variant through its icon', () => {
    const names = (['info', 'success', 'warning', 'error'] as const).map(
      (variant) =>
        render(<Callout variant={variant}>Message</Callout>)
          .querySelector('[role="img"]')
          ?.getAttribute('aria-label'),
    );
    expect(names).toEqual(['Info', 'Success', 'Warning', 'Error']);
  });

  it('renders the title above the message only when provided', () => {
    const callout = render(<Callout title="Changes saved">Message</Callout>);
    expect(callout.querySelector('.callout-title')?.textContent).toBe(
      'Changes saved',
    );
    expect(
      render(<Callout>Message</Callout>).querySelector('.callout-title'),
    ).toBeNull();
  });
});
