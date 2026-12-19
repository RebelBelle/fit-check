// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Breadcrumb } from './Breadcrumb';

// Breadcrumb conforms to its contract and to A11Y-01, A11Y-02, and A11Y-14.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

const items = [
  { label: 'Projects', href: '/projects' },
  { label: 'Fit Check', href: '/projects/fit-check' },
  { label: 'Project Settings' },
];

describe('Breadcrumb conformance', () => {
  it('renders a named nav with an ordered list', () => {
    const nav = render(<Breadcrumb items={items} />);
    expect(nav.tagName).toBe('NAV');
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(nav.querySelectorAll('ol > li')).toHaveLength(3);
    const named = render(<Breadcrumb items={items} label="Project Path" />);
    expect(named.getAttribute('aria-label')).toBe('Project Path');
  });

  it('links parent pages and marks the current page', () => {
    const nav = render(<Breadcrumb items={items} />);
    const links = [...nav.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/projects',
      '/projects/fit-check',
    ]);
    const current = nav.querySelector('[aria-current="page"]');
    expect(current?.tagName).toBe('SPAN');
    expect(current?.textContent).toBe('Project Settings');
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('hides the separators from assistive technology', () => {
    for (const separator of ['chevron', 'slash'] as const) {
      const nav = render(<Breadcrumb items={items} separator={separator} />);
      const marks = [...nav.querySelectorAll('.breadcrumb-separator')];
      expect(marks).toHaveLength(2);
      marks.forEach((mark) =>
        expect(mark.getAttribute('aria-hidden')).toBe('true'),
      );
    }
  });

  it('draws a chevron by default or a slash character', () => {
    const chevron = render(<Breadcrumb items={items} />);
    expect(chevron.querySelector('svg')?.classList).toContain(
      'lucide-chevron-right',
    );
    const slash = render(<Breadcrumb items={items} separator="slash" />);
    expect(slash.getAttribute('data-separator')).toBe('slash');
    expect(slash.querySelector('svg')).toBeNull();
    expect(slash.querySelector('.breadcrumb-separator')?.textContent).toBe('/');
  });
});
