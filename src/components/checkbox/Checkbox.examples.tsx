/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { type ChangeEvent } from 'react';
import { Checkbox } from './index';
import checkboxContractData from './Checkbox.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxContract = validateComponentContract(checkboxContractData);
const label = 'Email me weekly updates';
const hint = 'A short summary of product news and improvements';
const errorMessage = 'Select this option to continue';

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
    setState,
  } = useFormFieldControls(checkboxContract, ['checked']);
  const checked = state === 'checked';
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setState(event.currentTarget.checked ? 'checked' : 'unchecked');
  };
  const error = state === 'invalid' ? errorMessage : undefined;
  const propsText = [
    `label="${label}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    'checked={checked}',
    'onChange={handleChange}',
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(state === 'invalid' ? [`error="${errorMessage}"`] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <Checkbox
          label={label}
          size={size}
          hint={hint}
          required={required}
          checked={checked}
          disabled={state === 'disabled'}
          error={error}
          onChange={handleChange}
          className={stateClass}
        />
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
        </>
      }
      code={createCodeSample('Checkbox', propsText, stateComment)}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: checkboxContract.name,
  group: 'Form',
  description: checkboxContract.purpose,
  accessibility: checkboxContract.a11y.join(' '),
  stateCoverage: {
    controls: [
      {
        legend: 'State',
        options: [
          'unchecked',
          'checked',
          'hover',
          'focusVisible',
          'active',
          'disabled',
          'invalid',
        ],
      },
      { legend: 'Required', options: ['no', 'yes'], states: ['required'] },
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
  Example: CheckboxExample,
};

export default checkboxExample;
