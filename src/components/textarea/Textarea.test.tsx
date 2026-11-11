// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Textarea, type TextareaProps } from './Textarea';

// Textarea conforms to its contract and to A11Y-01, A11Y-02, A11Y-08, A11Y-09.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (props: TextareaProps) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(<Textarea {...props} />));
  const input = container.querySelector('textarea')!;
  const label = container.querySelector('label')!;
  const message = document.getElementById(`${input.id}-message`)!;
  return { input, label, message };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Textarea conformance', () => {
  it('names the textarea with its visible label', () => {
    const { input, label } = render({ label: 'Notes' });
    expect(label.htmlFor).toBe(input.id);
    expect(input.labels?.[0]?.textContent).toBe('Notes');
  });

  it('uses native required and flags the label for its marker', () => {
    const { input, label } = render({ label: 'Notes', required: true });
    expect(input.required).toBe(true);
    expect(label.dataset.required).toBe('true');
  });

  it('marks errors invalid and links them in a polite live region', () => {
    const { input, message } = render({
      label: 'Notes',
      hint: 'We never share it',
      error: 'Field is required',
    });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('Field is required');
    expect(message.getAttribute('aria-live')).toBe('polite');
  });

  it('links a hint without marking the textarea invalid', () => {
    const { input, message } = render({
      label: 'Notes',
      hint: 'We never share it',
    });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('We never share it');
  });

  it('renders a native textarea element', () => {
    expect(render({ label: 'Notes' }).input.tagName).toBe('TEXTAREA');
  });

  it('uses the native disabled attribute', () => {
    expect(render({ label: 'Notes', disabled: true }).input.disabled).toBe(
      true,
    );
  });
});
