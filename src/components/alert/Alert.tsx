import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { Icon, type IconSource } from '../icon';
import './Alert.scss';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Selects the status the message conveys. */
  variant?: AlertVariant;
  /** Optional short summary shown in bold above the message. */
  title?: ReactNode;
  /** The message. */
  children: ReactNode;
};

// Shape and name carry the status, so it never relies on color alone.
const variantIcons: Record<AlertVariant, { icon: IconSource; label: string }> =
  {
    info: { icon: Info, label: 'Info' },
    success: { icon: CircleCheck, label: 'Success' },
    warning: { icon: TriangleAlert, label: 'Warning' },
    error: { icon: CircleAlert, label: 'Error' },
  };

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = 'info', title, children, className, ...props }, ref) => {
    const { icon, label } = variantIcons[variant];
    return (
      <div
        ref={ref}
        role="status"
        className={
          className
            ? `alert alert-${variant} ${className}`
            : `alert alert-${variant}`
        }
        {...props}>
        <Icon className="alert-icon" icon={icon} label={label} />
        <div className="alert-content">
          {title && <p className="alert-title">{title}</p>}
          {children}
        </div>
      </div>
    );
  },
);

Alert.displayName = 'Alert';
