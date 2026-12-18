/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Loader, LoaderCircle, LoaderPinwheel } from 'lucide-react';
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
    // The default first, then other loader icons a project might swap in.
    icon: {
      'loader circle': LoaderCircle,
      loader: Loader,
      'loader pinwheel': LoaderPinwheel,
    },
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
