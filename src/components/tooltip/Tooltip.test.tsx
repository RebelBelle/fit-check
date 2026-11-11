// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Tooltip } from './Tooltip';

// Tooltip conforms to its contract and to A11Y-06, A11Y-12, and BEH-04.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// React builds pointerenter and pointerleave from pointerover and pointerout.
const movePointer = (from: Element | null, to: Element | null) =>
  act(() => {
    for (const [type, target, relatedTarget] of [
      ['pointerout', from, to],
      ['pointerover', to, from],
    ] as const) {
      if (!target) continue;
      const event = new MouseEvent(type, { bubbles: true, relatedTarget });
      Object.defineProperty(event, 'pointerType', { value: 'mouse' });
      target.dispatchEvent(event);
    }
  });

const render = (trigger = <button type="button">Save</button>) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() =>
    createRoot(container).render(
      <Tooltip content="Saves a draft">{trigger}</Tooltip>,
    ),
  );
  return {
    trigger: container.querySelector('button')!,
    tooltip: document.querySelector<HTMLElement>('[role="tooltip"]')!,
  };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Tooltip conformance', () => {
  it('opens on focus and describes the trigger', () => {
    const { trigger, tooltip } = render();
    expect(tooltip.hidden).toBe(true);
    act(() => trigger.focus());
    expect(tooltip.hidden).toBe(false);
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);
  });

  it('dismisses on Escape without moving focus, until focus restarts', () => {
    const { trigger, tooltip } = render();
    act(() => trigger.focus());
    act(() => {
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    });
    expect(tooltip.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);

    act(() => trigger.blur());
    act(() => trigger.focus());
    expect(tooltip.hidden).toBe(false);
  });

  it('does not repeat the trigger name as its description', () => {
    const { trigger } = render(
      <button type="button" aria-label="Saves a draft">
        S
      </button>,
    );
    expect(trigger.hasAttribute('aria-describedby')).toBe(false);
  });

  it('keeps existing described-by ids alongside its own', () => {
    const { trigger, tooltip } = render(
      <button type="button" aria-describedby="save-status">
        Save
      </button>,
    );
    expect(trigger.getAttribute('aria-describedby')).toBe(
      `save-status ${tooltip.id}`,
    );
  });

  it("leaves the trigger's accessible name to the trigger", () => {
    const { trigger } = render();
    expect(trigger.hasAttribute('aria-label')).toBe(false);
    expect(trigger.hasAttribute('aria-labelledby')).toBe(false);
    expect(trigger.textContent).toBe('Save');
  });

  it('stays open while the pointer moves onto it, and closes after hover ends', () => {
    vi.useFakeTimers();
    try {
      const { trigger, tooltip } = render();
      movePointer(document.body, trigger);
      expect(tooltip.hidden).toBe(false);

      movePointer(trigger, tooltip);
      act(() => vi.advanceTimersByTime(500));
      expect(tooltip.hidden).toBe(false);

      movePointer(tooltip, document.body);
      act(() => vi.advanceTimersByTime(500));
      expect(tooltip.hidden).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
