import { use, useRef } from 'react';
import { PlaygroundControlContext } from './Playground';

type SegmentedControlProps<T extends string> = {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const reportControlChange = use(PlaygroundControlContext);
  const initialValue = useRef(value);

  return (
    <fieldset className="control-group">
      <legend>{legend}</legend>
      <div className="segmented-control">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            className={value === option ? 'segment segment-active' : 'segment'}
            onClick={() => {
              onChange(option);
              reportControlChange?.(legend, option !== initialValue.current);
            }}>
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** An on/off playground control: a switch styled like the segmented control. */
export function ToggleControl({
  legend,
  value,
  onChange,
}: {
  legend: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const reportControlChange = use(PlaygroundControlContext);
  const initialValue = useRef(value);

  return (
    <label className="control-group toggle-control">
      {legend}
      <button
        aria-checked={value}
        className="toggle"
        onClick={() => {
          onChange(!value);
          reportControlChange?.(legend, !value !== initialValue.current);
        }}
        role="switch"
        type="button">
        <span className="toggle-thumb" />
      </button>
    </label>
  );
}
