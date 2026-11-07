import type { ButtonHTMLAttributes, ReactElement, Ref } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Icon } from '../icon';
import { Tooltip, type TooltipPlacement } from '../tooltip';
import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export type IconButtonProps = Omit<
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
  children,
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button button-${variant} button-${size} ${loading ? 'is-loading' : ''} ${className}`.trim()}
      ref={ref}
      type={type}
      {...props}
      aria-busy={loading || undefined}
      disabled={disabled}>
      {loading ? (
        <>
          <span className="button-loading-content">{children}</span>
          <Icon
            className="button-loading-icon"
            icon={LoaderCircle}
            size={size === 'lg' ? 'md' : 'sm'}
          />
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function IconButton({
  label,
  children,
  className = '',
  tooltip,
  ...props
}: IconButtonProps) {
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
