/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Checkbox } from '../components/Checkbox';
import checkboxGroupContractData from '../components/CheckboxGroup.contract.json';
import { CheckboxGroup } from '../components/CheckboxGroup';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const checkboxGroupContract = validateComponentContract(
  checkboxGroupContractData,
);

const choices = [
  { value: 'summary', label: 'Project Summary' },
  { value: 'activity', label: 'Weekly Activity' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Checkbox value="${value}" label="${label}" />`)
  .join('\n  ');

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
