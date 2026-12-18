import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import './Link.scss';

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Destination URL the link navigates to. */
  href: string;
  /** The link text, which names the destination. */
  children: ReactNode;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, ...props }, ref) => (
    <a
      ref={ref}
      className={className ? `link ${className}` : 'link'}
      {...props}
    />
  ),
);

Link.displayName = 'Link';
