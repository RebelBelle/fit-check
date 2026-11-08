import {
  forwardRef,
  useId,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import '../input/Input.scss';
import './Textarea.scss';

export type TextareaSize = 'sm' | 'md' | 'lg';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: ReactNode;
  size?: TextareaSize;
  hint?: ReactNode;
  error?: ReactNode;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, size = 'md', hint, error, id, required, className, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const messageId = `${textareaId}-message`;
    const message = error || hint;

    return (
      <div
        className={className ? `form-group ${className}` : 'form-group'}
        data-size={size}>
        <label
          className="form-label"
          data-required={required || undefined}
          htmlFor={textareaId}>
          {label}
        </label>
        <textarea
          {...props}
          ref={ref}
          id={textareaId}
          className="form-input form-textarea"
          data-size={size}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
        />
        <div
          id={messageId}
          className={error ? 'form-message is-error' : 'form-message'}
          aria-live="polite">
          {message}
        </div>
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
