/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../components/Radio';
import { RadioGroup } from '../components/RadioGroup';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const choices = [
  { value: 'personal', label: 'Personal' },
  { value: 'business', label: 'Business' },
];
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
      label="Interactive Radio Example"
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
      code={{
        component: 'RadioGroup',
        props: propsText,
        children: childrenCode,
        comment: stateComment,
      }}
    />
  );
}

const radioExample: ExampleModule = {
  title: 'Radio',
  group: 'Form Fields',
  description: 'A labeled set of mutually exclusive radio options.',
  accessibility:
    'Radio Group uses a fieldset and legend. Native radios share a name for standard arrow-key navigation and one tab stop, with required state and linked group messages.',
  Example: RadioExample,
};

export default radioExample;
