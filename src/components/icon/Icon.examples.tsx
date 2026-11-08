/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Bell } from 'lucide-react';
import { Icon } from './index';
import iconContractData from './Icon.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const iconContract = validateComponentContract(iconContractData);

const playground: ContractPlaygroundOptions = {
  values: { icon: Bell },
  states: {
    decorative: {},
    labelled: { props: { label: 'Notifications' }, comment: 'Labelled icon' },
  },
};

function IconExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={iconContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <Icon {...props} />}
    />
  );
}

const iconExample: ExampleModule = {
  title: iconContract.name,
  description: iconContract.purpose,
  stateCoverage: contractStateCoverage(iconContract, playground),
  Example: IconExample,
};

export default iconExample;
