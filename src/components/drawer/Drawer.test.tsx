// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dialog } from '../dialog';
import { Drawer } from './Drawer';

// Drawer conforms to its contract and to A11Y-01, A11Y-02, A11Y-10, A11Y-14.
// Focus containment, Escape, and focus return are native modal behavior that
// jsdom does not implement, so they are checked manually.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom has no modal dialogs; open and close are enough for these checks.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

const render = (element: ReactElement) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(element));
  return container.querySelector('dialog')!;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Drawer conformance', () => {
  it('uses a native dialog labelled by its visible heading', () => {
    const drawer = render(
      <Drawer open onClose={() => {}} title="Edit Profile" />,
    );
    const heading = document.getElementById(
      drawer.getAttribute('aria-labelledby')!,
    );
    expect(drawer.tagName).toBe('DIALOG');
    expect(heading?.textContent).toBe('Edit Profile');
  });

  it('takes its name from label when it has no title', () => {
    const drawer = render(<Drawer open onClose={() => {}} label="Filters" />);
    expect(drawer.getAttribute('aria-label')).toBe('Filters');
    expect(drawer.hasAttribute('aria-labelledby')).toBe(false);
    expect(drawer.querySelector('h2')).toBeNull();
  });

  it('renders the title as a level-two heading', () => {
    const drawer = render(
      <Drawer open onClose={() => {}} title="Edit Profile" />,
    );
    expect(drawer.querySelector('h2')?.textContent).toBe('Edit Profile');
  });

  it('names the close button Close Drawer and keeps its icon decorative', () => {
    const drawer = render(<Drawer open onClose={() => {}} label="Filters" />);
    const close = drawer.querySelector('[aria-label="Close Drawer"]')!;
    expect(close.tagName).toBe('BUTTON');
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('calls onClose when the close button closes the drawer', () => {
    const onClose = vi.fn();
    const drawer = render(
      <Drawer open onClose={onClose} title="Edit Profile" />,
    );
    act(() =>
      drawer
        .querySelector<HTMLButtonElement>('[aria-label="Close Drawer"]')!
        .click(),
    );
    expect(drawer.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('stays open when a dialog inside it closes', () => {
    const onClose = vi.fn();
    const drawer = render(
      <Drawer open onClose={onClose} title="Edit Profile">
        <Dialog open onClose={() => {}} title="Crop Photo" />
      </Drawer>,
    );
    act(() =>
      drawer
        .querySelector<HTMLButtonElement>('[aria-label="Close Dialog"]')!
        .click(),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(drawer.open).toBe(true);
  });

  it('renders a footer only when one is given, and can drop body padding', () => {
    const drawer = render(
      <Drawer open onClose={() => {}} label="Menu" flush />,
    );
    expect(drawer.querySelector('footer')).toBeNull();
    expect(drawer.classList.contains('drawer-flush')).toBe(true);
  });
});
