import { useState, type CSSProperties } from 'react';
import { UserRound } from 'lucide-react';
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
        <UserRound aria-hidden="true" />
      )}
    </span>
  );
}

export function AvatarGroup({
  avatars,
  size = 'md',
  label = 'People',
}: AvatarGroupProps) {
  return (
    <div
      aria-label={label}
      className={`avatar-group avatar-group-${size}`}
      role="group">
      {avatars.map((avatar, index) => (
        <span
          className="avatar-group-item"
          key={`${avatar.name}-${index}`}
          style={
            {
              '--avatar-index': index,
              zIndex: avatars.length - index,
            } as CSSProperties
          }>
          <Avatar {...avatar} size={size} />
        </span>
      ))}
    </div>
  );
}
