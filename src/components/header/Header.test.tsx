// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Header } from './Header';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = () => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <Header
        brand="Acme"
        links={[
          { label: 'Projects', href: '#projects', current: true },
          { label: 'Reports', href: '#reports' },
        ]}
      />,
    ),
  );
  return container;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Header conformance', () => {
  it('renders a header with a named navigation and marks the current page', () => {
    const container = render();
    expect(container.querySelector('header nav[aria-label="Main"]')).not.toBe(
      null,
    );
    expect(
      [...container.querySelectorAll('a')].map((link) =>
        link.getAttribute('aria-current'),
      ),
    ).toEqual(['page', null]);
  });

  it('shows and hides the links, and closes on Escape with focus back on the button', () => {
    const container = render();
    const button = container.querySelector('button')!;
    const link = container.querySelector('a')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');

    act(() => button.click());
    expect(button.getAttribute('aria-expanded')).toBe('true');

    link.focus();
    act(() => {
      link.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });
});
