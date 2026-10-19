/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type ButtonState = 'default' | 'hover' | 'focus' | 'disabled';

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];
const states: ButtonState[] = ['default', 'hover', 'focus', 'disabled'];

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
          <SegmentedControl
            legend="Variant"
            options={variants}
            value={variant}
            onChange={setVariant}
          />
          <SegmentedControl
            legend="Size"
            options={sizes}
            value={size}
            onChange={setSize}
          />
          <SegmentedControl
            legend="State"
            options={states}
            value={state}
            onChange={setState}
          />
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
  description:
    'An interactive UI element that triggers a specific action when clicked.',
  accessibility:
    'Button uses native keyboard behavior, a visible focus ring, and the native disabled state. Its transitions stop when reduced motion is preferred.',
  Example: ButtonExample,
};

export default buttonExample;
