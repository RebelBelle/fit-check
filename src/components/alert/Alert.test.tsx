// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';

// Alert conforms to its contract and to A11Y-01 and A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Alert conformance', () => {
  it('uses a polite status live region', () => {
    expect(render(<Alert>Saved</Alert>).getAttribute('role')).toBe('status');
  });

  it('names the variant through its icon', () => {
    const names = (['info', 'success', 'warning', 'error'] as const).map(
      (variant) =>
        render(<Alert variant={variant}>Message</Alert>)
          .querySelector('[role="img"]')
          ?.getAttribute('aria-label'),
    );
    expect(names).toEqual(['Info', 'Success', 'Warning', 'Error']);
  });

  it('renders the title above the message only when provided', () => {
    const alert = render(<Alert title="Changes saved">Message</Alert>);
    expect(alert.querySelector('.alert-title')?.textContent).toBe(
      'Changes saved',
    );
    expect(
      render(<Alert>Message</Alert>).querySelector('.alert-title'),
    ).toBeNull();
  });
});
