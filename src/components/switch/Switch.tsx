import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import '../input/Input.scss';
import './Switch.scss';

export type SwitchSize = 'sm' | 'md' | 'lg';
export type SwitchLabelPosition = 'start' | 'end';

// No required: a switch sets something immediately, so a choice people must
// make before submitting belongs in a Checkbox.
export type SwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type' | 'required'
> & {
  ref?: Ref<HTMLInputElement>;
  label: ReactNode;
  hint?: ReactNode;
  labelPosition?: SwitchLabelPosition;
  size?: SwitchSize;
};

export function Switch({
  label,
  hint,
  labelPosition = 'end',
  size = 'md',
  className,
  id,
  ref,
  ...props
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const messageId = `${switchId}-message`;

  const labelText = <span className="switch-label">{label}</span>;

  return (
    <div
      className={className ? `form-group ${className}` : 'form-group'}
      data-size={size}>
      {/* The label renders where it shows, so source order matches visual order. */}
      <label className={`switch switch-${size}`} htmlFor={switchId}>
        {labelPosition === 'start' && labelText}
        <span className="switch-control">
          <input
            {...props}
            id={switchId}
            ref={ref}
            className="switch-input"
            type="checkbox"
            role="switch"
            aria-describedby={hint ? messageId : undefined}
          />
          <span className="switch-track" aria-hidden="true">
            <span className="switch-thumb" />
          </span>
        </span>
        {labelPosition === 'end' && labelText}
      </label>
      <div id={messageId} className="form-message" aria-live="polite">
        {hint}
      </div>
    </div>
  );
}
