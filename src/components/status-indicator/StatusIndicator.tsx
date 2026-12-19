import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CircleSmall } from 'lucide-react';
import { Icon } from '../icon';
import './StatusIndicator.scss';

export type StatusIndicatorVariant = 'info' | 'success' | 'warning' | 'error';

export type StatusIndicatorProps = HTMLAttributes<HTMLSpanElement> & {
  /** Selects the status the dot shows. */
  variant?: StatusIndicatorVariant;
  /** The status label, one or two words. */
  children: ReactNode;
};

// The dot is decorative: the label alone carries the status.
export const StatusIndicator = forwardRef<
  HTMLSpanElement,
  StatusIndicatorProps
>(({ variant = 'info', children, className, ...props }, ref) => (
  <span
    ref={ref}
    className={
      className
        ? `status-indicator status-indicator-${variant} ${className}`
        : `status-indicator status-indicator-${variant}`
    }
    data-variant={variant}
    {...props}>
    <Icon className="status-indicator-dot" icon={CircleSmall} size="sm" />
    {children}
  </span>
));

StatusIndicator.displayName = 'StatusIndicator';
