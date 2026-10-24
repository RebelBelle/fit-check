/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Tabs, type TabsItem } from '../components/Tabs';
import { createCodeSample, Playground } from './Playground';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const label = 'Project sections';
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
  title: 'Tabs',
  description:
    'Organize related content into selectable sections with one panel visible at a time.',
  accessibility:
    'Use Left and Right Arrow keys to move between tabs. Home and End move to the first and last tab. Disabled tabs are skipped.',
  Example: TabsExample,
};

export default tabsExample;
