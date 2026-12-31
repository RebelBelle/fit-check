import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import './List.scss';
import '../focus.scss';

export type ListItem = {
  /** Stable key of the entry. */
  id: string;
  /** Name of the entry. */
  title: string;
  /** Second line, such as a date. */
  description?: string;
  /** Content before the text, such as an Icon or Avatar. */
  start?: ReactNode;
  /** Content after the text, such as a Status Indicator or Dropdown. */
  end?: ReactNode;
  /** Tints the row to draw the eye to it. */
  highlighted?: boolean;
  /** Makes the whole row a link to this destination. */
  href?: string;
  /** Makes the whole row a button, or observes a row link's click. */
  onClick?: MouseEventHandler<HTMLElement>;
};

export type ListProps = HTMLAttributes<HTMLUListElement> & {
  /** Entries in the order they are shown. */
  items: readonly ListItem[];
  /** `feature` is the bold list for a homepage or marketing page. */
  variant?: 'default' | 'feature';
};

// Only the title is the control; CSS stretches it over the row
function ListTitle({ title, href, onClick }: ListItem) {
  if (href !== undefined) {
    return (
      <a className="list-title list-action" href={href} onClick={onClick}>
        {title}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        className="list-title list-action"
        onClick={onClick}
        type="button">
        {title}
      </button>
    );
  }

  return <span className="list-title">{title}</span>;
}

export function List({
  items,
  variant = 'default',
  className,
  ...props
}: ListProps) {
  const feature = variant === 'feature';

  return (
    // Safari drops list semantics once bullets are removed
    <ul
      {...props}
      className={['list', feature && 'list-feature', className]
        .filter(Boolean)
        .join(' ')}
      role="list">
      {items.map((item) => (
        <li
          className={
            item.highlighted ? 'list-item list-item-highlighted' : 'list-item'
          }
          key={item.id}>
          {feature && item.start ? (
            <span className="list-start">{item.start}</span>
          ) : (
            item.start
          )}
          <div className="list-text">
            <ListTitle {...item} />
            {item.description && (
              <span className="list-description">{item.description}</span>
            )}
          </div>
          {item.end}
        </li>
      ))}
    </ul>
  );
}
