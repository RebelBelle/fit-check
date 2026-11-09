/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Tabs, type TabsItem } from './index';
import tabsContractData from './Tabs.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const tabsContract = validateComponentContract(tabsContractData);

const items: TabsItem[] = [
  {
    value: 'overview',
    label: 'Overview',
    content: <p>Review the project status and recent activity.</p>,
  },
  {
    value: 'files',
    label: 'Files',
    content: <p>Browse the files shared with this project.</p>,
  },
  {
    value: 'activity',
    label: 'Activity',
    content: <p>See updates from everyone working on this project.</p>,
    disabled: true,
  },
];

const playground: ContractPlaygroundOptions = {
  values: { label: 'Project Sections', items, defaultValue: items[0].value },
  exclude: {
    value:
      'Controlled alternative to defaultValue; selecting a tab changes it.',
  },
  interactionStates: [
    'selected',
    'unselected',
    'hover',
    'disabled',
    'focusVisible',
  ],
};

function TabsExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={tabsContract}
      theme={theme}
      {...playground}
      render={(props) => <Tabs {...props} />}
    />
  );
}

const tabsExample: ExampleModule = {
  title: tabsContract.name,
  description: tabsContract.purpose,
  accessibility: tabsContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(tabsContract, playground),
  Example: TabsExample,
};

export default tabsExample;
