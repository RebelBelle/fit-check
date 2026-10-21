/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../components/Radio';
import { RadioGroup } from '../components/RadioGroup';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const name = 'delivery-method';
const selected = 'standard';
const hint = 'Select one delivery method';
const error = 'Select a delivery method';
const choices = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Radio value="${value}" label="${label}" />`)
  .join('\n  ');

function RadioGroupExample({ theme }: { theme: ProductTheme }) {
  const { state, stateControl, stateClass, stateComment } =
    useFormFieldControls();
  const [legend, setLegend] = useState('Delivery method');
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>(
    'horizontal',
  );
  const [showHint, setShowHint] = useState(true);
  const [showError, setShowError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const groupDisabled = disabled || state === 'disabled';
  const propsText = `legend={legend} name={name} defaultValue="${selected}" orientation="${orientation}"${showHint ? ' hint={hint}' : ''}${showError ? ' error={error}' : ''}${groupDisabled ? ' disabled' : ''}`;

  return (
    <Playground
      label="Interactive Radio Group Example"
      theme={theme}
      preview={
        <RadioGroup
          legend={legend}
          name={name}
          defaultValue={selected}
          orientation={orientation}
          hint={showHint ? hint : undefined}
          error={showError ? error : undefined}
          disabled={groupDisabled}
          className={stateClass}>
          {choices.map((choice) => (
            <Radio key={choice.value} {...choice} />
          ))}
        </RadioGroup>
      }
      inspector={
        <>
          {stateControl}
          <SegmentedControl
            legend="Legend"
            options={['Delivery method', 'Contact method'] as const}
            value={legend}
            onChange={setLegend}
          />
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
        component: 'RadioGroup',
        props: propsText,
        children: childrenCode,
        comment: stateComment,
      }}
    />
  );
}

const radioGroupExample: ExampleModule = {
  title: 'Radio Group',
  parent: 'Radio',
  description: 'A labeled set of mutually exclusive radio options.',
  accessibility:
    'Radio Group uses a fieldset and legend. Native radios share a name for standard arrow-key navigation and one tab stop, with linked group messages.',
  Example: RadioGroupExample,
};

export default radioGroupExample;
