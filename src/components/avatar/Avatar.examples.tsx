/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { Icon } from '../icon';
import {
  Avatar,
  AvatarGroup,
  type AvatarGroupItem,
  type AvatarSize,
} from './index';
import { Dropdown, type DropdownItem } from '../dropdown';
import buttonContractData from '../button/Button.contract.json';
import avatarContractData from './Avatar.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  getContractStateOptions,
  getContractVariantOptions,
} from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const avatarContract = validateComponentContract(avatarContractData);
const buttonContract = validateComponentContract(buttonContractData);
const noop = () => {};

type AvatarContent =
  'initials' | 'image' | 'placeholder' | 'imageErrorFallback';
const avatarContentOptions = getContractStateOptions(avatarContract, [
  'initials',
  'image',
  'placeholder',
  'imageErrorFallback',
]) as readonly AvatarContent[];
const avatarInteractiveStateIds = [
  'default',
  'hover',
  'focusVisible',
  'active',
] as const;
const avatarInteractiveStates = getContractStateOptions(
  buttonContract,
  avatarInteractiveStateIds,
);
type AvatarInteractiveState = (typeof avatarInteractiveStates)[number];
const avatarTriggerStateClassNames: Record<
  AvatarInteractiveState,
  string | undefined
> = {
  default: undefined,
  hover: 'avatar-trigger-preview-hover',
  focusVisible: 'avatar-trigger-preview-focus-visible',
  active: 'avatar-trigger-preview-active',
};
const avatarSizes = getContractVariantOptions<AvatarSize>(
  avatarContract,
  'size',
);

const portrait =
  'https://images.unsplash.com/photo-1555320818-21ebf0faf145?auto=format&fit=crop&w=128&h=128&q=80';
const brokenPortrait = 'data:image/png;base64,broken';
const groupAvatars: AvatarGroupItem[] = [
  { name: 'Darth Vader' },
  { name: 'Jordan Lee', src: portrait },
  { name: 'Morgan Shah' },
  {
    name: 'Avery Chen',
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&h=128&q=80',
  },
];
const initialsAvatars: AvatarGroupItem[] = groupAvatars.map(({ name }) => ({
  name,
}));
const placeholderAvatars: AvatarGroupItem[] = groupAvatars.map(() => ({}));
const fallbackAvatars: AvatarGroupItem[] = [
  { name: 'Jordan Lee', src: brokenPortrait },
];

function AvatarExample({ theme }: { theme: ProductTheme }) {
  const [content, setContent] = useState<AvatarContent>('initials');
  const [triggerState, setTriggerState] =
    useState<AvatarInteractiveState>('default');
  const [group, setGroup] = useState<'no' | 'yes'>('no');
  const [interactive, setInteractive] = useState<'no' | 'yes'>('no');
  const [size, setSize] = useState<AvatarSize>('md');
  const isImage = content === 'image';
  const isImageErrorFallback = content === 'imageErrorFallback';
  const isPlaceholder = content === 'placeholder';
  const isGroup = group === 'yes';
  const personName = isPlaceholder
    ? 'Unknown person'
    : isImage || isImageErrorFallback
      ? 'Jordan Lee'
      : 'Darth Vader';
  const contentAvatars =
    content === 'initials'
      ? initialsAvatars
      : content === 'image'
        ? groupAvatars
        : content === 'imageErrorFallback'
          ? fallbackAvatars
          : placeholderAvatars;
  const menuLabel = isGroup ? 'Team Profiles' : `${personName} Profile`;
  const profileActions: DropdownItem[] = [
    {
      label: isGroup ? 'View Team Profiles' : 'View Profile',
      icon: <Icon icon={UserRound} size="sm" />,
      onSelect: noop,
    },
  ];
  const avatarContentPreview = isGroup ? (
    <AvatarGroup avatars={contentAvatars} size={size} maxVisible={3} />
  ) : isImage || isImageErrorFallback ? (
    <Avatar
      name="Jordan Lee"
      src={isImageErrorFallback ? brokenPortrait : portrait}
      size={size}
    />
  ) : isPlaceholder ? (
    <Avatar size={size} />
  ) : (
    <Avatar name="Darth Vader" size={size} />
  );
  const isInteractive = interactive === 'yes';

  return (
    <Playground
      layout="centered"
      label="Interactive Avatar Example"
      theme={theme}
      preview={
        <div
          className={[
            isInteractive && avatarTriggerStateClassNames[triggerState],
          ]
            .filter(Boolean)
            .join(' ')}>
          {isInteractive ? (
            <Dropdown
              items={profileActions}
              label={menuLabel}
              triggerContent={avatarContentPreview}
              closeOnBlur={false}
            />
          ) : (
            avatarContentPreview
          )}
        </div>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Content"
            options={avatarContentOptions}
            value={content}
            onChange={setContent}
          />
          {isInteractive && (
            <SegmentedControl
              legend="Trigger State"
              options={avatarInteractiveStates}
              value={triggerState}
              onChange={setTriggerState}
            />
          )}
          <SegmentedControl
            legend="Interactive"
            options={['no', 'yes'] as const}
            value={interactive}
            onChange={setInteractive}
          />
          <SegmentedControl
            legend="Group"
            options={['no', 'yes'] as const}
            value={group}
            onChange={setGroup}
          />
          <SegmentedControl
            legend="Size"
            options={avatarSizes}
            value={size}
            onChange={setSize}
          />
        </>
      }
      code={
        isInteractive
          ? createCodeSample(
              'Dropdown',
              `items={profileActions} label="${menuLabel}" triggerContent={${isGroup ? ` <AvatarGroup avatars={${content === 'placeholder' ? 'placeholderAvatars' : content === 'image' ? 'groupAvatars' : content === 'imageErrorFallback' ? 'fallbackAvatars' : 'initialsAvatars'} size="${size}" />` : ` <Avatar name="${personName}" size="${size}" />`}}`,
            )
          : isGroup
            ? createCodeSample(
                'AvatarGroup',
                `avatars={${content === 'placeholder' ? 'placeholderAvatars' : content === 'image' ? 'groupAvatars' : content === 'imageErrorFallback' ? 'fallbackAvatars' : 'initialsAvatars'}} size="${size}" maxVisible={3}`,
              )
            : isImage
              ? createCodeSample(
                  'Avatar',
                  `name="Jordan Lee" src={portrait} size="${size}"`,
                )
              : isImageErrorFallback
                ? createCodeSample(
                    'Avatar',
                    `name="Jordan Lee" src={brokenPortrait} size="${size}"`,
                  )
                : isPlaceholder
                  ? createCodeSample('Avatar', `size="${size}"`)
                  : createCodeSample(
                      'Avatar',
                      `name="Darth Vader" size="${size}"`,
                    )
      }
    />
  );
}

const avatarExample: ExampleModule = {
  title: avatarContract.name,
  description: avatarContract.purpose,
  stateCoverage: {
    controls: [
      {
        legend: 'Content',
        options: ['initials', 'image', 'placeholder', 'imageErrorFallback'],
      },
    ],
    composition: {
      contract: buttonContract,
      states: ['default', 'hover', 'focusVisible', 'active'],
    },
  },
  Example: AvatarExample,
};

export default avatarExample;
