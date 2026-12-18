// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Spinner } from './Spinner';

// Spinner conforms to its contract and to A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Spinner conformance', () => {
  it('is a status region named Loading by default', () => {
    const spinner = render(<Spinner />);
    expect(spinner.getAttribute('role')).toBe('status');
    const icon = spinner.querySelector('svg');
    expect(icon?.getAttribute('role')).toBe('img');
    expect(icon?.getAttribute('aria-label')).toBe('Loading');
    expect(icon?.hasAttribute('aria-hidden')).toBe(false);
    expect(icon?.classList.contains('icon-md')).toBe(true);
  });

  it('sizes its indicator from the icon size scale', () => {
    const spinner = render(<Spinner size="lg" />);
    expect(spinner.querySelector('svg')?.classList.contains('icon-lg')).toBe(
      true,
    );
  });

  it('names what is loading with its label', () => {
    const spinner = render(<Spinner label="Loading projects" />);
    expect(spinner.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Loading projects',
    );
  });
});
