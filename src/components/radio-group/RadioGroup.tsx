import { createContext, useId, useState, type ReactNode } from 'react';
import type { CheckboxSize } from '../checkbox';
import '../input/Input.scss';
import '../radio/Radio.scss';
import '../checkbox-group/Chips.scss';

type RadioGroupContextValue = {
  name: string;
  value: string | undefined;
  size: CheckboxSize;
  disabled: boolean;
  required: boolean;
  onChange: (value: string) => void;
};

// Context is exported for Radio, alongside this component's provider.
// eslint-disable-next-line react-refresh/only-export-components
export const RadioGroupContext = createContext<RadioGroupContextValue | null>(
  null,
);

export interface RadioGroupProps {
  legend: ReactNode;
  name: string;
  children: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  size?: CheckboxSize;
  orientation?: 'vertical' | 'horizontal';
  /** `chip` draws the options as pills in a wrapping row. */
  appearance?: 'default' | 'chip';
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  className?: string;
}

export function RadioGroup({
  legend,
  name,
  children,
  value,
  defaultValue,
  onChange,
  disabled = false,
  required = false,
  size = 'md',
  orientation = 'vertical',
  appearance = 'default',
  hint,
  error,
  id,
  className,
}: RadioGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const messageId = `${groupId}-message`;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selectedValue = value !== undefined ? value : internalValue;
  const message = error || hint;
  const groupContext: RadioGroupContextValue = {
    name,
    value: selectedValue,
    size,
    disabled,
    required,
    onChange: (nextValue) => {
      if (value === undefined) setInternalValue(nextValue);
      onChange?.(nextValue);
    },
  };

  return (
    <fieldset
      id={groupId}
      className={
        className
          ? `form-group form-radio-group ${className}`
          : 'form-group form-radio-group'
      }
      data-size={size}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}>
      <legend className="form-label" data-required={required || undefined}>
        {legend}
      </legend>
      <RadioGroupContext value={groupContext}>
        <div
          className={
            appearance === 'chip'
              ? 'form-radio-options form-chips'
              : 'form-radio-options'
          }
          data-orientation={orientation}>
          {children}
        </div>
      </RadioGroupContext>
      <div
        id={messageId}
        className={error ? 'form-message is-error' : 'form-message'}
        aria-live="polite">
        {message}
      </div>
    </fieldset>
  );
}
