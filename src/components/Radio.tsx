import { use, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { RadioGroupContext } from './RadioGroup';
import './Input.scss';
import './Radio.scss';

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'name' | 'checked' | 'defaultChecked' | 'onChange' | 'value'
> {
  label: ReactNode;
  value: string;
  hint?: ReactNode;
  error?: ReactNode;
}

export function Radio({
  label,
  value,
  hint,
  error,
  id,
  disabled,
  className,
  ...props
}: RadioProps) {
  const group = use(RadioGroupContext);
  const generatedId = useId();
  if (!group) throw new Error('Radio must be used inside a RadioGroup.');
  const radioId = id ?? generatedId;
  const effectiveSize = group.size;
  const messageId = `${radioId}-message`;
  const message = error || hint;

  return (
    <div
      className={
        className
          ? `form-group form-radio ${className}`
          : 'form-group form-radio'
      }
      data-size={effectiveSize}>
      <label className="form-label form-radio-label" htmlFor={radioId}>
        <input
          {...props}
          id={radioId}
          className="form-radio-input"
          type="radio"
          name={group.name}
          value={value}
          checked={group.value === value}
          disabled={disabled || group.disabled}
          onChange={() => group.onChange(value)}
          data-size={effectiveSize}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
        />
        <span>{label}</span>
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
