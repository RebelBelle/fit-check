import { use, useRef } from 'react';
import { PlaygroundControlContext } from './Playground';

type SegmentedControlProps<T extends string> = {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const reportControlChange = use(PlaygroundControlContext);
  const initialValue = useRef(value);

  return (
    <fieldset className="control-group">
      <legend>{legend}</legend>
      <div
        className={
          className ? `segmented-control ${className}` : 'segmented-control'
        }>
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
