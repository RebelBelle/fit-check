import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
} from 'react';
import { Spinner } from '../spinner';
import { Tooltip, type TooltipPlacement } from '../tooltip';
import './Button.scss';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonLook = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** One decorative icon beside the label, normally an Icon; sized by the button. */
  icon?: ReactNode;
  /** Places the icon before or after the label. */
  iconPosition?: 'start' | 'end';
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonLook & {
    ref?: Ref<HTMLButtonElement>;
    loading?: boolean;
    href?: undefined;
  };

// A link that looks like a button. Links have no disabled or loading state.
export type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  ButtonLook & {
    ref?: Ref<HTMLAnchorElement>;
    /** Destination; renders a link instead of a button. */
    href: string;
    type?: never;
    disabled?: never;
    loading?: never;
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
  ...props
}: ButtonProps | ButtonLinkProps) {
  const classes = `button button-${variant} button-${size} ${className}`.trim();
  const label = (
    <>
      {iconPosition === 'start' && icon}
      {children}
      {iconPosition === 'end' && icon}
    </>
  );

  if (props.href !== undefined) {
    return (
      <a {...props} className={classes}>
        {label}
      </a>
    );
  }

  const { ref, onClick, ...buttonProps } = props;

  return (
    <button
      className={loading ? `${classes} is-loading` : classes}
      ref={ref}
      type={type}
      {...buttonProps}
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
          <span className="button-loading-content">{label}</span>
          {/* Hidden: aria-busy and the label already say the button is busy. */}
          <Spinner
            aria-hidden
            className="button-loading-icon"
            size={size === 'lg' ? 'md' : 'sm'}
          />
        </>
      ) : (
        label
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
