import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react';

/** Native modal behavior shared by Dialog and Drawer. */
export function useModalDialog({
  open,
  onClose,
  closeOnBackdrop = true,
}: {
  open: boolean;
  onClose: () => void;
  closeOnBackdrop?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return {
    closeDialog: () => ref.current?.close(),
    dialogProps: {
      ref,
      onClick: (event: MouseEvent<HTMLDialogElement>) => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const isOutside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;

        if (isOutside) event.currentTarget.close();
      },
      // React bubbles close events, so a dialog opened inside this one must
      // not close it too.
      onClose: (event: SyntheticEvent<HTMLDialogElement>) => {
        if (event.target === event.currentTarget) onClose();
      },
    },
  };
}
