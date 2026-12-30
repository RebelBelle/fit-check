import { use, useRef, type CSSProperties } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Tooltip } from '../components/tooltip/Tooltip';
import type { ProductTheme } from '../theming/types';
import { segmentLabel } from './contractOptions';
import { PlaygroundControlContext } from './Playground';

type SegmentedControlProps<T extends string> = {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Options with a problem in this theme, and what to say about each. */
  flags?: { theme: ProductTheme; messages: Readonly<Record<string, string>> };
};

export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  flags,
}: SegmentedControlProps<T>) {
  const reportControlChange = use(PlaygroundControlContext);
  const initialValue = useRef(value);

  return (
    <fieldset className="control-group segmented-control-group">
      <legend>{legend}</legend>
      <div
        className="segmented-control"
        style={
          {
            '--segment-count': options.length,
            '--segment-columns':
              options.length <= 4
                ? options.length
                : Math.ceil(options.length / 2),
          } as CSSProperties
        }>
        {options.map((option) => {
          const message = flags?.messages[option];
          const segment = (
            <button
              key={option}
              type="button"
              aria-pressed={value === option}
              className={
                value === option ? 'segment segment-active' : 'segment'
              }
              onClick={(event) => {
                // A tap doesn't focus it in every browser, so no tooltip
                if (message) event.currentTarget.focus();
                onChange(option);
                reportControlChange?.(legend, option !== initialValue.current);
              }}>
              {segmentLabel(option)}
              {message && (
                <TriangleAlert aria-hidden="true" className="contrast-icon" />
              )}
            </button>
          );
          return message ? (
            // The scope gives the tooltip its theme, as on the Colors page
            <span
              className="product-theme-scope segment-flag"
              data-product-theme={flags.theme}
              key={option}>
              <Tooltip content={message}>{segment}</Tooltip>
            </span>
          ) : (
            segment
          );
        })}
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
