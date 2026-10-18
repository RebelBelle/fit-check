import { forwardRef, type HTMLAttributes } from 'react';
import { Button } from './Button';
import './Card.scss';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  onCancel?: () => void;
  onSave?: () => void;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ onCancel, onSave, className, children, ...props }, ref) => (
    <div ref={ref} className={className ? `card ${className}` : 'card'} {...props}>
        <div className="card-body">{children}</div>
      {(onCancel || onSave) && (
        <div className="card-footer">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={onSave}>Save</Button>
        </div>
      )}
    </div>
  ),
);

Card.displayName = 'Card';