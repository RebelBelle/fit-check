/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState, type ChangeEvent } from 'react';
import { Checkbox } from '../components/Checkbox';
import { Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const label = 'Email updates';
const hint = 'Receive occasional product updates';
const error = 'Please confirm your preference';

function CheckboxExample({ theme }: { theme: ProductTheme }) {
  const { size, state, sizeControl, stateControl, stateClass, stateComment } =
    useFormFieldControls();
  const [checked, setChecked] = useState(true);
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    setChecked(event.currentTarget.checked);
  const disabled = state === 'disabled';
  const itemError = state === 'focus' ? error : undefined;
  const propsText = `label={label} checked={checked} onChange={handleChange} size="${size}" hint={hint}${disabled ? ' disabled' : ''}${itemError ? ' error={error}' : ''}`;

  return (
    <Playground
      label="Interactive Checkbox Example"
      theme={theme}
      preview={
        <Checkbox
          label={label}
          size={size}
          hint={hint}
          error={itemError}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className={stateClass}
        />
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
        </>
      }
      code={{ component: 'Checkbox', props: propsText, comment: stateComment }}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: 'Checkbox',
  group: 'Form Fields',
  description: 'A native checkbox for an independent on/off choice.',
  accessibility:
    'Checkbox has a visible label, native keyboard behavior, and linked hint or error messaging. Focus and disabled states remain visible.',
  Example: CheckboxExample,
};

export default checkboxExample;
