import { forwardRef, type HTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Icon, type IconSource } from '../icon';
import './Spinner.scss';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Selects the spinner size, from the icon size scale. */
  size?: SpinnerSize;
  /** Accessible name that says what is loading. */
  label?: string;
  /** SVG icon component that rotates, in place of the default LoaderCircle. */
  icon?: IconSource;
};

// By default, the same LoaderCircle icon and loop as Button's loading spinner.
// Standing alone, it carries meaning, so the icon is labelled, not decorative.
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ size = 'md', label = 'Loading', icon, className, ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      className={className ? `spinner ${className}` : 'spinner'}
      {...props}>
      {/* A component default can't be written in the contract, so it is applied here. */}
      <Icon
        className="spinner-icon"
        icon={icon ?? LoaderCircle}
        label={label}
        size={size}
      />
    </span>
  ),
);

Spinner.displayName = 'Spinner';
