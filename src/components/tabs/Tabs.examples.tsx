/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Tabs, type TabsItem } from './index';
import tabsContractData from './Tabs.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const tabsContract = validateComponentContract(tabsContractData);

const label = 'Project Sections';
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

function TabsExample({ theme }: { theme: ProductTheme }) {
  return (
    <Playground
      label="Interactive Tabs Example"
      theme={theme}
      preview={
        <Tabs label={label} items={items} defaultValue={items[0]?.value} />
      }
      inspector={
        <p>Use the tab keys or select a section to change the content.</p>
      }
      code={createCodeSample(
        'Tabs',
        'label={label} items={items} defaultValue={items[0].value}',
      )}
    />
  );
}

const tabsExample: ExampleModule = {
  title: tabsContract.name,
  description: tabsContract.purpose,
  accessibility: tabsContract.a11y.join(' '),
  stateCoverage: {
    controls: [],
    interactionDrivenStates: [
      'selected',
      'unselected',
      'disabled',
      'focusVisible',
    ],
  },
  Example: TabsExample,
};

export default tabsExample;
