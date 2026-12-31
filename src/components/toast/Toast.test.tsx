// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast, ToastRegion, type ToastProps } from './Toast';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLElement;
let root: Root;
const onDismiss = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  onDismiss.mockClear();
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

const render = (props: Partial<ToastProps> = {}) =>
  act(() =>
    root.render(
      <ToastRegion>
        <Toast onDismiss={onDismiss} {...props}>
          Saved
        </Toast>
      </ToastRegion>,
    ),
  );

const toast = () => host.querySelector<HTMLElement>('.toast')!;
const dismissButton = () => toast().querySelector('button')!;
const isLeaving = () => toast().classList.contains('toast-leaving');
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
// jsdom runs no animations, so the exit's end is sent by hand. React listens
// for the prefixed name when the DOM lacks AnimationEvent.
const finishExit = () =>
  act(() => {
    toast().dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true }));
  });

describe('Toast conformance', () => {
  it('announces through the region only', () => {
    render();
    const live = host.querySelectorAll('[role="status"]');
    expect(live).toHaveLength(1);
    expect(live[0].getAttribute('aria-atomic')).toBe('false');
    expect(live[0].querySelector('.callout')).not.toBeNull();
    expect(host.querySelector('section')?.getAttribute('aria-label')).toBe(
      'Notifications',
    );
  });

  it('names the variant through its icon', () => {
    render({ variant: 'success' });
    expect(toast().querySelector('[role="img"]')?.ariaLabel).toBe('Success');
  });

  it('dismisses itself after the duration, once the exit ends', () => {
    render();
    wait(4999);
    expect(isLeaving()).toBe(false);
    wait(1);
    expect(isLeaving()).toBe(true);
    expect(onDismiss).not.toHaveBeenCalled();
    finishExit();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('dismisses from the button and from Escape', () => {
    render();
    act(() => dismissButton().click());
    finishExit();
    expect(onDismiss).toHaveBeenCalledOnce();

    act(() => root.render(null));
    render();
    act(() => {
      toast().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    });
    expect(isLeaving()).toBe(true);
  });

  it('keeps errors and actions, and pauses on hover and focus', () => {
    render({ variant: 'error' });
    wait(60000);
    expect(isLeaving()).toBe(false);

    render({ action: <button type="button">Undo</button> });
    wait(60000);
    expect(isLeaving()).toBe(false);

    render();
    act(() => dismissButton().focus());
    wait(60000);
    expect(isLeaving()).toBe(false);
    act(() => dismissButton().blur());

    act(() => {
      toast().dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
    });
    wait(60000);
    expect(isLeaving()).toBe(false);
  });

  it('waits while loading, then times the result', () => {
    render({ loading: true });
    expect(toast().querySelector('[role="img"]')?.ariaLabel).toBe('Loading');
    expect(host.querySelectorAll('[role="status"]')).toHaveLength(1);
    wait(60000);
    expect(isLeaving()).toBe(false);
    expect(toast().querySelector('.toast-countdown')).toBeNull();

    render({ variant: 'success' });
    expect(toast().querySelector('[role="img"]')?.ariaLabel).toBe('Success');
    expect(toast().querySelector('.toast-countdown')).not.toBeNull();
    wait(5000);
    expect(isLeaving()).toBe(true);
  });

  it('resumes the time left after a pause', () => {
    render();
    wait(3000);
    act(() => dismissButton().focus());
    wait(60000);
    act(() => dismissButton().blur());
    wait(1999);
    expect(isLeaving()).toBe(false);
    wait(1);
    expect(isLeaving()).toBe(true);
  });

  it('keeps focus in place after dismissal', () => {
    const opener = document.body.appendChild(document.createElement('button'));
    render();
    opener.focus();
    act(() => dismissButton().focus());
    act(() => dismissButton().click());
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('shows up to the limit and holds the timers of the rest', () => {
    act(() =>
      root.render(
        <ToastRegion limit={2}>
          {['one', 'two', 'three'].map((id) => (
            <Toast key={id} onDismiss={onDismiss}>
              {id}
            </Toast>
          ))}
        </ToastRegion>,
      ),
    );
    const toasts = [...host.querySelectorAll('.toast')];
    expect(toasts.map((item) => item.hasAttribute('inert'))).toEqual([
      true,
      false,
      false,
    ]);
    wait(5000);
    expect(
      toasts.map((item) => item.classList.contains('toast-leaving')),
    ).toEqual([false, true, true]);
  });

  it('dismisses on a swipe toward the end edge only', () => {
    render();
    const swipe = (to: number) =>
      act(() => {
        for (const [type, clientX] of [
          ['pointerdown', 100],
          ['pointermove', to],
          ['pointerup', to],
        ] as const) {
          toast().dispatchEvent(
            new MouseEvent(type, { bubbles: true, clientX }),
          );
        }
      });
    swipe(20);
    swipe(120);
    expect(isLeaving()).toBe(false);
    swipe(200);
    expect(isLeaving()).toBe(true);
  });
});
