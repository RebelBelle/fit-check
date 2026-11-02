/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../components/Radio';
import { RadioGroup } from '../components/RadioGroup';
import radioGroupContractData from '../components/RadioGroup.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const choices = [
  { value: 'personal', label: 'Personal' },
  { value: 'business', label: 'Business' },
];
const radioGroupContract = validateComponentContract(radioGroupContractData);
const childrenCode = choices
  .map(({ value, label }) => `<Radio value="${value}" label="${label}" />`)
  .join('\n  ');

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
  } = useFormFieldControls();
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>(
    'horizontal',
  );
  const propsText = [
    'legend="Account Type"',
    'name="account-type"',
    'defaultValue="personal"',
    `size="${size}"`,
    `orientation="${orientation}"`,
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <RadioGroup
          legend="Account Type"
          name="account-type"
          defaultValue="personal"
          size={size}
          orientation={orientation}
          required={required}
          disabled={state === 'disabled'}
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
            options={['vertical', 'horizontal'] as const}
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
  group: 'Form Fields',
  description: radioGroupContract.purpose,
  accessibility: radioGroupContract.a11y.join(' '),
  Example: RadioExample,
};

export default radioExample;
