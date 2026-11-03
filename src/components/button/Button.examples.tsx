/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from './index';
import buttonContractData from './Button.contract.json';
import buttonInstanceData from './Button.instance.json';
import { instanceContracts } from '../instance-contracts';
import { normalizeInstance } from '../instances.core';
import { validateComponentContract } from '../contracts.types';
import { renderComponentInstance } from '../instances';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import {
  ButtonStateControl,
  SegmentedControl,
} from '../../docs/SegmentedControl';
import {
  getButtonStatePreview,
  type ButtonPlaygroundState,
} from '../../docs/states';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonContract = validateComponentContract(buttonContractData);

const variants = getContractVariantOptions<ButtonVariant>(
  buttonContract,
  'variant',
);
const sizes = getContractVariantOptions<ButtonSize>(buttonContract, 'size');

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
          <ButtonStateControl
            contract={buttonContract}
            value={state}
            onChange={setState}
          />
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
