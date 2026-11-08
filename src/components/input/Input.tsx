import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import './Input.scss';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> {
  label: ReactNode;
  size?: InputSize;
  hint?: ReactNode;
  error?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, size = 'md', hint, error, id, required, className, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const message = error || hint;

    return (
      <div
        className={className ? `form-group ${className}` : 'form-group'}
        data-size={size}>
        <label
          className="form-label"
          data-required={required || undefined}
          htmlFor={inputId}>
          {label}
        </label>
        <input
          {...props}
          ref={ref}
          id={inputId}
          className="form-input"
          data-size={size}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
        />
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

Input.displayName = 'Input';
