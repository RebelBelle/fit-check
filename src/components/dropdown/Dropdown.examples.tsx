/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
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
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const noop = () => {};
const dropdownContract = validateComponentContract(dropdownContractData);
const triggers = getContractVariantOptions<'button' | 'icon'>(
  dropdownContract,
  'trigger',
);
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

function DropdownExample({ theme }: { theme: ProductTheme }) {
  const [trigger, setTrigger] = useState<'button' | 'icon'>('button');
  const [avatarTrigger, setAvatarTrigger] = useState(false);
  const [submenu, setSubmenu] = useState<'no' | 'yes'>('yes');
  const [icons, setIcons] = useState<'no' | 'yes'>('yes');
  const visibleItems =
    submenu === 'yes' ? items : items.filter((item) => !item.submenu);

  return (
    <Playground
      layout="centered"
      label="Interactive Dropdown Example"
      theme={theme}
      preview={
        <Dropdown
          items={visibleItems}
          trigger={trigger}
          showIcons={icons === 'yes'}
          triggerContent={
            avatarTrigger ? <Avatar name="Darth Vader" size="md" /> : undefined
          }
          label={avatarTrigger ? 'Darth Vader Profile' : 'Actions'}
          closeOnBlur={false}
        />
      }
      inspector={
        <div onPointerDown={(event) => event.stopPropagation()}>
          <SegmentedControl
            legend="Trigger"
            options={triggers}
            value={trigger}
            onChange={setTrigger}
          />
          <SegmentedControl
            legend="Avatar Trigger"
            options={['no', 'yes'] as const}
            value={avatarTrigger ? 'yes' : 'no'}
            onChange={(value) => setAvatarTrigger(value === 'yes')}
          />
          <SegmentedControl
            legend="Submenu"
            options={['no', 'yes'] as const}
            value={submenu}
            onChange={setSubmenu}
          />
          <SegmentedControl
            legend="Show Icons"
            options={['no', 'yes'] as const}
            value={icons}
            onChange={setIcons}
          />
        </div>
      }
      code={createCodeSample(
        'Dropdown',
        `items={items}${trigger === 'icon' ? ' trigger="icon"' : ''}${avatarTrigger ? ' label="Darth Vader Profile" triggerContent={<Avatar name="Darth Vader" />}' : ''}${icons === 'no' ? ' showIcons={false}' : ''} closeOnBlur={false}`,
      )}
    />
  );
}

const dropdownExample: ExampleModule = {
  title: dropdownContract.name,
  description: dropdownContract.purpose,
  accessibility: dropdownContract.a11y.join(' '),
  stateCoverage: {
    controls: [],
    interactionDrivenStates: ['closed', 'open', 'submenuOpen'],
  },
  Example: DropdownExample,
};

export default dropdownExample;
