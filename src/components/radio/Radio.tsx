import { use, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { RadioGroupContext } from '../radio-group/RadioGroup';
import '../input/Input.scss';
import './Radio.scss';

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'size'
  | 'name'
  | 'checked'
  | 'defaultChecked'
  | 'onChange'
  | 'required'
  | 'value'
> {
  label: ReactNode;
  value: string;
}

export function Radio({
  label,
  value,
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
          required={group.required}
          onChange={() => group.onChange(value)}
          data-size={effectiveSize}
        />
        <span>{label}</span>
      </label>
    </div>
  );
}
