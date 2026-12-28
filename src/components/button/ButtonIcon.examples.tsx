/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Copy } from 'lucide-react';
import { Icon } from '../icon';
import { ButtonIcon } from './index';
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
  values: { label: 'Copy' },
  choices: { tooltip: tooltipPlacements },
  choiceLegends: { tooltip: 'Tooltip Placement' },
  exclude: {
    href: 'Renders the same look as a link.',
    newTab: 'Changes where a link opens and its name, not its look.',
    type: 'Native form behavior; it does not change how the button looks.',
  },
};

function ButtonIconExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={buttonIconContract}
      component="ButtonIcon"
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <ButtonIcon {...props}>
          <Icon icon={Copy} />
        </ButtonIcon>
      )}>
      {'<Icon icon={Copy} />'}
    </ContractPlayground>
  );
}

const buttonIconExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  stateCoverage: contractStateCoverage(buttonIconContract, playground),
  Example: ButtonIconExample,
};

export default buttonIconExample;
