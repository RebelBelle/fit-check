// @vitest-environment jsdom
import { act } from 'react';
import { Search } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { ButtonIcon } from '../button';
import { Input, type InputProps } from './Input';

// Input conforms to its contract and to A11Y-02, A11Y-08, A11Y-09, BEH-02.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const render = (props: InputProps) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(<Input {...props} />));
  const input = container.querySelector('input')!;
  const label = container.querySelector('label')!;
  const message = document.getElementById(`${input.id}-message`)!;
  return { input, label, message };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Input conformance', () => {
  it('names the input with its visible label', () => {
    const { input, label } = render({ label: 'Email' });
    expect(label.htmlFor).toBe(input.id);
    expect(input.labels?.[0]?.textContent).toBe('Email');
  });

  it('uses native required and flags the label for its marker', () => {
    const { input, label } = render({ label: 'Email', required: true });
    expect(input.required).toBe(true);
    expect(label.dataset.required).toBe('true');
  });

  it('marks errors invalid and links them in a polite live region', () => {
    const { input, message } = render({
      label: 'Email',
      hint: 'We never share it',
      error: 'Field is required',
    });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('Field is required');
    expect(message.getAttribute('aria-live')).toBe('polite');
  });

  it('links a hint without marking the input invalid', () => {
    const { input, message } = render({
      label: 'Email',
      hint: 'We never share it',
    });
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.textContent).toBe('We never share it');
  });

  it('renders a native input element', () => {
    expect(render({ label: 'Email' }).input.tagName).toBe('INPUT');
  });

  it('keeps a button in the end element from submitting a form', () => {
    const { input } = render({
      label: 'Password',
      endElement: (
        <ButtonIcon label="Show Password">
          <svg />
        </ButtonIcon>
      ),
    });
    const button = input.parentElement!.querySelector('button')!;
    expect(button.type).toBe('button');
  });

  it('disables the end element with the input', () => {
    const { input } = render({
      label: 'Password',
      disabled: true,
      endElement: (
        <ButtonIcon label="Show Password">
          <svg />
        </ButtonIcon>
      ),
    });
    const button = input.parentElement!.querySelector('button')!;
    expect(button.matches(':disabled')).toBe(true);
  });

  it('keeps the start icon decorative and unfocusable', () => {
    const { input } = render({ label: 'Search', startIcon: Search });
    const icon = input.parentElement!.querySelector('svg')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('focusable')).toBe('false');
    expect(input.parentElement!.querySelector('button, [tabindex]')).toBeNull();
  });

  it('takes a start icon component, never an element', () => {
    // @ts-expect-error A button is an element, not an icon component.
    const props: InputProps = { label: 'Search', startIcon: <ButtonIcon /> };
    expect(props.label).toBe('Search');
  });

  it('uses the native disabled attribute', () => {
    expect(render({ label: 'Email', disabled: true }).input.disabled).toBe(
      true,
    );
  });
});
