import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CircleSmall } from 'lucide-react';
import { Icon } from '../icon';
import './Badge.scss';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Selects the tone of the dot before the label. */
  variant?: BadgeVariant;
  /** The label, one or two words. */
  children: ReactNode;
};

// The dot is decorative: the label alone carries the status.
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'neutral', children, className, ...props }, ref) => (
    <span
      ref={ref}
      className={
        className
          ? `badge badge-${variant} ${className}`
          : `badge badge-${variant}`
      }
      data-variant={variant}
      {...props}>
      <Icon className="badge-dot" icon={CircleSmall} size="sm" />
      {children}
    </span>
  ),
);

Badge.displayName = 'Badge';
