/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import buttonContractData from '../components/Button.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const buttonContract = validateComponentContract(buttonContractData);

type ButtonState =
  'default' | 'hover' | 'focus' | 'active' | 'disabled' | 'loading';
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
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [state, setState] = useState<ButtonState>('default');

  const label = 'Edit';
  const propsText = [
    `variant="${variant}"`,
    `size="${size}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(state === 'loading' ? ['loading'] : []),
  ].join(' ');
  const stateComment =
    stateComments[state] ??
    (state === 'active' ? '{/* Active preview */}' : '');

  return (
    <Playground
      label="Interactive Button example"
      theme={theme}
      preview={
        <Button
          variant={variant}
          size={size}
          disabled={state === 'disabled'}
          loading={state === 'loading'}
          className={state === 'active' ? 'is-active' : forcedClass[state]}>
          {label}
        </Button>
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
            className="button-state-control"
            options={states}
            value={state}
            onChange={setState}
          />
        </>
      }
      code={createCodeSample('Button', propsText, stateComment, label)}
    />
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  Example: ButtonExample,
};

export default buttonExample;
