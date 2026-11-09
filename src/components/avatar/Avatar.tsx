import { useState, type CSSProperties } from 'react';
import { UserRound } from 'lucide-react';
import { Icon } from '../icon';
import './Avatar.scss';

export type AvatarSize = 'sm' | 'md' | 'lg';

export type AvatarProps = {
  name?: string;
  src?: string;
  initials?: string;
  size?: AvatarSize;
};

export type AvatarGroupItem = Omit<AvatarProps, 'size'>;

export type AvatarGroupProps = {
  avatars: AvatarGroupItem[];
  size?: AvatarSize;
  label?: string;
  maxVisible?: number;
};

function getTone(name: string) {
  return (
    Array.from(name).reduce((tone, character) => {
      return tone + character.charCodeAt(0);
    }, 0) % 4
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toLocaleUpperCase();
}

export function Avatar({ name, size = 'md', initials, src }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = Boolean(src && failedSrc !== src);
  const displayName = name?.trim();
  const label = displayName || 'Unknown person';

  return (
    <span
      aria-label={label}
      className={`avatar avatar-${size}`}
      data-placeholder={!showImage && !displayName ? '' : undefined}
      data-tone={getTone(label)}
      role="img">
      {showImage ? (
        <img
          alt=""
          decoding="async"
          loading="lazy"
          src={src}
          onError={() => setFailedSrc(src)}
        />
      ) : displayName ? (
        (initials ?? getInitials(displayName))
      ) : (
        <Icon icon={UserRound} size={size} />
      )}
    </span>
  );
}

export function AvatarGroup({
  avatars,
  size = 'md',
  label = 'People',
  maxVisible,
}: AvatarGroupProps) {
  const visibleLimit =
    maxVisible === undefined
      ? avatars.length
      : Math.max(0, Math.floor(maxVisible));
  const visibleAvatars = avatars.slice(0, visibleLimit);
  const overflowCount = avatars.length - visibleAvatars.length;

  return (
    <div
      aria-label={label}
      className={`avatar-group avatar-group-${size}`}
      role="group">
      {visibleAvatars.map((avatar, index) => (
        <span
          className="avatar-group-item"
          key={`${avatar.name}-${index}`}
          style={
            {
              '--avatar-index': index,
              zIndex: visibleAvatars.length - index,
            } as CSSProperties
          }>
          <Avatar {...avatar} size={size} />
        </span>
      ))}
      {overflowCount !== undefined && overflowCount > 0 && (
        <span
          aria-label={`${overflowCount} more ${overflowCount === 1 ? 'person' : 'people'}`}
          className="avatar-group-overflow"
          role="img"
          style={
            {
              '--avatar-index': visibleAvatars.length,
              zIndex: visibleAvatars.length + 1,
            } as CSSProperties
          }>
          +{overflowCount}
        </span>
      )}
    </div>
  );
}
