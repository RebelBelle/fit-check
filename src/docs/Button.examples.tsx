/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../components/Button';
import buttonContractData from '../components/Button.contract.json';
import buttonInstanceData from '../components/Button.instance.json';
import { instanceContracts } from '../components/instance-contracts';
import { normalizeInstance } from '../components/instances.core';
import { validateComponentContract } from '../components/contracts.types';
import { renderComponentInstance } from '../components/instances';
import { createCodeSample, Playground } from './Playground';
import { ButtonStateControl, SegmentedControl } from './SegmentedControl';
import { getButtonStatePreview, type ButtonPlaygroundState } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const buttonContract = validateComponentContract(buttonContractData);

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

function ButtonExample({ theme }: { theme: ProductTheme }) {
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [state, setState] = useState<ButtonPlaygroundState>('default');

  const label = 'Edit';
  const statePreview = getButtonStatePreview(state);
  const propsText = [
    `variant="${variant}"`,
    `size="${size}"`,
    ...(statePreview.className
      ? [`className="${statePreview.className}"`]
      : []),
    ...(statePreview.disabled ? ['disabled'] : []),
    ...(statePreview.loading ? ['loading'] : []),
  ].join(' ');

  return (
    <Playground
      label="Interactive Button example"
      theme={theme}
      preview={
        <>
          <Button
            variant={variant}
            size={size}
            disabled={statePreview.disabled}
            loading={statePreview.loading}
            className={statePreview.className}>
            {label}
          </Button>
          {renderComponentInstance(
            normalizeInstance(buttonInstanceData, instanceContracts),
          )}
        </>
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
          <ButtonStateControl value={state} onChange={setState} />
        </>
      }
      code={createCodeSample('Button', propsText, statePreview.comment, label)}
    />
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  Example: ButtonExample,
};

export default buttonExample;
