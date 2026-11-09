import { use, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { CheckboxGroupContext } from '../checkbox-group/CheckboxGroup';
import '../input/Input.scss';
import './Checkbox.scss';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value'
> {
  label: ReactNode;
  value?: string;
  size?: CheckboxSize;
  hint?: ReactNode;
  error?: ReactNode;
}

export function Checkbox({
  label,
  value,
  size = 'md',
  hint,
  error,
  id,
  disabled,
  checked,
  defaultChecked,
  onChange,
  className,
  ...props
}: CheckboxProps) {
  const group = use(CheckboxGroupContext);
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const messageId = `${checkboxId}-message`;
  const message = error || hint;
  const effectiveSize = group?.size ?? size;

  if (group && value === undefined) {
    throw new Error('Checkbox inside CheckboxGroup requires a value prop.');
  }

  const handleChange: CheckboxProps['onChange'] = (event) => {
    if (group && value !== undefined) {
      group.toggle(value, event.currentTarget.checked);
    }
    onChange?.(event);
  };

  return (
    <div
      className={
        className
          ? `form-group form-check ${className}`
          : 'form-group form-check'
      }
      data-size={effectiveSize}>
      <label className="form-label form-check-label" htmlFor={checkboxId}>
        <span className="form-check-control" data-size={effectiveSize}>
          <input
            {...props}
            id={checkboxId}
            className="form-check-input"
            type="checkbox"
            name={group?.name ?? props.name}
            value={value}
            checked={group ? group.value.includes(value!) : checked}
            defaultChecked={group ? undefined : defaultChecked}
            disabled={disabled || group?.disabled}
            required={
              group
                ? group.required && group.value.length === 0
                : props.required
            }
            onChange={handleChange}
            data-size={effectiveSize}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
          />
          {/* Decorative checkmark that draws its stroke when checked. */}
          <svg
            aria-hidden="true"
            className="form-check-mark"
            viewBox="0 0 24 24">
            <path d="M5 13l4 4L19 7" pathLength={1} />
          </svg>
        </span>
        <span data-required={(!group && props.required) || undefined}>
          {label}
        </span>
      </label>
      <div
        id={messageId}
        className={error ? 'form-message is-error' : 'form-message'}
        aria-live="polite">
        {message}
      </div>
    </div>
  );
}
