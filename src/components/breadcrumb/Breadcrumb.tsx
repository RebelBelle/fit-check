import type { HTMLAttributes } from 'react';
import { ChevronRight, Slash } from 'lucide-react';
import { Icon } from '../icon';
import { Link } from '../link';
import './Breadcrumb.scss';

export type BreadcrumbItem = {
  /** Destination URL of a parent page. The last item is the current page and ignores it. */
  href?: string;
  /** The page name. */
  label: string;
};

export type BreadcrumbSeparator = 'chevron' | 'slash';

const separatorIcons = { chevron: ChevronRight, slash: Slash };

export type BreadcrumbProps = HTMLAttributes<HTMLElement> & {
  /** Names the navigation landmark for assistive technology. */
  label?: string;
  /** Selects the decorative mark between items: a chevron or a slash. */
  separator?: BreadcrumbSeparator;
  /** Ordered pages from the top level to the current page. */
  items: readonly BreadcrumbItem[];
};

export function Breadcrumb({
  label = 'Breadcrumb',
  separator = 'chevron',
  items,
  className,
  ...props
}: BreadcrumbProps) {
  const last = items.length - 1;
  return (
    <nav
      {...props}
      aria-label={label}
      data-separator={separator}
      className={className ? `breadcrumb ${className}` : 'breadcrumb'}>
      <ol className="breadcrumb-list">
        {items.map((item, index) => (
          <li className="breadcrumb-item" key={`${index}-${item.label}`}>
            {index < last ? (
              <>
                <Link href={item.href ?? ''}>{item.label}</Link>
                <Icon
                  className="breadcrumb-separator"
                  icon={separatorIcons[separator]}
                  size="sm"
                />
              </>
            ) : (
              <span className="breadcrumb-current" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
