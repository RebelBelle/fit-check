import type { ButtonHTMLAttributes, ReactElement, ReactNode, Ref } from 'react';
import { Spinner } from '../spinner';
import { Tooltip, type TooltipPlacement } from '../tooltip';
import './Button.scss';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** One decorative icon beside the label, normally an Icon; sized by the button. */
  icon?: ReactNode;
  /** Places the icon before or after the label. */
  iconPosition?: 'start' | 'end';
};

export type ButtonIconProps = Omit<
  ButtonProps,
  'aria-label' | 'children' | 'size' | 'variant'
> & {
  label: string;
  children: ReactElement;
  tooltip?: {
    placement?: TooltipPlacement;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  };
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'start',
  children,
  ref,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button button-${variant} button-${size} ${loading ? 'is-loading' : ''} ${className}`.trim()}
      ref={ref}
      type={type}
      {...props}
      aria-busy={loading || undefined}
      disabled={disabled}
      // Loading blocks pointer events in CSS; this also blocks Enter and
      // Space, and a form submit, so a busy action can't run twice.
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}>
      {loading ? (
        <>
          <span className="button-loading-content">
            {iconPosition === 'start' && icon}
            {children}
            {iconPosition === 'end' && icon}
          </span>
          {/* Hidden: aria-busy and the label already say the button is busy. */}
          <Spinner
            aria-hidden
            className="button-loading-icon"
            size={size === 'lg' ? 'md' : 'sm'}
          />
        </>
      ) : (
        <>
          {iconPosition === 'start' && icon}
          {children}
          {iconPosition === 'end' && icon}
        </>
      )}
    </button>
  );
}

export function ButtonIcon({
  label,
  children,
  className = '',
  tooltip,
  ...props
}: ButtonIconProps) {
  return (
    <Tooltip content={label} {...tooltip}>
      <Button
        {...props}
        aria-label={label}
        className={`button-icon ${className}`.trim()}
        size="md"
        variant="ghost">
        {children}
      </Button>
    </Tooltip>
  );
}
