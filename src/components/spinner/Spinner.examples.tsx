/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import spinnerContractData from './Spinner.contract.json';
import { Spinner } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const spinnerContract = validateComponentContract(spinnerContractData);

// The default name, and one that says what is loading.
const labels = ['Loading', 'Loading projects'];
const playground: ContractPlaygroundOptions = {
  choices: {
    label: Object.fromEntries(labels.map((label) => [label, label])),
  },
};

function SpinnerExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={spinnerContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <Spinner {...props} />}
    />
  );
}

const spinnerExample: ExampleModule = {
  title: spinnerContract.name,
  description: spinnerContract.purpose,
  stateCoverage: contractStateCoverage(spinnerContract, playground),
  Example: SpinnerExample,
};

export default spinnerExample;
