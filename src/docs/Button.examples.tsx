/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  IconButton,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import { Pencil } from 'lucide-react';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type ButtonState = 'default' | 'hover' | 'focus' | 'disabled';
type ButtonKind = 'button' | 'icon button';

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];
const states: ButtonState[] = ['default', 'hover', 'focus', 'disabled'];

function ButtonExample({ theme }: { theme: ProductTheme }) {
  const [kind, setKind] = useState<ButtonKind>('button');
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [state, setState] = useState<ButtonState>('default');

  const propsText =
    kind === 'icon button'
      ? [`label="Edit"`, ...(state === 'disabled' ? ['disabled'] : [])].join(
          ' ',
        )
      : [
          `variant="${variant}"`,
          `size="${size}"`,
          ...(state === 'disabled' ? ['disabled'] : []),
        ].join(' ');

  const label = 'Edit';
  const stateComment = stateComments[state] ?? '';

  return (
    <Playground
      label="Interactive Button example"
      theme={theme}
      preview={
        kind === 'icon button' ? (
          <IconButton
            label="Edit"
            disabled={state === 'disabled'}
            className={forcedClass[state]}>
            <Pencil aria-hidden="true" />
          </IconButton>
        ) : (
          <Button
            variant={variant}
            size={size}
            disabled={state === 'disabled'}
            className={forcedClass[state]}>
            {label}
          </Button>
        )
      }
      inspector={
        <>
          <SegmentedControl
            legend="Button Type"
            options={['button', 'icon button'] as const}
            value={kind}
            onChange={setKind}
          />
          {kind === 'button' && (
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
            </>
          )}
          <SegmentedControl
            legend="State"
            options={states}
            value={state}
            onChange={setState}
          />
        </>
      }
      code={{
        component: kind === 'icon button' ? 'IconButton' : 'Button',
        props: propsText,
        comment: stateComment,
        children:
          kind === 'icon button' ? '<Pencil aria-hidden="true" />' : label,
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
