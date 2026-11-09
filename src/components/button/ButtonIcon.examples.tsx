/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Pencil } from 'lucide-react';
import { Icon } from '../icon';
import { IconButton } from './index';
import buttonIconContractData from './ButtonIcon.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonIconContract = validateComponentContract(buttonIconContractData);

// The tooltip composes Tooltip; each choice is one of its placements.
const tooltipPlacements = Object.fromEntries(
  ['auto', 'top', 'bottom', 'left', 'right'].map((placement) => [
    placement,
    { placement },
  ]),
);

const playground: ContractPlaygroundOptions = {
  values: { label: 'Edit' },
  choices: { tooltip: tooltipPlacements },
};

function IconButtonExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={buttonIconContract}
      component="IconButton"
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <IconButton {...props}>
          <Icon icon={Pencil} />
        </IconButton>
      )}>
      {'<Icon icon={Pencil} />'}
    </ContractPlayground>
  );
}

const iconButtonExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  accessibility: buttonIconContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(buttonIconContract, playground),
  Example: IconButtonExample,
};

export default iconButtonExample;
