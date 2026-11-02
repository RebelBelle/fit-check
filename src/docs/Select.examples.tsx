/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Select } from '../components/Select';
import selectContractData from '../components/Select.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const selectContract = validateComponentContract(selectContractData);

const label = 'Country';
const defaultValue = 'ca';
const hint = 'Select your country';
const options = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
];

function SelectExample({ theme }: { theme: ProductTheme }) {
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
  const propsText = [
    `label="${label}"`,
    `defaultValue="${defaultValue}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(required ? ['required'] : []),
  ].join(' ');
  const optionCode = options
    .map(
      ({ value, label: optionLabel }) =>
        `  <option value="${value}">${optionLabel}</option>`,
    )
    .join('\n');

  return (
    <Playground
      theme={theme}
      preview={
        <Select
          label={label}
          defaultValue={defaultValue}
          size={size}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          className={stateClass}>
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
