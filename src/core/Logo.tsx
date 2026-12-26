import { useId } from 'react';

interface LogoProps {
  className?: string;
  title: string;
}

// The garment tag with its check, drawn on a 72 by 72 grid.
function TagShapes() {
  return (
    <>
      <path
        style={{ fill: 'var(--app-logo-accent, #FF4B2B)' }}
        fillRule="evenodd"
        d="M10 0H72V72H0V10Z M31.4 10.6a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z"
      />
      <polygon
        style={{ fill: 'var(--app-logo-check, #F6F1E4)' }}
        points="10.3,43.3 19.6,34 29,43.3 52.4,19.9 61.7,29.3 29,62.1"
      />
    </>
  );
}

/** The logo's tag on its own, as decoration. */
export function LogoTag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
      <TagShapes />
    </svg>
  );
}

export function Logo({ className, title }: LogoProps) {
  const titleId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 698 96"
      role="img"
      aria-labelledby={titleId}
      className={className}>
      <title id={titleId}>{title}</title>

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(12 12)"
        points="10,0 72,0 72,18 18,18 18,27 62,27 62,45 18,45 18,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(94 12)"
        points="10,0 18,0 18,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(122 12)"
        points="10,0 72,0 72,18 45,18 45,72 27,72 27,18 0,18 0,10"
      />

      <g transform="translate(204 12)">
        <TagShapes />
      </g>

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(286 12)"
        points="10,0 72,0 72,18 18,18 18,54 72,54 72,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(368 12)"
        points="10,0 18,0 18,27 54,27 54,0 72,0 72,72 54,72 54,45 18,45 18,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(450 12)"
        points="10,0 72,0 72,18 18,18 18,27 62,27 62,45 18,45 18,54 72,54 72,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(532 12)"
        points="10,0 72,0 72,18 18,18 18,54 72,54 72,72 0,72 0,10"
      />

      <polygon
        style={{ fill: 'var(--app-logo-ink, #14161F)' }}
        transform="translate(614 12)"
        points="10,0 18,0 18,28.54 46.54,0 72,0 36,36 72,72 46.54,72 18,43.46 18,72 0,72 0,10"
      />
    </svg>
  );
}
