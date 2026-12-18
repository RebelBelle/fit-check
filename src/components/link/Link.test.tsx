// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Link } from './Link';

// Link conforms to its contract and to A11Y-01, A11Y-02, and A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

describe('Link conformance', () => {
  it('renders a native anchor with its href', () => {
    const link = render(<Link href="/projects">Projects</Link>);
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/projects');
  });

  it('takes its accessible name from its visible text', () => {
    const link = render(<Link href="/projects">Project Summary</Link>);
    expect(link.textContent).toBe('Project Summary');
    expect(link.hasAttribute('aria-label')).toBe(false);
  });

  it('opens a new tab safely and says so', () => {
    const link = render(
      <Link href="/projects" newTab>
        Projects
      </Link>,
    );
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      'Opens in a new tab',
    );
    const plain = render(<Link href="/projects">Projects</Link>);
    expect(plain.hasAttribute('target')).toBe(false);
    expect(plain.querySelector('svg')).toBeNull();
  });
});
