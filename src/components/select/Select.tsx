import {
  forwardRef,
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { Icon } from '../icon';
import '../input/Input.scss';
import './Select.scss';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'size'
> {
  label: ReactNode;
  size?: SelectSize;
  hint?: ReactNode;
  error?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      size = 'md',
      hint,
      error,
      id,
      required,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const messageId = `${selectId}-message`;
    const message = error || hint;

    return (
      <div
        className={className ? `form-group ${className}` : 'form-group'}
        data-size={size}>
        <label
          className="form-label"
          data-required={required || undefined}
          htmlFor={selectId}>
          {label}
        </label>
        <span className="form-select-wrap">
          <select
            {...props}
            ref={ref}
            id={selectId}
            className="form-input form-select"
            data-size={size}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}>
            {children}
          </select>
          <Icon className="form-select-caret" icon={ChevronDown} size="sm" />
        </span>
        <div
          id={messageId}
          className={error ? 'form-message is-error' : 'form-message'}
          aria-live="polite">
          {message}
        </div>
      </div>
    );
  },
);

Select.displayName = 'Select';
