// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { Pencil } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Icon } from '../icon';
import { Button, ButtonIcon } from './Button';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (element: ReactElement) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(element));
  return container.querySelector('button')!;
};

describe('Button loading state', () => {
  it('keeps the active variant and label while showing a busy spinner', () => {
    const markup = renderToStaticMarkup(
      <Button loading variant="secondary">
        Save changes
      </Button>,
    );

    expect(markup).toContain('button-secondary button-md is-loading');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain(
      '<span class="button-loading-content">Save changes</span>',
    );
    expect(markup).toContain('button-loading-icon"');
    expect(markup).not.toContain('disabled=""');
  });

  it('keeps an explicitly disabled button disabled', () => {
    const markup = renderToStaticMarkup(<Button disabled>Save changes</Button>);

    expect(markup).toContain('disabled=""');
    expect(markup).not.toContain('aria-busy="true"');
  });
});

describe('Button with href', () => {
  it('opens a new tab safely and says so', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(
      <Button href="/pricing" newTab rel="nofollow">
        Pricing
      </Button>,
    );
    const anchor = host.querySelector('a')!;

    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('nofollow noopener noreferrer');
    expect(anchor.innerHTML).toContain('aria-label="Opens in a new tab"');
  });

  it('renders a link that looks like a button', () => {
    const markup = renderToStaticMarkup(
      <Button href="/start" variant="outline">
        Get Started
      </Button>,
    );

    expect(markup).toBe(
      '<a href="/start" class="button button-outline button-md">Get Started</a>',
    );
  });
});

describe('Button Icon with href', () => {
  it('renders a link and says when it opens a new tab', () => {
    const link = document.createElement('div');
    link.innerHTML = renderToStaticMarkup(
      <ButtonIcon href="/docs" label="Open Docs" newTab>
        <Icon icon={Pencil} />
      </ButtonIcon>,
    );
    const anchor = link.querySelector('a')!;

    expect(anchor.getAttribute('aria-label')).toBe(
      'Open Docs (opens in a new tab)',
    );
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
  });
});

describe('Button accessibility', () => {
  it('renders a native button that defaults to type button', () => {
    const button = render(<Button>Save changes</Button>);
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
  });

  it('takes its accessible name from its visible label', () => {
    const button = render(<Button>Save changes</Button>);
    expect(button.textContent).toBe('Save changes');
    expect(button.hasAttribute('aria-label')).toBe(false);
    expect(button.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('sets aria-busy, keeps its label, and ignores activation while loading', () => {
    const onClick = vi.fn();
    const button = render(
      <Button loading onClick={onClick}>
        Save changes
      </Button>,
    );
    act(() => button.click());

    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent).toBe('Save changes');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('hides the loading spinner and a beside-label Icon from assistive technology', () => {
    const button = render(
      <Button icon={<Icon icon={Pencil} />} loading>
        Edit
      </Button>,
    );
    const icons = [...button.querySelectorAll('svg')];

    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});

describe('Button Icon accessibility', () => {
  const buttonIcon = (props: { loading?: boolean } = {}) =>
    render(
      <ButtonIcon label="Edit project" {...props}>
        <Icon icon={Pencil} />
      </ButtonIcon>,
    );

  it('renders a native button', () => {
    const button = buttonIcon();
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
  });

  it('names the button with its required label', () => {
    expect(buttonIcon().getAttribute('aria-label')).toBe('Edit project');
  });

  it('does not add the tooltip as a description', () => {
    expect(buttonIcon().hasAttribute('aria-describedby')).toBe(false);
  });

  it('keeps the icon and loading spinner decorative and the label as its name', () => {
    const button = buttonIcon({ loading: true });
    const icons = [...button.querySelectorAll('svg')];

    expect(button.getAttribute('aria-label')).toBe('Edit project');
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});
