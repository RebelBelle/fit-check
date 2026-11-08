/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { Checkbox } from './index';
import checkboxContractData from './Checkbox.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxContract = validateComponentContract(checkboxContractData);

const playground: ContractPlaygroundOptions = {
  values: {
    label: 'Email me weekly updates',
    hint: 'A short summary of product news and improvements',
  },
  exclude: {
    defaultChecked:
      'Uncontrolled alternative to checked, which the State control sets.',
    value: 'Submitted form value; no visual effect.',
  },
  states: {
    invalid: {
      props: { error: 'Select this option to continue' },
      comment: 'Invalid preview',
    },
  },
  toggleStates: ['required'],
};

function CheckboxExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={checkboxContract}
      theme={theme}
      {...playground}
      render={(props, { setState }) => (
        <Checkbox
          {...props}
          onChange={(event) => {
            setState(event.currentTarget.checked ? 'checked' : 'unchecked');
          }}
        />
      )}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: checkboxContract.name,
  group: 'Form',
  description: checkboxContract.purpose,
  accessibility: checkboxContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(checkboxContract, playground),
  Example: CheckboxExample,
};

export default checkboxExample;
