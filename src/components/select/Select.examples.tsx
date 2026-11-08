/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Select } from './index';
import selectContractData from './Select.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const selectContract = validateComponentContract(selectContractData);

const placeholder = 'Choose a country';
const options = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
];
const optionCode = [
  `<option value="">${placeholder}</option>`,
  ...options.map(
    ({ value, label }) => `<option value="${value}">${label}</option>`,
  ),
].join('\n  ');

const playground: ContractPlaygroundOptions = {
  values: { label: 'Country', hint: 'Select your country' },
  states: {
    // An invalid select has nothing chosen.
    invalid: {
      props: { error: placeholder, value: '' },
      comment: 'Invalid preview',
    },
  },
  toggleStates: ['required'],
};

function SelectExample({ theme }: { theme: ProductTheme }) {
  const [country, setCountry] = useState(options[0].value);

  return (
    <ContractPlayground
      contract={selectContract}
      theme={theme}
      {...playground}
      render={(props) => (
        <Select
          {...props}
          value={props.value ?? country}
          onChange={(event) => setCountry(event.currentTarget.value)}>
          <option value="">{placeholder}</option>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      )}>
      {optionCode}
    </ContractPlayground>
  );
}

const selectExample: ExampleModule = {
  title: selectContract.name,
  group: 'Form',
  description: selectContract.purpose,
  accessibility: selectContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(selectContract, playground),
  Example: SelectExample,
};

export default selectExample;
