import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../icon';
import { Button } from '../button';

// The header, body and footer shared by Dialog and Drawer. `block` is the
// owning component's class name, so each one styles its own parts.
type Block = 'dialog' | 'drawer';

export function DialogHeader({
  block,
  title,
  titleId,
  closeLabel,
  onClose,
}: {
  block: Block;
  title?: ReactNode;
  titleId: string;
  /** Names the close button; no button renders without it. */
  closeLabel?: string;
  onClose: () => void;
}) {
  return (
    <header className={`${block}-header`}>
      {title && (
        <h2 className={`${block}-title`} id={titleId}>
          {title}
        </h2>
      )}
      {closeLabel && (
        <Button
          aria-label={closeLabel}
          className={`${block}-close button-icon`}
          onClick={onClose}
          size="md"
          variant="ghost">
          <Icon icon={X} />
        </Button>
      )}
    </header>
  );
}

export function DialogBody({
  block,
  id,
  children,
}: {
  block: Block;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`${block}-body`} id={id}>
      {children}
    </div>
  );
}

export function DialogFooter({
  block,
  children,
}: {
  block: Block;
  children?: ReactNode;
}) {
  return <footer className={`${block}-footer`}>{children}</footer>;
}
