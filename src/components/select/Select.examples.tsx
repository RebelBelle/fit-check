/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState, type ChangeEvent } from 'react';
import { Select } from './index';
import selectContractData from './Select.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const selectContract = validateComponentContract(selectContractData);
const invalidState = selectContract.states.find((state) => state === 'invalid');
if (!invalidState)
  throw new Error('Select contract must declare invalid state.');

const label = 'Country';
const defaultValue = 'ca';
const hint = 'Select your country';
const errorMessage = 'Choose a country';
const options = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
];

function SelectExample({ theme }: { theme: ProductTheme }) {
  const [showInvalid, setShowInvalid] = useState(false);
  const [country, setCountry] = useState(defaultValue);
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
  const handleCountryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCountry(event.currentTarget.value);
  };
  const propsText = [
    `label="${label}"`,
    showInvalid ? 'value=""' : `value="${country}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(required ? ['required'] : []),
    'onChange={handleCountryChange}',
    ...(showInvalid ? [`error="${errorMessage}"`] : []),
  ].join(' ');
  const optionCode = [
    '  <option value="">Choose a country</option>',
    ...options.map(
      ({ value, label: optionLabel }) =>
        `  <option value="${value}">${optionLabel}</option>`,
    ),
  ].join('\n');

  return (
    <Playground
      theme={theme}
      preview={
        <Select
          label={label}
          value={showInvalid ? '' : country}
          onChange={handleCountryChange}
          size={size}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          error={showInvalid ? errorMessage : undefined}
          className={stateClass}>
          <option value="">Choose a country</option>
          {options.map(({ value, label: optionLabel }) => (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          ))}
        </Select>
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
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
      code={createCodeSample('Select', propsText, stateComment, optionCode)}
    />
  );
}

const selectExample: ExampleModule = {
  title: selectContract.name,
  group: 'Form Fields',
  description: selectContract.purpose,
  accessibility: selectContract.a11y.join(' '),
  Example: SelectExample,
};

export default selectExample;
