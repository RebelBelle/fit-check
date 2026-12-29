/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Button } from '../button';
import { Drawer, type DrawerProps } from './index';
import drawerContractData from './Drawer.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const drawerContract = validateComponentContract(drawerContractData);
const noop = () => {};

const playground: ContractPlaygroundOptions = {
  values: {
    onClose: noop,
    title: 'Edit Profile',
    footer: <Button onClick={noop}>Save Changes</Button>,
  },
  exclude: { label: 'Names a drawer only when it has no title.' },
  states: { closed: { props: { open: false } } },
};

function DrawerExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={drawerContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props, { setState }) => (
        <>
          <Button variant="secondary" onClick={() => setState('open')}>
            Open Drawer
          </Button>
          <Drawer
            {...(props as DrawerProps)}
            footer={
              <Button onClick={() => setState('closed')}>Save Changes</Button>
            }
            onClose={() => setState('closed')}
          />
        </>
      )}>
      Update your name, photo and contact details.
    </ContractPlayground>
  );
}

const drawerExample: ExampleModule = {
  title: drawerContract.name,
  description: drawerContract.purpose,
  stateCoverage: contractStateCoverage(drawerContract, playground),
  Example: DrawerExample,
};

export default drawerExample;
