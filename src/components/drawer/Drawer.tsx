import { useId, type ReactNode } from 'react';
import { DialogBody, DialogFooter, DialogHeader } from '../dialog/DialogParts';
import { useModalDialog } from '../dialog/useModalDialog';
import './Drawer.scss';

export type DrawerSide = 'start' | 'end' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';

type DrawerBaseProps = {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  size?: DrawerSize;
  /** Removes the body padding, for content that brings its own layout. */
  flush?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
};

// A drawer is named by its visible title, or by a label when it has none.
export type DrawerProps = DrawerBaseProps &
  ({ title: string; label?: never } | { title?: never; label: string });

export function Drawer({
  open,
  onClose,
  side = 'end',
  size = 'md',
  flush = false,
  title,
  label,
  children,
  footer,
}: DrawerProps) {
  const titleId = useId();
  const { closeDialog, dialogProps } = useModalDialog({ open, onClose });

  return (
    <dialog
      aria-label={title ? undefined : label}
      aria-labelledby={title ? titleId : undefined}
      className={`drawer drawer-${side} drawer-${size}${flush ? ' drawer-flush' : ''}`}
      {...dialogProps}>
      <DialogHeader
        block="drawer"
        closeLabel="Close Drawer"
        onClose={closeDialog}
        title={title}
        titleId={titleId}
      />
      <DialogBody block="drawer">{children}</DialogBody>
      {footer && <DialogFooter block="drawer">{footer}</DialogFooter>}
    </dialog>
  );
}
