/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { ArrowRight, Heart } from 'lucide-react';
import { Button } from './index';
import { Icon } from '../icon';
import buttonContractData from './Button.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonContract = validateComponentContract(buttonContractData);

const playground: ContractPlaygroundOptions = {
  choices: {
    icon: {
      none: undefined,
      heart: <Icon icon={Heart} />,
      arrow: <Icon icon={ArrowRight} />,
    },
  },
  exclude: {
    href: 'Renders the same look as a link.',
    newTab: 'Needs href; changes where a link opens.',
    type: 'Native form behavior; it does not change how the button looks.',
  },
};

function ButtonExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={buttonContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <Button {...props} />}>
      Edit
    </ContractPlayground>
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  stateCoverage: contractStateCoverage(buttonContract, playground),
  Example: ButtonExample,
};

export default buttonExample;
