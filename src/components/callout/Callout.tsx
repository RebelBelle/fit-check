import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { Icon, type IconSource } from '../icon';
import './Callout.scss';

export type CalloutVariant = 'info' | 'success' | 'warning' | 'error';

export type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Selects the status the message conveys. */
  variant?: CalloutVariant;
  /** Optional short summary shown in bold above the message. */
  title?: ReactNode;
  /** The message. */
  children: ReactNode;
  /** Shown in place of the status icon. */
  icon?: ReactNode;
};

// Shape and name carry the status, so it never relies on color alone.
const variantIcons: Record<
  CalloutVariant,
  { icon: IconSource; label: string }
> = {
  info: { icon: Info, label: 'Info' },
  success: { icon: CircleCheck, label: 'Success' },
  warning: { icon: TriangleAlert, label: 'Warning' },
  error: { icon: CircleAlert, label: 'Error' },
};

export const Callout = forwardRef<HTMLDivElement, CalloutProps>(
  ({ variant = 'info', title, children, icon, className, ...props }, ref) => {
    const status = variantIcons[variant];
    return (
      <div
        ref={ref}
        role="status"
        className={
          className
            ? `callout callout-${variant} ${className}`
            : `callout callout-${variant}`
        }
        {...props}>
        {icon ?? (
          <Icon
            className="callout-icon"
            icon={status.icon}
            label={status.label}
          />
        )}
        <div className="callout-content">
          {title && <p className="callout-title">{title}</p>}
          {children}
        </div>
      </div>
    );
  },
);

Callout.displayName = 'Callout';
