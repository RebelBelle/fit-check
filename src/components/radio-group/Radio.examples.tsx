/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../radio';
import { RadioGroup } from './index';
import radioGroupContractData from './RadioGroup.contract.json';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const choices = [
  { value: 'personal', label: 'Personal' },
  { value: 'business', label: 'Business' },
];
const radioGroupContract = validateComponentContract(radioGroupContractData);
const childrenCode = choices
  .map(({ value, label }) => `<Radio value="${value}" label="${label}" />`)
  .join('\n  ');
const errorMessage = 'Choose an account type';
const orientations = getContractVariantOptions<'vertical' | 'horizontal'>(
  radioGroupContract,
  'orientation',
);

function RadioExample({ theme }: { theme: ProductTheme }) {
  const {
    size,
    state,
    required,
    sizeControl,
    stateControl,
    requiredControl,
    stateClass,
    stateComment,
    setState,
  } = useFormFieldControls(radioGroupContract, ['checked']);
  const [selectedValue, setSelectedValue] = useState('');
  const showInvalid = state === 'invalid';
  const error = showInvalid ? errorMessage : undefined;
  const value =
    showInvalid || state === 'unchecked'
      ? ''
      : state === 'checked'
        ? selectedValue || choices[0].value
        : selectedValue;
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>(
    'horizontal',
  );
  const propsText = [
    'legend="Account Type"',
    'name="account-type"',
    `size="${size}"`,
    `orientation="${orientation}"`,
    ...(required || showInvalid ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
    `value="${value}"`,
    'onChange={setSelectedValue}',
    ...(showInvalid ? [`error="${errorMessage}"`] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <RadioGroup
          legend="Account Type"
          name="account-type"
          value={value}
          onChange={(nextValue) => {
            setSelectedValue(nextValue);
            setState('checked');
          }}
          size={size}
          orientation={orientation}
          required={required || showInvalid}
          disabled={state === 'disabled'}
          error={error}
          className={stateClass}>
          {choices.map((choice) => (
            <Radio key={choice.value} {...choice} />
          ))}
        </RadioGroup>
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
          <SegmentedControl
            legend="Orientation"
            options={orientations}
            value={orientation}
            onChange={setOrientation}
          />
        </>
      }
      code={createCodeSample(
        'RadioGroup',
        propsText,
        stateComment,
        childrenCode,
      )}
    />
  );
}

const radioExample: ExampleModule = {
  title: radioGroupContract.name,
  group: 'Form',
  description: radioGroupContract.purpose,
  accessibility: radioGroupContract.a11y.join(' '),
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
          'invalid',
        ],
      },
      { legend: 'Required', options: ['no', 'yes'], states: ['required'] },
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
  Example: RadioExample,
};

export default radioExample;
