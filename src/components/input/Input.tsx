import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Icon, type IconSource } from '../icon';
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
  /** Decorative icon inside the start of the field. Never a button. */
  startIcon?: IconSource;
  /** One Button Icon or Icon shown inside the end of the field. */
  endElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      size = 'md',
      hint,
      error,
      startIcon,
      endElement,
      id,
      required,
      className,
      ...props
    },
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
        {/* Always wrapped, so adding an element never remounts the input. */}
        <div className="form-input-wrap">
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
          {startIcon && (
            <span className="form-input-start">
              <Icon icon={startIcon} />
            </span>
          )}
          {endElement ? (
            // A fieldset, so disabling the field also disables its button.
            <fieldset className="form-input-end" disabled={props.disabled}>
              {endElement}
            </fieldset>
          ) : null}
        </div>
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
