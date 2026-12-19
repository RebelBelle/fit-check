import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import './Badge.scss';

export type BadgeVariant = 'neutral' | 'accent' | 'outline';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Selects the pill style: gray fill, accent fill, or a gray outline. */
  variant?: BadgeVariant;
  /** The label, one or two words. */
  children: ReactNode;
};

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
      {children}
    </span>
  ),
);

Badge.displayName = 'Badge';
