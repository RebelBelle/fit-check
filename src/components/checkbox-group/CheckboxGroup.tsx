import { createContext, useId, useState, type ReactNode } from 'react';
import type { CheckboxSize } from '../checkbox';
import '../input/Input.scss';
import '../checkbox/Checkbox.scss';
import '../checkbox-group/Chips.scss';

type CheckboxGroupContextValue = {
  name: string;
  value: string[];
  size: CheckboxSize;
  disabled: boolean;
  required: boolean;
  toggle: (option: string, checked: boolean) => void;
};

// Context is exported for Checkbox, alongside this component's provider.
// eslint-disable-next-line react-refresh/only-export-components
export const CheckboxGroupContext =
  createContext<CheckboxGroupContextValue | null>(null);

export interface CheckboxGroupProps {
  legend: ReactNode;
  name: string;
  children: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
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

export function CheckboxGroup({
  legend,
  name,
  children,
  value,
  defaultValue = [],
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
}: CheckboxGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const messageId = `${groupId}-message`;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selectedValue = value ?? internalValue;
  const message = error || hint;

  const toggle = (option: string, checked: boolean) => {
    const nextValue = checked
      ? [...selectedValue, option]
      : selectedValue.filter((item) => item !== option);

    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
  };

  const groupContext: CheckboxGroupContextValue = {
    name,
    value: selectedValue,
    size,
    disabled,
    required,
    toggle,
  };

  return (
    <fieldset
      id={groupId}
      className={
        className
          ? `form-group form-check-group ${className}`
          : 'form-group form-check-group'
      }
      data-size={size}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}>
      <legend className="form-label" data-required={required || undefined}>
        {legend}
      </legend>
      <CheckboxGroupContext value={groupContext}>
        <div
          className={
            appearance === 'chip'
              ? 'form-check-options form-chips'
              : 'form-check-options'
          }
          data-orientation={orientation}>
          {children}
        </div>
      </CheckboxGroupContext>
      <div
        id={messageId}
        className={error ? 'form-message is-error' : 'form-message'}
        aria-live="polite">
        {message}
      </div>
    </fieldset>
  );
}
