import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CircleSmall } from 'lucide-react';
import { Icon } from '../icon';
import './Badge.scss';

export type BadgeVariant =
  'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'error';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Selects the tone: a gray or accent pill, or a status dot before the label. */
  variant?: BadgeVariant;
  /** The label, one or two words. */
  children: ReactNode;
};

// Neutral and accent only add color; the status variants add a dot.
const hasDot = (variant: BadgeVariant) =>
  variant !== 'neutral' && variant !== 'accent';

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
      {/* Decorative: the label alone carries the status. */}
      {hasDot(variant) && (
        <Icon className="badge-dot" icon={CircleSmall} size="sm" />
      )}
      {children}
    </span>
  ),
);

Badge.displayName = 'Badge';
