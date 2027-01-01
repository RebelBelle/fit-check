/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { LogOut, Settings, UserRound } from 'lucide-react';
import headerContractData from './Header.contract.json';
import { Header, type HeaderLink, type HeaderProps } from './index';
import { Avatar } from '../avatar';
import { Dropdown } from '../dropdown';
import { Icon } from '../icon';
import { Link } from '../link';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const headerContract = validateComponentContract(headerContractData);

// Links point at this page, so following one stays in these docs.
const links: HeaderLink[] = [
  { label: 'Projects', href: '#header', current: true },
  { label: 'Reports', href: '#header' },
  { label: 'Settings', href: '#header' },
];

const account = (
  <Dropdown
    label="Account"
    triggerContent={<Avatar name="Sam Rivera" size="sm" />}
    items={[
      { label: 'Profile', icon: <Icon icon={UserRound} size="sm" /> },
      { label: 'Preferences', icon: <Icon icon={Settings} size="sm" /> },
      { label: 'Sign Out', icon: <Icon icon={LogOut} size="sm" /> },
    ]}
  />
);

const playground: ContractPlaygroundOptions = {
  values: { brand: <Link href="#header">Acme</Link> },
  contentStates: {
    links: { legend: 'Links', props: { links } },
    account: { legend: 'Account Menu', props: { actions: account } },
  },
  exclude: {
    label:
      'Names the landmark for assistive technology; it does not change the preview.',
  },
};

function HeaderExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={headerContract}
      theme={theme}
      {...playground}
      render={(props) => <Header {...(props as HeaderProps)} />}
    />
  );
}

const headerExample: ExampleModule = {
  title: headerContract.name,
  description: headerContract.purpose,
  stateCoverage: contractStateCoverage(headerContract, playground),
  Example: HeaderExample,
};

export default headerExample;
