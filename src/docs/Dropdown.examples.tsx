/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import {
  Archive,
  Copy,
  FilePenLine,
  Folder,
  FolderPlus,
  Trash2,
} from 'lucide-react';
import { Dropdown, type DropdownItem } from '../components/Dropdown';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const noop = () => {};
const items: DropdownItem[] = [
  {
    label: 'Edit',
    icon: <FilePenLine />,
    onSelect: noop,
  },
  {
    label: 'Duplicate',
    icon: <Copy />,
    onSelect: noop,
  },
  {
    label: 'Archive',
    icon: <Archive />,
    onSelect: noop,
  },
  {
    label: 'Move to Group',
    icon: <Folder />,
    submenu: [{ label: 'New Group…', icon: <FolderPlus />, onSelect: noop }],
  },
  {
    label: 'Delete',
    icon: <Trash2 />,
    onSelect: noop,
    variant: 'danger',
  },
];

function DropdownExample({ theme }: { theme: ProductTheme }) {
  const [trigger, setTrigger] = useState<'button' | 'icon' | 'avatar'>(
    'button',
  );
  const [submenu, setSubmenu] = useState<'no' | 'yes'>('yes');
  const [icons, setIcons] = useState<'no' | 'yes'>('yes');
  const visibleItems =
    submenu === 'yes' ? items : items.filter((item) => !item.submenu);

  return (
    <Playground
      label="Interactive Dropdown example"
      theme={theme}
      preview={
        <Dropdown
          items={visibleItems}
          trigger={trigger === 'avatar' ? 'button' : trigger}
          showIcons={icons === 'yes'}
          triggerContent={
            trigger === 'avatar' ? (
              <Avatar name="Darth Vader" size="md" />
            ) : undefined
          }
          label={trigger === 'avatar' ? 'Darth Vader profile' : 'Actions'}
          closeOnBlur={false}
        />
      }
      inspector={
        <div onPointerDown={(event) => event.stopPropagation()}>
          <SegmentedControl
            legend="Trigger"
            options={['button', 'icon', 'avatar'] as const}
            value={trigger}
            onChange={setTrigger}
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
        `items={items}${trigger === 'icon' ? ' trigger="icon"' : ''}${trigger === 'avatar' ? ' label="Darth Vader profile" triggerContent={<Avatar name="Darth Vader" />}' : ''}${icons === 'no' ? ' showIcons={false}' : ''} closeOnBlur={false}`,
      )}
    />
  );
}

const dropdownExample: ExampleModule = {
  title: 'Dropdown',
  description:
    'A menu of clickable actions or options that users can select to perform an action or make a choice.',
  accessibility:
    'Use arrow keys, Home, or End to move between actions. Press ArrowRight to open a submenu, ArrowLeft or Escape to return to its parent, and Escape again to close the menu.',
  Example: DropdownExample,
};

export default dropdownExample;
