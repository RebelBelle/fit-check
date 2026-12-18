/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import linkContractData from './Link.contract.json';
import { Link, type LinkProps } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const linkContract = validateComponentContract(linkContractData);

// Points at the Button page, so following the link stays in these docs.
const playground: ContractPlaygroundOptions = {
  values: { href: '#button' },
};
const text = 'Button Guidelines';

function LinkExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={linkContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <Link {...(props as Omit<LinkProps, 'children'>)}>{text}</Link>
      )}>
      {text}
    </ContractPlayground>
  );
}

const linkExample: ExampleModule = {
  title: linkContract.name,
  description: linkContract.purpose,
  stateCoverage: contractStateCoverage(linkContract, playground),
  Example: LinkExample,
};

export default linkExample;
