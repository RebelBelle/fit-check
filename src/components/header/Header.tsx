import {
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Menu } from 'lucide-react';
import { ButtonIcon } from '../button';
import { Icon } from '../icon';
import './Header.scss';
import '../focus.scss';

export type HeaderLink = {
  /** Destination URL. */
  href: string;
  /** The destination's name. */
  label: string;
  /** Marks the link for the current page. */
  current?: boolean;
};

export type HeaderBrandPosition = 'start' | 'center';

export type HeaderLinksPosition = 'start' | 'center' | 'end';

export type HeaderProps = HTMLAttributes<HTMLElement> & {
  /** The product's name or logo, usually a link to the home page. */
  brand: ReactNode;
  /** Main destinations, in order. */
  links?: readonly HeaderLink[];
  /** Account menu, sign-in button or other controls at the end. */
  actions?: ReactNode;
  /** Places the brand at the start or in the middle. */
  brandPosition?: HeaderBrandPosition;
  /** Places the links after the brand, in the middle of the remaining space, or at the end. */
  linksPosition?: HeaderLinksPosition;
  /** Names the navigation landmark for assistive technology. */
  label?: string;
};

export function Header({
  brand,
  links = [],
  actions,
  brandPosition = 'start',
  linksPosition = 'end',
  label = 'Main',
  className,
  ...props
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  return (
    <header
      {...props}
      data-brand-position={brandPosition}
      data-links-position={linksPosition}
      className={className ? `header ${className}` : 'header'}>
      <div className="header-brand">{brand}</div>
      <div className="header-end">
        {links.length > 0 && (
          <nav
            aria-label={label}
            className="header-nav"
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !open) return;
              event.stopPropagation();
              setOpen(false);
              toggleRef.current?.focus();
            }}>
            {/* Wraps the button and its tooltip, so both hide together */}
            <div className="header-toggle">
              <ButtonIcon
                aria-controls={listId}
                aria-expanded={open}
                label="Menu"
                onClick={() => setOpen((value) => !value)}
                ref={toggleRef}>
                <Icon icon={Menu} />
              </ButtonIcon>
            </div>
            <ul className="header-links" data-open={open} id={listId}>
              {links.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <a
                    aria-current={link.current ? 'page' : undefined}
                    className="header-link"
                    href={link.href}
                    onClick={() => setOpen(false)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {actions && <div className="header-actions">{actions}</div>}
      </div>
    </header>
  );
}
