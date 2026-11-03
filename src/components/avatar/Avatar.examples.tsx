/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  type AvatarGroupItem,
  type AvatarSize,
} from './index';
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

type AvatarContent =
  'initials' | 'image' | 'placeholder' | 'imageErrorFallback' | 'hover';
const avatarContentStates = getContractStateOptions(avatarContract, [
  'initials',
  'image',
  'placeholder',
  'imageErrorFallback',
  'hover',
]) as readonly AvatarContent[];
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
  const [group, setGroup] = useState<'no' | 'yes'>('no');
  const [size, setSize] = useState<AvatarSize>('md');
  const isImage = content === 'image';
  const isImageErrorFallback = content === 'imageErrorFallback';
  const isPlaceholder = content === 'placeholder';
  const isGroup = group === 'yes';
  const contentAvatars =
    content === 'initials' || content === 'hover'
      ? initialsAvatars
      : content === 'image'
        ? groupAvatars
        : content === 'imageErrorFallback'
          ? fallbackAvatars
          : placeholderAvatars;

  return (
    <Playground
      label="Interactive Avatar example"
      theme={theme}
      preview={
        isGroup ? (
          <AvatarGroup avatars={contentAvatars} size={size} />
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
        )
      }
      inspector={
        <>
          <SegmentedControl
            legend="State"
            options={avatarContentStates}
            value={content}
            onChange={setContent}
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
          <p>Hover the avatar to see its hover state.</p>
        </>
      }
      code={
        isGroup
          ? createCodeSample(
              'AvatarGroup',
              `avatars={${content === 'placeholder' ? 'placeholderAvatars' : content === 'image' ? 'groupAvatars' : content === 'imageErrorFallback' ? 'fallbackAvatars' : 'initialsAvatars'}} size="${size}"`,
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
  Example: AvatarExample,
};

export default avatarExample;
