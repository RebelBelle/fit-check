import { forwardRef, type HTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Icon } from '../icon';
import './Spinner.scss';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Selects the spinner size, from the icon size scale. */
  size?: SpinnerSize;
  /** Accessible name that says what is loading. */
  label?: string;
};

// The same LoaderCircle icon and loop as Button's loading spinner. Standing
// alone, it carries meaning, so the icon is labelled instead of decorative.
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ size = 'md', label = 'Loading', className, ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      className={className ? `spinner ${className}` : 'spinner'}
      {...props}>
      <Icon
        className="spinner-icon"
        icon={LoaderCircle}
        label={label}
        size={size}
      />
    </span>
  ),
);

Spinner.displayName = 'Spinner';
