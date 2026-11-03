/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../radio';
import { RadioGroup } from './index';
import radioGroupContractData from './RadioGroup.contract.json';
import { validateComponentContract } from '../contracts.types';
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
const invalidState = radioGroupContract.states.find(
  (state) => state === 'invalid',
);
if (!invalidState)
  throw new Error('Radio Group contract must declare invalid state.');
const childrenCode = choices
  .map(({ value, label }) => `<Radio value="${value}" label="${label}" />`)
  .join('\n  ');
const errorMessage = 'Choose an account type';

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
  const [showInvalid, setShowInvalid] = useState(false);
  const [selectedValue, setSelectedValue] = useState('personal');
  const error = showInvalid ? errorMessage : undefined;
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
    showInvalid ? 'value=""' : `value="${selectedValue}"`,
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
          value={showInvalid ? '' : selectedValue}
          onChange={setSelectedValue}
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
            options={['vertical', 'horizontal'] as const}
            value={orientation}
            onChange={setOrientation}
          />
          <fieldset className="control-group">
            <legend>Contract State</legend>
            <label>
              <input
                checked={showInvalid}
                onChange={(event) =>
                  setShowInvalid(event.currentTarget.checked)
                }
                type="checkbox"
              />{' '}
              {invalidState}
            </label>
          </fieldset>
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
