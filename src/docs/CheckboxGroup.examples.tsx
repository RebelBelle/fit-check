/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { Checkbox } from '../components/Checkbox';
import { CheckboxGroup } from '../components/CheckboxGroup';
import { useState } from 'react';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const legend = 'Project updates';
const name = 'project-updates';
const selectedValues = ['summary'];
const hint = 'Choose the updates you want to receive';
const error = 'Choose at least one update';
const choices = [
  { value: 'summary', label: 'Project Summary' },
  { value: 'activity', label: 'Weekly Activity' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Checkbox value="${value}" label="${label}" />`)
  .join('\n  ');

function CheckboxGroupExample({ theme }: { theme: ProductTheme }) {
  const { size, state, sizeControl, stateControl, stateClass, stateComment } =
    useFormFieldControls();
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>(
    'horizontal',
  );
  const [showHint, setShowHint] = useState(true);
  const [showError, setShowError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const groupDisabled = disabled || state === 'disabled';
  const propsText = `legend={legend} name={name} defaultValue={selectedValues} size="${size}" orientation="${orientation}"${showHint ? ' hint={hint}' : ''}${showError ? ' error={error}' : ''}${groupDisabled ? ' disabled' : ''}`;

  return (
    <Playground
      label="Interactive Checkbox Group Example"
      theme={theme}
      preview={
        <CheckboxGroup
          legend={legend}
          name={name}
          defaultValue={selectedValues}
          size={size}
          orientation={orientation}
          hint={showHint ? hint : undefined}
          error={showError ? error : undefined}
          disabled={groupDisabled}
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
          <SegmentedControl
            legend="Orientation"
            options={['vertical', 'horizontal'] as const}
            value={orientation}
            onChange={setOrientation}
          />
          <SegmentedControl
            legend="Hint"
            options={['show', 'hide'] as const}
            value={showHint ? 'show' : 'hide'}
            onChange={(value) => setShowHint(value === 'show')}
          />
          <SegmentedControl
            legend="Error"
            options={['show', 'hide'] as const}
            value={showError ? 'show' : 'hide'}
            onChange={(value) => setShowError(value === 'show')}
          />
          <SegmentedControl
            legend="Disabled"
            options={['no', 'yes'] as const}
            value={disabled ? 'yes' : 'no'}
            onChange={(value) => setDisabled(value === 'yes')}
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

const checkboxGroupExample: ExampleModule = {
  title: 'Checkbox Group',
  parent: 'Checkbox',
  description:
    'A labeled set of related checkboxes that manages a collection of selected values.',
  accessibility:
    'Checkbox Group uses a fieldset and legend. Its native checkboxes share a name and support independent selection, linked group messages, and disabled state.',
  Example: CheckboxGroupExample,
};

export default checkboxGroupExample;
