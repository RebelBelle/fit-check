import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Icon } from '../icon';
import './Link.scss';
import '../focus.scss';

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Destination URL the link navigates to. */
  href: string;
  /** Opens the destination in a new tab and says so with a labelled icon. */
  newTab?: boolean;
  /** The link text, which names the destination. */
  children: ReactNode;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ newTab = false, className, children, ...props }, ref) => (
    <a
      ref={ref}
      className={className ? `link ${className}` : 'link'}
      {...props}
      {...(newTab && {
        target: '_blank',
        rel: [props.rel, 'noopener noreferrer'].filter(Boolean).join(' '),
      })}>
      {children}
      {newTab && (
        <Icon
          className="link-icon"
          icon={ExternalLink}
          label="Opens in a new tab"
          size="sm"
        />
      )}
    </a>
  ),
);

Link.displayName = 'Link';
