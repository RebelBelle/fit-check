/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Avatar } from '../avatar';
import dropdownContractData from './Dropdown.contract.json';
import {
  Archive,
  Copy,
  FilePenLine,
  Folder,
  FolderPlus,
  Trash2,
} from 'lucide-react';
import { Icon } from '../icon';
import { Dropdown, type DropdownItem } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const noop = () => {};
const dropdownContract = validateComponentContract(dropdownContractData);
const items: DropdownItem[] = [
  {
    label: 'Edit',
    icon: <Icon icon={FilePenLine} size="sm" />,
    onSelect: noop,
  },
  {
    label: 'Duplicate',
    icon: <Icon icon={Copy} size="sm" />,
    onSelect: noop,
  },
  {
    label: 'Archive',
    icon: <Icon icon={Archive} size="sm" />,
    onSelect: noop,
  },
  {
    label: 'Move to Group',
    icon: <Icon icon={Folder} size="sm" />,
    submenu: [
      {
        label: 'New Group…',
        icon: <Icon icon={FolderPlus} size="sm" />,
        onSelect: noop,
      },
    ],
  },
  {
    label: 'Delete',
    icon: <Icon icon={Trash2} size="sm" />,
    onSelect: noop,
    variant: 'danger',
  },
];

// Choices for the items prop and the trigger content slot.
const itemChoices = {
  'with submenu': items,
  'without submenu': items.filter((item) => !item.submenu),
};
const triggerContentChoices = {
  text: undefined,
  avatar: <Avatar name="Darth Vader" size="md" />,
};

const playground: ContractPlaygroundOptions = {
  values: (values) => ({
    label: values.triggerContent ? 'Darth Vader Profile' : 'Actions',
    closeOnBlur: false,
  }),
  choices: { items: itemChoices, triggerContent: triggerContentChoices },
  interactionStates: ['closed', 'open', 'submenuOpen'],
};

function DropdownExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={dropdownContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <Dropdown {...props} />}
    />
  );
}

const dropdownExample: ExampleModule = {
  title: dropdownContract.name,
  description: dropdownContract.purpose,
  accessibility: dropdownContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(dropdownContract, playground),
  Example: DropdownExample,
};

export default dropdownExample;
