// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

// Dialog conforms to its contract and to A11Y-01, A11Y-02, A11Y-10, A11Y-14.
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

describe('Dialog conformance', () => {
  it('uses a native dialog labelled by its visible heading', () => {
    const dialog = render(
      <Dialog open onClose={() => {}} title="Project Settings" />,
    );
    const heading = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    );
    expect(dialog.tagName).toBe('DIALOG');
    expect(heading?.textContent).toBe('Project Settings');
  });

  it('renders the title as a level-two heading', () => {
    const dialog = render(
      <Dialog open onClose={() => {}} title="Project Settings" />,
    );
    expect(dialog.querySelector('h2')?.textContent).toBe('Project Settings');
  });

  it('gives a confirm dialog alertdialog semantics described by its body', () => {
    const dialog = render(
      <Dialog open onClose={() => {}} variant="confirm">
        This removes the project.
      </Dialog>,
    );
    expect(dialog.getAttribute('role')).toBe('alertdialog');
    expect(
      document.getElementById(dialog.getAttribute('aria-describedby')!)
        ?.textContent,
    ).toBe('This removes the project.');
  });

  it('moves initial focus to Cancel in a confirm dialog', () => {
    render(
      <Dialog open onClose={() => {}} variant="confirm">
        This removes the project.
      </Dialog>,
    );
    expect(document.activeElement?.textContent).toBe('Cancel');
  });

  it('names the close button Close Dialog and keeps its icon decorative', () => {
    const dialog = render(
      <Dialog open onClose={() => {}} title="Project Settings" />,
    );
    const close = dialog.querySelector<HTMLButtonElement>(
      '[aria-label="Close Dialog"]',
    )!;
    expect(close.tagName).toBe('BUTTON');
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('calls onClose when the close button closes the dialog', () => {
    const onClose = vi.fn();
    const dialog = render(
      <Dialog open onClose={onClose} title="Project Settings" />,
    );
    act(() =>
      dialog
        .querySelector<HTMLButtonElement>('[aria-label="Close Dialog"]')!
        .click(),
    );
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
