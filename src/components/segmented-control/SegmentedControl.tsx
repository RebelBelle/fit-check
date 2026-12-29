import { useId, useState, type ReactNode } from 'react';
import '../input/Input.scss';
import './SegmentedControl.scss';
import '../focus.scss';

export type SegmentedControlItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlSize = 'sm' | 'md' | 'lg';

export type SegmentedControlProps = {
  legend: ReactNode;
  /** Hides the legend from view; screen readers still read it. */
  hideLegend?: boolean;
  items: readonly SegmentedControlItem[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  size?: SegmentedControlSize;
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  className?: string;
};

export function SegmentedControl({
  legend,
  hideLegend = false,
  items,
  name,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  size = 'md',
  hint,
  error,
  id,
  className,
}: SegmentedControlProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const messageId = `${groupId}-message`;
  // One option is always selected, so it starts on the first enabled one.
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? items.find((item) => !item.disabled)?.value,
  );
  const selectedValue = value ?? internalValue;
  const message = error || hint;

  return (
    <fieldset
      id={groupId}
      className={
        className ? `form-group segmented ${className}` : 'form-group segmented'
      }
      data-size={size}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}>
      <legend
        className={
          hideLegend ? 'form-label segmented-legend-hidden' : 'form-label'
        }>
        {legend}
      </legend>
      <div className="segmented-track">
        {items.map((item) => (
          <label key={item.value} className="segmented-item">
            <input
              className="segmented-input"
              type="radio"
              name={name ?? groupId}
              value={item.value}
              checked={selectedValue === item.value}
              disabled={item.disabled}
              onChange={() => {
                if (value === undefined) setInternalValue(item.value);
                onValueChange?.(item.value);
              }}
            />
            <span className="segmented-label">{item.label}</span>
          </label>
        ))}
      </div>
      <div
        id={messageId}
        className={error ? 'form-message is-error' : 'form-message'}
        aria-live="polite">
        {message}
      </div>
    </fieldset>
  );
}
