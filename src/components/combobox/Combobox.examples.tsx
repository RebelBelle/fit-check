/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import comboboxContractData from './Combobox.contract.json';
import { Combobox, type ComboboxProps } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const comboboxContract = validateComponentContract(comboboxContractData);

const playground: ContractPlaygroundOptions = {
  values: {
    label: 'Country',
    placeholder: 'Start typing',
    options: [
      { value: 'au', label: 'Australia' },
      { value: 'br', label: 'Brazil' },
      { value: 'ca', label: 'Canada' },
      { value: 'fr', label: 'France' },
      { value: 'de', label: 'Germany' },
      { value: 'in', label: 'India' },
      { value: 'jp', label: 'Japan' },
      { value: 'mx', label: 'Mexico' },
      { value: 'nz', label: 'New Zealand' },
      { value: 'gb', label: 'United Kingdom' },
      { value: 'us', label: 'United States' },
    ],
  },
  exclude: {
    name: 'Only matters when a form is submitted.',
    value: 'The preview manages its own value; pick an option.',
    defaultValue: 'The preview starts empty.',
  },
  states: {
    invalid: {
      props: { error: 'Choose a country' },
      comment: 'Invalid preview',
    },
  },
  toggleStates: ['required'],
};

function ComboboxExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={comboboxContract}
      theme={theme}
      {...playground}
      render={(props) => <Combobox {...(props as ComboboxProps)} />}
    />
  );
}

const comboboxExample: ExampleModule = {
  title: comboboxContract.name,
  description: comboboxContract.purpose,
  stateCoverage: contractStateCoverage(comboboxContract, playground),
  Example: ComboboxExample,
};

export default comboboxExample;
