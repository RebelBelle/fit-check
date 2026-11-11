// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Form } from './Form';

// Form conforms to its contract and to A11Y-01 and A11Y-15.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  document.body.replaceChildren(host);
  return host.querySelector('form')!;
};

describe('Form conformance', () => {
  it('renders a native form', () => {
    expect(render(<Form />).tagName).toBe('FORM');
  });

  it('names the form with its title, making it a form landmark', () => {
    const form = render(<Form title="Project Details" />);
    expect(
      document.getElementById(form.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toBe('Project Details');
  });

  it('links a description with aria-describedby', () => {
    const form = render(
      <Form title="Project Details" description="Shared with your team." />,
    );
    expect(
      document.getElementById(form.getAttribute('aria-describedby')!)
        ?.textContent,
    ).toBe('Shared with your team.');
  });

  it('renders the title as an h2 by default and honors headingLevel', () => {
    expect(
      render(<Form title="Project Details" />).querySelector('h2'),
    ).not.toBeNull();
    expect(
      render(<Form headingLevel={3} title="Project Details" />).querySelector(
        'h3',
      )?.textContent,
    ).toBe('Project Details');
  });
});
