/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../components/Radio';
import { RadioGroup } from '../components/RadioGroup';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const legend = 'Account type';
const name = 'account-type';
const selected = 'personal';
const hint = 'Choose the account type that fits you';
const error = 'Select an account type';
const secondValue = 'business';
const secondLabel = 'Business';

function RadioExample({ theme }: { theme: ProductTheme }) {
  const { size, state, sizeControl, stateControl, stateClass, stateComment } =
    useFormFieldControls();
  const [label, setLabel] = useState('Personal');
  const [showHint, setShowHint] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const itemDisabled = disabled || state === 'disabled';
  const itemError = state === 'focus' ? error : undefined;
  const childrenCode = [
    `<Radio label={label} value="${selected}"${showHint ? ' hint={hint}' : ''}${itemError ? ' error={error}' : ''}${itemDisabled ? ' disabled' : ''} />`,
    `<Radio label="${secondLabel}" value="${secondValue}"${itemDisabled ? ' disabled' : ''} />`,
  ].join('\n  ');

  return (
    <Playground
      label="Interactive Radio Example"
      theme={theme}
      preview={
        <RadioGroup
          name={name}
          legend={legend}
          defaultValue={selected}
          size={size}>
          <Radio
            label={label}
            value={selected}
            hint={showHint ? hint : undefined}
            error={itemError}
            disabled={itemDisabled}
            className={stateClass}
          />
          <Radio
            label={secondLabel}
            value={secondValue}
            disabled={itemDisabled}
            className={stateClass}
          />
        </RadioGroup>
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          <SegmentedControl
            legend="Label"
            options={['Personal', 'Individual'] as const}
            value={label}
            onChange={setLabel}
          />
          <SegmentedControl
            legend="Hint"
            options={['show', 'hide'] as const}
            value={showHint ? 'show' : 'hide'}
            onChange={(value) => setShowHint(value === 'show')}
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
        props: `name={name} legend={legend} defaultValue="${selected}" size="${size}"`,
        children: childrenCode,
        comment: stateComment,
      }}
    />
  );
}

const radioExample: ExampleModule = {
  title: 'Radio',
  group: 'Form Fields',
  description: 'A native single-choice option used inside a Radio Group.',
  accessibility:
    'Radio is only available within a Radio Group. Shared native name preserves arrow-key navigation and one tab stop for the set.',
  Example: RadioExample,
};

export default radioExample;
