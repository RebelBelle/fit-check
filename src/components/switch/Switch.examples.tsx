/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Switch, type SwitchLabelPosition } from './index';
import switchContractData from './Switch.contract.json';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const switchContract = validateComponentContract(switchContractData);

const switchLabel = 'Email notifications';
const labelPositions = getContractVariantOptions<SwitchLabelPosition>(
  switchContract,
  'labelPosition',
);

function SwitchExample({ theme }: { theme: ProductTheme }) {
  const {
    size,
    state,
    setState,
    sizeControl,
    stateControl,
    stateClass,
    stateComment,
  } = useFormFieldControls(switchContract, ['checked']);
  const [labelPosition, setLabelPosition] =
    useState<SwitchLabelPosition>('right');
  const disabled = state === 'disabled';
  const propsText = [
    'label={switchLabel}',
    `size="${size}"`,
    ...(labelPosition === 'left' ? ['labelPosition="left"'] : []),
    ...(disabled ? ['disabled'] : []),
  ].join(' ');

  return (
    <Playground
      layout="centered"
      label="Interactive Switch Example"
      theme={theme}
      preview={
        <Switch
          label={switchLabel}
          size={size}
          labelPosition={labelPosition}
          checked={state === 'checked'}
          disabled={disabled}
          className={stateClass}
          onChange={(event) => {
            setState(event.currentTarget.checked ? 'checked' : 'unchecked');
          }}
        />
      }
      inspector={
        <>
          <SegmentedControl
            legend="Label Position"
            options={labelPositions}
            value={labelPosition}
            onChange={setLabelPosition}
          />
          {sizeControl}
          {stateControl}
        </>
      }
      code={createCodeSample('Switch', propsText, stateComment)}
    />
  );
}

const switchExample: ExampleModule = {
  title: switchContract.name,
  group: 'Form',
  description: switchContract.purpose,
  accessibility: switchContract.a11y.join(' '),
  stateCoverage: {
    controls: [
      {
        legend: 'State',
        options: [
          'unchecked',
          'checked',
          'hover',
          'focusVisible',
          'active',
          'disabled',
        ],
      },
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
  Example: SwitchExample,
};

export default switchExample;
