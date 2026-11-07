import {
  forwardRef,
  useId,
  type FormHTMLAttributes,
  type ReactNode,
} from 'react';
import './Form.scss';

export interface FormProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'title'
> {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ title, description, actions, className, children, ...props }, ref) => {
    const id = useId();
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;

    return (
      <form
        ref={ref}
        className={className ? `form ${className}` : 'form'}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        {...props}>
        {(title || description) && (
          <div className="form-header">
            {title && (
              <h2 className="form-title" id={titleId}>
                {title}
              </h2>
            )}
            {description && (
              <p className="form-description" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
        )}
        {children}
        {actions && <div className="form-actions">{actions}</div>}
      </form>
    );
  },
);

Form.displayName = 'Form';
