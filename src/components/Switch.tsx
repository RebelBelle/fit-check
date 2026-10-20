import { type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import './Switch.scss';

export type SwitchSize = 'sm' | 'md' | 'lg';
export type SwitchLabelPosition = 'left' | 'right';

export type SwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> & {
  ref?: Ref<HTMLInputElement>;
  label: ReactNode;
  labelPosition?: SwitchLabelPosition;
  size?: SwitchSize;
};

export function Switch({
  label,
  labelPosition = 'right',
  size = 'md',
  className = '',
  ref,
  ...props
}: SwitchProps) {
  return (
    <label
      className={`switch switch-${size} switch-label-${labelPosition} ${className}`.trim()}>
      <span className="switch-control">
        <input
          {...props}
          ref={ref}
          className="switch-input"
          type="checkbox"
          role="switch"
        />
        <span className="switch-track" aria-hidden="true">
          <span className="switch-thumb" />
        </span>
      </span>
      <span className="switch-label">{label}</span>
    </label>
  );
}
