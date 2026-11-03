import type { ButtonHTMLAttributes, ReactElement, Ref } from 'react';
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
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button button-${variant} button-${size} ${className}`.trim()}
      ref={ref}
      type={type}
      {...props}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
    />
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
