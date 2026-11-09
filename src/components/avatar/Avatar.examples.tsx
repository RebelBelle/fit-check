/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { UserRound } from 'lucide-react';
import { Icon } from '../icon';
import { Avatar, AvatarGroup, type AvatarGroupItem } from './index';
import { Dropdown, type DropdownItem } from '../dropdown';
import buttonContractData from '../button/Button.contract.json';
import avatarContractData from './Avatar.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const avatarContract = validateComponentContract(avatarContractData);
const buttonContract = validateComponentContract(buttonContractData);
const noop = () => {};

const portrait =
  'https://images.unsplash.com/photo-1555320818-21ebf0faf145?auto=format&fit=crop&w=128&h=128&q=80';
const brokenPortrait = 'data:image/png;base64,broken';

// Group members for each content state.
const groupAvatars: Record<string, AvatarGroupItem[]> = {
  image: [
    { name: 'Darth Vader' },
    { name: 'Jordan Lee', src: portrait },
    { name: 'Morgan Shah' },
    {
      name: 'Avery Chen',
      src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&h=128&q=80',
    },
  ],
  initials: [
    { name: 'Darth Vader' },
    { name: 'Jordan Lee' },
    { name: 'Morgan Shah' },
    { name: 'Avery Chen' },
  ],
  placeholder: [{}, {}, {}, {}],
  imageErrorFallback: [{ name: 'Jordan Lee', src: brokenPortrait }],
};

// Interaction comes from the Dropdown trigger button around the avatar, so
// its states belong to Button and preview on the wrapper.
const triggerStateClasses: Record<string, string | undefined> = {
  default: undefined,
  hover: 'avatar-trigger-preview-hover',
  focusVisible: 'avatar-trigger-preview-focus-visible',
  active: 'avatar-trigger-preview-active',
};
const menuLabel = (group: boolean, name: unknown) =>
  group ? 'Team Profiles' : `${String(name ?? 'Unknown person')} Profile`;
const profileActions = (group: boolean): DropdownItem[] => [
  {
    label: group ? 'View Team Profiles' : 'View Profile',
    icon: <Icon icon={UserRound} size="sm" />,
    onSelect: noop,
  },
];

const playground: ContractPlaygroundOptions = {
  exclude: {
    initials: 'Overrides generated initials; the Initials state shows them.',
  },
  states: {
    image: { props: { name: 'Jordan Lee', src: portrait } },
    initials: { props: { name: 'Darth Vader' } },
    placeholder: {},
    imageErrorFallback: { props: { name: 'Jordan Lee', src: brokenPortrait } },
  },
  compositions: [
    {
      key: 'group',
      legend: 'Group',
      code: (_, props) => ({
        component: 'AvatarGroup',
        props: `avatars={avatars} size="${String(props.size)}" maxVisible={3}`,
      }),
    },
    {
      key: 'interactive',
      legend: 'Interactive',
      parent: {
        contract: buttonContract,
        legend: 'Trigger State',
        states: ['default', 'hover', 'focusVisible', 'active'],
      },
      code: (inner) => ({
        component: 'Dropdown',
        props: `items={profileActions} label="Profile" triggerContent={${inner}}`,
      }),
    },
  ],
};

function AvatarExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={avatarContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props, { state, compositions, parentStates }) => {
        const avatar = compositions.group ? (
          <AvatarGroup
            avatars={groupAvatars[state]}
            maxVisible={3}
            size={props.size}
          />
        ) : (
          <Avatar {...props} />
        );
        return compositions.interactive ? (
          <div className={triggerStateClasses[parentStates.interactive]}>
            <Dropdown
              closeOnBlur={false}
              items={profileActions(compositions.group)}
              label={menuLabel(compositions.group, props.name)}
              triggerContent={avatar}
            />
          </div>
        ) : (
          avatar
        );
      }}
    />
  );
}

const avatarExample: ExampleModule = {
  title: avatarContract.name,
  description: avatarContract.purpose,
  stateCoverage: contractStateCoverage(avatarContract, playground),
  Example: AvatarExample,
};

export default avatarExample;
