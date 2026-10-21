/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Checkbox } from '../components/Checkbox';
import { CheckboxGroup } from '../components/CheckboxGroup';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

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
      label="Interactive Checkbox Example"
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
      code={{
        component: 'CheckboxGroup',
        props: propsText,
        children: childrenCode,
        comment: stateComment,
      }}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: 'Checkbox',
  group: 'Form Fields',
  description:
    'A labeled set of related checkboxes that manages a collection of selected values.',
  accessibility:
    'Checkbox Group uses a fieldset and legend. Its native checkboxes share a name and support independent selection, linked group messages, and disabled state.',
  Example: CheckboxExample,
};

export default checkboxExample;
