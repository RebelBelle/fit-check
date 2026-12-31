/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import listContractData from './List.contract.json';
import {
  CloudUpload,
  Images,
  Pencil,
  ShieldCheck,
  Trash2,
  Utensils,
} from 'lucide-react';
import { List, type ListItem, type ListProps } from './index';
import { Icon } from '../icon';
import { Dropdown, type DropdownItem } from '../dropdown';
import { StatusIndicator } from '../status-indicator';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const listContract = validateComponentContract(listContractData);

const items: ListItem[] = [
  {
    id: 'breakfast',
    title: 'Chicken Kibble',
    description: 'Today, 8:10 AM',
    start: <Icon icon={Utensils} />,
    end: <StatusIndicator variant="success">Loved It</StatusIndicator>,
  },
  {
    id: 'dinner',
    title: 'Salmon Treats',
    description: 'Yesterday, 6:40 PM',
    start: <Icon icon={Utensils} />,
    end: <StatusIndicator variant="warning">Neutral</StatusIndicator>,
  },
  {
    id: 'lunch',
    title: 'Beef Pâté',
    description: 'Monday, 12:15 PM',
    start: <Icon icon={Utensils} />,
    end: <StatusIndicator variant="success">Loved It</StatusIndicator>,
  },
];

const featureItems: ListItem[] = [
  {
    id: 'backup',
    title: 'Automatic Backup',
    description: 'Every photo is saved the moment you take it',
    start: <Icon icon={CloudUpload} size="lg" />,
  },
  {
    id: 'albums',
    title: 'Shared Albums',
    description: 'Collect the whole trip in one place, from everyone',
    start: <Icon icon={Images} size="lg" />,
  },
  {
    id: 'privacy',
    title: 'Private by Default',
    description: 'Only the people you invite can see your pictures',
    start: <Icon icon={ShieldCheck} size="lg" />,
  },
];

const itemsFor = (values: Readonly<Record<string, unknown>>): ListItem[] =>
  (values.items as ListItem[] | undefined) ??
  (values.variant === 'feature' ? featureItems : items);

// Example destinations stay on this page
const rowLink = '#list';

const rowActions: DropdownItem[] = [
  { label: 'Edit', icon: <Icon icon={Pencil} /> },
  { label: 'Delete', icon: <Icon icon={Trash2} />, variant: 'danger' },
];

const playground: ContractPlaygroundOptions = {
  values: (values) => ({ items: itemsFor(values) }),
  initial: { clickable: false },
  contentStates: {
    highlight: {
      legend: 'Highlighted Row',
      props: (values) => ({
        items: itemsFor(values).map((item, index) =>
          index === 0 ? { ...item, highlighted: true } : item,
        ),
      }),
    },
    clickable: {
      legend: 'Clickable Rows',
      props: (values) => ({
        items: itemsFor(values).map((item) => ({
          ...item,
          href: rowLink,
          // A menu beside the row link, on the plain list only
          end: item.end && (
            <>
              {item.end}
              <Dropdown
                items={rowActions}
                label={`Actions for ${item.title}`}
                trigger="icon"
              />
            </>
          ),
        })),
      }),
    },
  },
};

function ListExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={listContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <List {...(props as ListProps)} />}
    />
  );
}

const listExample: ExampleModule = {
  title: listContract.name,
  description: listContract.purpose,
  stateCoverage: contractStateCoverage(listContract, playground),
  Example: ListExample,
};

export default listExample;
