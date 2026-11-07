import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { Icon } from '../icon';
import { Button } from '../button';
import './Dialog.scss';

export type DialogSize = 'sm' | 'md' | 'lg';
export type DialogVariant = 'default' | 'confirm';

type DialogBaseProps = {
  open: boolean;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
};

export type DialogProps =
  | (DialogBaseProps & {
      variant?: 'default';
      title: string;
      size?: DialogSize;
    })
  | (DialogBaseProps & {
      variant: 'confirm';
      title?: string;
      size?: 'sm';
    });

export function Dialog({
  open,
  onClose,
  title,
  size,
  variant = 'default',
  children,
  footer,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const resolvedSize = variant === 'confirm' ? 'sm' : (size ?? 'md');
  const resolvedTitle =
    variant === 'confirm' ? (title ?? 'Are You Sure?') : title;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      if (variant === 'confirm') cancelButtonRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, variant]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (variant !== 'default' || event.target !== event.currentTarget) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const isOutside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;

    if (isOutside) closeDialog();
  }

  return (
    <dialog
      aria-describedby={variant === 'confirm' ? bodyId : undefined}
      aria-labelledby={titleId}
      className={`dialog dialog-${resolvedSize}`}
      onClick={handleBackdropClick}
      onClose={onClose}
      ref={dialogRef}
      role={variant === 'confirm' ? 'alertdialog' : undefined}>
      <header className="dialog-header">
        <h2 className="dialog-title" id={titleId}>
          {resolvedTitle}
        </h2>
        {variant === 'default' && (
          <Button
            aria-label="Close Dialog"
            className="dialog-close button-icon"
            onClick={closeDialog}
            size="md"
            variant="ghost">
            <Icon icon={X} />
          </Button>
        )}
      </header>
      <div
        className="dialog-body"
        id={variant === 'confirm' ? bodyId : undefined}>
        {children}
      </div>
      <footer className="dialog-footer">
        {variant === 'confirm' && (
          <Button
            onClick={closeDialog}
            ref={cancelButtonRef}
            size="sm"
            variant="secondary">
            Cancel
          </Button>
        )}
        {footer}
      </footer>
    </dialog>
  );
}
