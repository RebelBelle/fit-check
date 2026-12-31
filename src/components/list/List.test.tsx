// @vitest-environment jsdom
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { List } from './List';

// List conforms to its contract and to A11Y-01.
const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

const items = [
  {
    id: '1',
    title: 'Chicken Kibble',
    description: 'Today, 8:10 AM',
    start: <b>start</b>,
    end: <i>end</i>,
    highlighted: true,
  },
  { id: '2', title: 'Salmon Treats' },
];

describe('List conformance', () => {
  it('renders a list with one item per entry', () => {
    const list = render(<List items={items} aria-label="Food Log" />);
    expect(list.tagName).toBe('UL');
    expect(list.getAttribute('role')).toBe('list');
    expect(list.getAttribute('aria-label')).toBe('Food Log');
    expect(list.querySelectorAll(':scope > li')).toHaveLength(2);
  });

  it('orders start, text, and end, and omits what an entry lacks', () => {
    const [full, bare] = render(<List items={items} />).children;
    expect([...full.children].map((child) => child.textContent)).toEqual([
      'start',
      'Chicken KibbleToday, 8:10 AM',
      'end',
    ]);
    expect(bare.children).toHaveLength(1);
    expect(bare.querySelector('.list-description')).toBeNull();
  });

  it('marks only highlighted entries', () => {
    const list = render(<List items={items} />);
    const marked = list.querySelectorAll('.list-item-highlighted');
    expect(marked).toHaveLength(1);
    expect(marked[0]).toBe(list.firstElementChild);
  });

  it('wraps start content only in the feature variant', () => {
    const plain = render(<List items={items} />);
    expect(plain.querySelector('.list-start')).toBeNull();
    const feature = render(<List items={items} variant="feature" />);
    expect(feature.classList.contains('list-feature')).toBe(true);
    expect(feature.querySelector('.list-start')?.textContent).toBe('start');
  });

  it('makes the title a link or button and keeps end controls outside it', () => {
    const list = render(
      <List
        items={[
          { id: '1', title: 'Open', href: '/open', end: <button>More</button> },
          { id: '2', title: 'Pick', onClick: () => {} },
          { id: '3', title: 'Plain' },
        ]}
      />,
    );
    const [link, button, plain] = [...list.children];
    const action = link.querySelector('a.list-action');
    expect(action?.getAttribute('href')).toBe('/open');
    expect(action?.textContent).toBe('Open');
    expect(action?.querySelector('button')).toBeNull();
    expect(
      button.querySelector('button.list-action')?.getAttribute('type'),
    ).toBe('button');
    expect(plain.querySelector('a, button')).toBeNull();
  });
});
