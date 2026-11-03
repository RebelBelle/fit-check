/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Checkbox } from '../checkbox';
import checkboxGroupContractData from './CheckboxGroup.contract.json';
import { CheckboxGroup } from './index';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxGroupContract = validateComponentContract(
  checkboxGroupContractData,
);
const invalidState = checkboxGroupContract.states.find(
  (state) => state === 'invalid',
);
if (!invalidState)
  throw new Error('Checkbox Group contract must declare invalid state.');

const choices = [
  { value: 'summary', label: 'Project Summary' },
  { value: 'activity', label: 'Weekly Activity' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Checkbox value="${value}" label="${label}" />`)
  .join('\n  ');
const errorMessage = 'Select at least one update';

function CheckboxExample({ theme }: { theme: ProductTheme }) {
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
  const error = showInvalid ? errorMessage : undefined;
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>(
    'horizontal',
  );
  const propsText = [
    'legend="Project Updates"',
    'name="project-updates"',
    'defaultValue={[]}',
    `size="${size}"`,
    `orientation="${orientation}"`,
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(showInvalid ? [`error="${errorMessage}"`] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <CheckboxGroup
          legend="Project Updates"
          name="project-updates"
          defaultValue={[]}
          size={size}
          orientation={orientation}
          required={required}
          disabled={state === 'disabled'}
          error={error}
          className={stateClass}>
          {choices.map((choice) => (
            <Checkbox key={choice.value} {...choice} />
          ))}
        </CheckboxGroup>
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
        'CheckboxGroup',
        propsText,
        stateComment,
        childrenCode,
      )}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: checkboxGroupContract.name,
  group: 'Form Fields',
  description: checkboxGroupContract.purpose,
  Example: CheckboxExample,
};

export default checkboxExample;
