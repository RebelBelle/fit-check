/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import { Playground } from './Playground';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type ButtonState = 'default' | 'hover' | 'focus' | 'disabled';

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

function ButtonExample({ theme }: { theme: ProductTheme }) {
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [state, setState] = useState<ButtonState>('default');
  const [saved, setSaved] = useState(false);
  const handleSave = () => setSaved(true);

  const propsText = [
    `variant="${variant}"`,
    `size="${size}"`,
    'onClick={handleSave}',
    ...(state === 'disabled' ? ['disabled'] : []),
  ].join(' ');

  const label =
    state === 'disabled' ? 'Unavailable' : saved ? 'Saved' : 'Save changes';
  const stateComment = stateComments[state] ?? '';

  return (
    <Playground
      label="Interactive Button example"
      theme={theme}
      preview={
        <Button
          variant={variant}
          size={size}
          disabled={state === 'disabled'}
          onClick={handleSave}
          className={forcedClass[state]}>
          {label}
        </Button>
      }
      note={
        state === 'disabled'
          ? 'This button is disabled.'
          : saved
            ? 'Changes saved.'
            : 'Select a button to preview its action.'
      }
      inspector={
        <>
          <fieldset className="control-group">
            <legend>Variant</legend>
            <div className="segmented-control">
              {variants.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={variant === option}
                  className={
                    variant === option ? 'segment segment-active' : 'segment'
                  }
                  onClick={() => setVariant(option)}>
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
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
              {(['default', 'hover', 'focus', 'disabled'] as const).map(
                (option) => (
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
                ),
              )}
            </div>
          </fieldset>
        </>
      }
      code={{
        component: 'Button',
        props: propsText,
        comment: stateComment,
        children: label,
      }}
    />
  );
}

const buttonExample: ExampleModule = {
  title: 'Button',
  description: 'An interactive UI element that triggers a specific action when clicked. Because they drive interaction, they should always look clickable and should use clear action-oriented text.',
  accessibility: 'Button uses native keyboard behavior, a visible focus ring, and the native disabled state. Its transitions stop when reduced motion is preferred.',
  Example: ButtonExample,
};

export default buttonExample;
