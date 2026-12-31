/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import listContractData from './List.contract.json';
import { Utensils } from 'lucide-react';
import { List, type ListItem, type ListProps } from './index';
import { Icon } from '../icon';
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

const playground: ContractPlaygroundOptions = {
  values: { items },
  contentStates: {
    highlight: {
      legend: 'Highlighted Row',
      props: {
        items: items.map((item, index) =>
          index === 0 ? { ...item, highlighted: true } : item,
        ),
      },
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
