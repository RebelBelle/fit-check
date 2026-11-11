// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JsonCode } from './JsonCode';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (copyDisabled = false) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <JsonCode
        copyable
        copyDisabled={copyDisabled}
        json={'{\n  "name": "Badge"\n}'}
        title="Component"
      />,
    ),
  );
  return container;
};
const copyWith = (writeText: () => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(writeText) },
  });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('JSON code panel', () => {
  it('shows the JSON with the code panel heading', () => {
    const container = render();
    expect(container.querySelector('.code-heading')?.textContent).toContain(
      'Component',
    );
    expect(container.querySelector('pre')?.textContent).toBe(
      '{\n  "name": "Badge"\n}',
    );
  });

  it('copies the JSON and says so', async () => {
    copyWith(() => Promise.resolve());
    const button = render().querySelector('button')!;
    await act(async () => button.click());
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      '{\n  "name": "Badge"\n}',
    );
    expect(button.getAttribute('aria-label')).toBe('Copied');
  });

  it('says when the browser refuses the copy', async () => {
    copyWith(() => Promise.reject(new Error('denied')));
    const button = render().querySelector('button')!;
    await act(async () => button.click());
    expect(button.getAttribute('aria-label')).toBe('Copy failed');
  });

  it('disables copying until the JSON is ready', () => {
    expect(render(true).querySelector('button')!.disabled).toBe(true);
  });
});
