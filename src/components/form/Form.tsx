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
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  description?: ReactNode;
  actions?: ReactNode;
}

export const Form = forwardRef<HTMLFormElement, FormProps>(
  (
    {
      title,
      headingLevel = 2,
      description,
      actions,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const Heading = `h${headingLevel}` as const;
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
              <Heading className="form-title" id={titleId}>
                {title}
              </Heading>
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
