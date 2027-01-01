import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '../button';
import { DialogBody, DialogFooter, DialogHeader } from './DialogParts';
import { useModalDialog } from './useModalDialog';
import './Dialog.scss';

export type DialogSize = 'sm' | 'md' | 'lg';
export type DialogVariant = 'default' | 'confirm';

type DialogBaseProps = {
  open: boolean;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
  justified?: boolean;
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
  justified,
}: DialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const resolvedSize = variant === 'confirm' ? 'sm' : (size ?? 'md');
  const resolvedTitle =
    variant === 'confirm' ? (title ?? 'Are You Sure?') : title;

  const { closeDialog, dialogProps } = useModalDialog({
    open,
    onClose,
    closeOnBackdrop: variant === 'default',
  });

  // Runs after the hook's effect has opened the dialog.
  useEffect(() => {
    if (open && variant === 'confirm') cancelButtonRef.current?.focus();
  }, [open, variant]);

  return (
    <dialog
      aria-describedby={variant === 'confirm' ? bodyId : undefined}
      aria-labelledby={titleId}
      className={`dialog dialog-${resolvedSize}${justified ? ' dialog-justified' : ''}`}
      {...dialogProps}
      role={variant === 'confirm' ? 'alertdialog' : undefined}>
      <DialogHeader
        block="dialog"
        closeLabel={variant === 'default' ? 'Close Dialog' : undefined}
        onClose={closeDialog}
        title={resolvedTitle}
        titleId={titleId}
      />
      <DialogBody
        block="dialog"
        id={variant === 'confirm' ? bodyId : undefined}>
        {children}
      </DialogBody>
      <DialogFooter block="dialog">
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
      </DialogFooter>
    </dialog>
  );
}
