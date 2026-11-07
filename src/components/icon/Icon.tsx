import type { ComponentType, SVGProps } from 'react';
import './Icon.scss';

export type IconSource = ComponentType<SVGProps<SVGSVGElement>>;

export interface IconProps extends Omit<
  SVGProps<SVGSVGElement>,
  'children' | 'ref'
> {
  icon: IconSource;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function Icon({
  icon: IconComponent,
  size = 'md',
  label,
  className,
  ...props
}: IconProps) {
  return (
    <IconComponent
      {...props}
      className={
        className ? `icon icon-${size} ${className}` : `icon icon-${size}`
      }
      aria-hidden={label ? undefined : true}
      aria-label={label}
      focusable="false"
      role={label ? 'img' : undefined}
    />
  );
}
