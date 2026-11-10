/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Switch } from './index';
import switchContractData from './Switch.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const switchContract = validateComponentContract(switchContractData);

const playground: ContractPlaygroundOptions = {
  values: {
    label: 'Email notifications',
    hint: 'Changes apply right away',
  },
};

function SwitchExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={switchContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props, { setState }) => (
        <Switch
          {...props}
          onChange={(event) => {
            setState(event.currentTarget.checked ? 'checked' : 'unchecked');
          }}
        />
      )}
    />
  );
}

const switchExample: ExampleModule = {
  title: switchContract.name,
  group: 'Form',
  description: switchContract.purpose,
  accessibility: switchContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(switchContract, playground),
  Example: SwitchExample,
};

export default switchExample;
