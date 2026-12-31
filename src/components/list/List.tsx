import type { HTMLAttributes, ReactNode } from 'react';
import './List.scss';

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
};

export type ListProps = HTMLAttributes<HTMLUListElement> & {
  /** Entries in the order they are shown. */
  items: readonly ListItem[];
};

export function List({ items, className, ...props }: ListProps) {
  return (
    // Safari drops list semantics once bullets are removed
    <ul
      {...props}
      className={className ? `list ${className}` : 'list'}
      role="list">
      {items.map((item) => (
        <li
          className={
            item.highlighted ? 'list-item list-item-highlighted' : 'list-item'
          }
          key={item.id}>
          {item.start}
          <div className="list-text">
            <span>{item.title}</span>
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
