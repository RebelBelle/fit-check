// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Card, CardImage } from './Card';

// Card conforms to its contract and to A11Y-14 and A11Y-15.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

// @ts-expect-error CardImage requires alt whenever src is supplied.
const missingAlt = <CardImage src="/project.png" />;
void missingAlt;

describe('Card conformance', () => {
  it('renders a plain container with no interactive role or landmark', () => {
    const card = render(<Card title="Project Alpha">Details</Card>);
    expect(card.tagName).toBe('DIV');
    expect(card.hasAttribute('role')).toBe(false);
    expect(card.hasAttribute('tabindex')).toBe(false);
  });

  it('renders an eyebrow before the heading and outside it', () => {
    const card = render(<Card eyebrow="Category" title="Project Alpha" />);
    const eyebrow = card.querySelector('.card-eyebrow');
    expect(eyebrow?.textContent).toBe('Category');
    expect(eyebrow?.nextElementSibling?.querySelector('h3')?.textContent).toBe(
      'Project Alpha',
    );
    expect(render(<Card title="Alpha" />).querySelector('.card-eyebrow')).toBe(
      null,
    );
  });

  it('renders the title as an h3 by default and honors headingLevel', () => {
    expect(
      render(<Card title="Project Alpha" />).querySelector('h3')?.textContent,
    ).toBe('Project Alpha');
    expect(
      render(<Card headingLevel={2} title="Project Alpha" />).querySelector(
        'h2',
      )?.textContent,
    ).toBe('Project Alpha');
  });

  it('renders image alt text and hides generated artwork', () => {
    expect(
      render(<CardImage src="/project.png" alt="Team planning board" />)
        .parentElement!.querySelector('img')
        ?.getAttribute('alt'),
    ).toBe('Team planning board');
    expect(render(<CardImage />).getAttribute('aria-hidden')).toBe('true');
  });
});

describe('Card footer actions', () => {
  it('renders footer actions only in vertical cards', () => {
    const noop = () => {};
    expect(
      render(<Card onCancel={noop} onSave={noop} />).querySelector(
        '.card-footer',
      ),
    ).not.toBeNull();
    expect(
      render(
        <Card onSave={noop} cancelLabel="Back" saveLabel="Publish" />,
      ).querySelector('.card-footer')?.textContent,
    ).toBe('BackPublish');
    const horizontal = {
      orientation: 'horizontal',
      onSave: noop,
    } as unknown as Parameters<typeof Card>[0];
    expect(
      render(<Card {...horizontal} />).querySelector('.card-footer'),
    ).toBeNull();
  });
});

// @ts-expect-error Horizontal cards take no footer actions.
const horizontalFooter = <Card orientation="horizontal" onSave={() => {}} />;
void horizontalFooter;
