/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Input,
  type InputSize
} from '../components/Input';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type InputState = 'default' | 'hover' | 'focus' | 'disabled' | 'invalid';

const sizes: InputSize[] = ['sm', 'md', 'lg'];
const states: InputState[] = ['default', 'hover', 'focus', 'disabled', 'invalid'];

const forcedClass: Partial<Record<InputState, string>> = {
  hover: 'is-hovered',
  focus: 'is-focused',
};

const stateComments: Partial<Record<InputState, string>> = {
  hover: '{/* Pointer hover preview */}',
  focus: '{/* Keyboard focus preview */}',
  disabled: '{/* Disabled preview */}',
  invalid: '{/* Error preview */}',
};

function InputExample({ theme }: { theme: ProductTheme }) {
  const [size, setSize] = useState<InputSize>('md');
  const [state, setState] = useState<InputState>('default');

  const propsText = [
    `size="${size}"`,
    'placeholder="Email address"',
    'aria-label="Email address"',
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(state === 'invalid' ? ['invalid'] : []),
  ].join(' ');
  const stateComment = stateComments[state] ?? '';
  
  return (
    <section
      className="playground"
      aria-label="Interactive Input example">
      <div className="playground-canvas">
        <div className="section-kicker">Preview</div>
        <div className="preview-stage">
          <ProductThemeScope theme={theme}>
            <Input
              size={size}
              placeholder="Email address"
              aria-label="Email address"
              disabled={state === 'disabled'}
              invalid={state === 'invalid'}
              className={forcedClass[state]}
            />
          </ProductThemeScope>
          <span className="preview-note" aria-live="polite">
            {state === 'disabled'
              ? 'This input is disabled.'
              : state === 'invalid'
                ? 'This input has an error.'
                : 'Type in the field to preview its states.'}
          </span>
        </div>
      </div>

      <div className="playground-inspector">
        <div className="inspector-heading">
          <div>
            <span className="section-kicker">Playground</span>
          </div>
          <span className="inspector-live">
            <span /> Live
          </span>
        </div>
        <fieldset className="control-group">
          <legend>Size</legend>
          <div className="segmented-control segmented-size">
            {sizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={size === option}
                className={
                  size === option ? 'segment segment-active' : 'segment'
                }
                onClick={() => setSize(option)}>
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="control-group">
          <legend>State</legend>
          <div className="segmented-control segmented-state">
            {states.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={state === option}
                className={
                  state === option ? 'segment segment-active' : 'segment'
                }
                onClick={() => setState(option)}>
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="code-panel">
        <div className="code-heading">
          <span>
            <span className="code-mark" aria-hidden="true">
              ⌘
            </span>{' '}
            Example Code
          </span>
          <span className="code-language">
            TSX
          </span>
        </div>
        <pre>
          <code>
            {stateComment && (
              <>
                <span className="code-muted">{stateComment}</span>
                {'\n'}
              </>
            )}
            <span className="code-muted">&lt;</span>
            <span className="code-component">Input</span>{' '}
            <span className="code-attribute">{propsText}</span>{' '}
            <span className="code-muted">/&gt;</span>
            {'\n'}
          </code>
        </pre>
      </div>
    </section>
  );
}

const inputExample: ExampleModule = {
  title: 'Input',
  description: 'An interactive control that lets users type or edit a single line of information.',
  accessibility: 'Input uses native keyboard behavior, a visible focus ring, and associated labels and error messages. It preserves native validation semantics and supports disabled and read-only states.',
  Example: InputExample,
};

export default inputExample;
