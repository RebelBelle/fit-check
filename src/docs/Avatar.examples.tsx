/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  type AvatarGroupItem,
  type AvatarSize,
} from '../components/Avatar';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type AvatarContent = 'initials' | 'image' | 'placeholder';

const portrait =
  'https://images.unsplash.com/photo-1555320818-21ebf0faf145?auto=format&fit=crop&w=128&h=128&q=80';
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

function AvatarExample({ theme }: { theme: ProductTheme }) {
  const [content, setContent] = useState<AvatarContent>('initials');
  const [group, setGroup] = useState<'no' | 'yes'>('no');
  const [size, setSize] = useState<AvatarSize>('md');
  const isImage = content === 'image';
  const isPlaceholder = content === 'placeholder';
  const isGroup = group === 'yes';
  const contentAvatars =
    content === 'initials'
      ? initialsAvatars
      : content === 'image'
        ? groupAvatars
        : placeholderAvatars;

  return (
    <Playground
      label="Interactive Avatar example"
      theme={theme}
      preview={
        isGroup ? (
          <AvatarGroup avatars={contentAvatars} size={size} />
        ) : isImage ? (
          <Avatar name="Jordan Lee" src={portrait} size={size} />
        ) : isPlaceholder ? (
          <Avatar size={size} />
        ) : (
          <Avatar name="Darth Vader" size={size} />
        )
      }
      inspector={
        <>
          <SegmentedControl
            legend="Content"
            options={['initials', 'image', 'placeholder'] as const}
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
            options={['sm', 'md', 'lg'] as const}
            value={size}
            onChange={setSize}
          />
        </>
      }
      code={
        isGroup
          ? {
              component: 'AvatarGroup',
              props: `avatars={${content === 'placeholder' ? 'placeholderAvatars' : content === 'image' ? 'groupAvatars' : 'initialsAvatars'}} size="${size}"`,
            }
          : isImage
            ? {
                component: 'Avatar',
                props: `name="Jordan Lee" src={portrait} size="${size}"`,
              }
            : isPlaceholder
              ? {
                  component: 'Avatar',
                  props: `size="${size}"`,
                }
              : {
                  component: 'Avatar',
                  props: `name="Darth Vader" size="${size}"`,
                }
      }
    />
  );
}

const avatarExample: ExampleModule = {
  title: 'Avatar',
  description:
    'A compact representation of a person or entity using initials or a profile image.',
  accessibility:
    "Each avatar exposes the person's name to assistive technology. Grouped avatars respect reduced-motion preferences.",
  Example: AvatarExample,
};

export default avatarExample;
