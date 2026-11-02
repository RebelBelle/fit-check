/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  IconButton,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import buttonContractData from '../components/Button.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { Pencil } from 'lucide-react';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const buttonContract = validateComponentContract(buttonContractData);

type ButtonState =
  'default' | 'hover' | 'focus' | 'active' | 'disabled' | 'loading';
type ButtonKind = 'button' | 'icon button';

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];
const states: ButtonState[] = [
  'default',
  'hover',
  'focus',
  'active',
  'disabled',
  'loading',
];

function ButtonExample({ theme }: { theme: ProductTheme }) {
  const [kind, setKind] = useState<ButtonKind>('button');
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [state, setState] = useState<ButtonState>('default');

  const propsText =
    kind === 'icon button'
      ? [
          `label="Edit"`,
          ...(state === 'disabled' ? ['disabled'] : []),
          ...(state === 'loading' ? ['loading'] : []),
        ].join(' ')
      : [
          `variant="${variant}"`,
          `size="${size}"`,
          ...(state === 'disabled' ? ['disabled'] : []),
          ...(state === 'loading' ? ['loading'] : []),
        ].join(' ');

  const label = 'Edit';
  const stateComment =
    stateComments[state] ??
    (state === 'active' ? '{/* Active preview */}' : '');

  return (
    <Playground
      label="Interactive Button example"
      theme={theme}
      preview={
        kind === 'icon button' ? (
          <IconButton
            label="Edit"
            disabled={state === 'disabled'}
            loading={state === 'loading'}
            className={state === 'active' ? 'is-active' : forcedClass[state]}>
            <Pencil aria-hidden="true" />
          </IconButton>
        ) : (
          <Button
            variant={variant}
            size={size}
            disabled={state === 'disabled'}
            loading={state === 'loading'}
            className={state === 'active' ? 'is-active' : forcedClass[state]}>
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
            className="button-state-control"
            options={states}
            value={state}
            onChange={setState}
          />
        </>
      }
      code={createCodeSample(
        kind === 'icon button' ? 'IconButton' : 'Button',
        propsText,
        stateComment,
        kind === 'icon button' ? '<Pencil aria-hidden="true" />' : label,
      )}
    />
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  Example: ButtonExample,
};

export default buttonExample;
