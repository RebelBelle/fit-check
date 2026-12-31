import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Button } from '../button';
import './Card.scss';

type CardBaseProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Short text or a Badge above the title. */
  eyebrow?: ReactNode;
  image?: ReactNode;
  /** `gradient` fills the card with the theme gradient, as for a banner. */
  variant?: 'default' | 'gradient';
  title?: ReactNode;
  titleActions?: ReactNode;
};

// Footer actions belong to vertical cards; a horizontal card has none.
export type CardProps = CardBaseProps &
  (
    | {
        orientation?: 'vertical';
        onCancel?: () => void;
        onSave?: () => void;
        cancelLabel?: string;
        saveLabel?: string;
      }
    | {
        orientation: 'horizontal';
        onCancel?: never;
        onSave?: never;
        cancelLabel?: never;
        saveLabel?: never;
      }
  );

type CardImageProps =
  { src: string; alt: string } | { src?: undefined; alt?: never };

type Point = [number, number];

const ART_WIDTH = 320;
const ART_HEIGHT = 180;

// jittered vertex grid: moving a point reshapes the facets around it
const artRows: Point[][] = [
  [
    [0, 0],
    [70, 0],
    [150, 0],
    [235, 0],
    [320, 0],
  ],
  [
    [0, 50],
    [60, 70],
    [140, 45],
    [220, 75],
    [320, 55],
  ],
  [
    [0, 110],
    [80, 125],
    [165, 105],
    [250, 130],
    [320, 115],
  ],
  [
    [0, 180],
    [90, 180],
    [170, 180],
    [260, 180],
    [320, 180],
  ],
];

// tone follows a top-left to bottom-right sweep (pale -> primary -> ink) with deterministic jitter
const artFacets = artRows
  .slice(0, -1)
  .flatMap((top, r) =>
    top.slice(0, -1).flatMap((_, c): Point[][] => {
      const [a, b] = [top[c], top[c + 1]];
      const [d, e] = [artRows[r + 1][c], artRows[r + 1][c + 1]];
      return (r + c) % 2
        ? [
            [a, b, e],
            [a, e, d],
          ]
        : [
            [a, b, d],
            [b, e, d],
          ];
    }),
  )
  .map((pts, i) => {
    const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
    const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    const t = (cx / ART_WIDTH + cy / ART_HEIGHT) / 2;
    const jitter = ((i * 7) % 5) / 4;
    const [tone, opacity] =
      t < 0.34
        ? ['primary', 0.05 + jitter * 0.15]
        : t < 0.67
          ? ['primary', 0.4 + jitter * 0.3]
          : ['ink', 0.6 + jitter * 0.35];
    // how much of the second color a facet takes, fading out down the sweep
    const share = Math.min(1, Math.max(0, (0.75 - t) / 0.5));
    const boost = t < 0.34 ? 0.12 : 0;
    return {
      points: pts.map((p) => p.join(',')).join(' '),
      tone,
      style: {
        '--card-art-boost': boost,
        '--card-art-opacity': opacity,
        '--card-art-share': share.toFixed(3),
      } as CSSProperties,
    };
  });

export const CardImage = ({ src, alt }: CardImageProps) =>
  src ? (
    <img className="card-image" src={src} alt={alt} />
  ) : (
    <svg
      className="card-image card-image-art"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true">
      {artFacets.map((f) => (
        <polygon
          key={f.points}
          className={`card-art-${f.tone}`}
          points={f.points}
          style={f.style}
        />
      ))}
    </svg>
  );

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      image,
      orientation = 'vertical',
      headingLevel = 3,
      variant = 'default',
      eyebrow,
      title,
      titleActions,
      onCancel,
      onSave,
      cancelLabel = 'Cancel',
      saveLabel = 'Save',
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const Heading = `h${headingLevel}` as const;

    return (
      <div
        ref={ref}
        className={[
          'card',
          `card-${orientation}`,
          variant === 'gradient' && 'card-gradient',
          titleActions && 'card-has-title-actions',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}>
        {image}
        <div className="card-body">
          {(eyebrow || title || titleActions) && (
            <div
              className={`card-heading${title ? '' : ' card-heading-actions-only'}${titleActions ? ' card-heading-has-actions' : ''}${eyebrow ? ' card-heading-has-eyebrow' : ''}`}>
              {eyebrow && <div className="card-eyebrow">{eyebrow}</div>}
              {title && <Heading className="card-title">{title}</Heading>}
              {titleActions && (
                <div className="card-heading-actions">{titleActions}</div>
              )}
            </div>
          )}
          {children}
        </div>
        {orientation === 'vertical' && (onCancel || onSave) && (
          <div className="card-footer">
            {/* A primary button would vanish into the gradient */}
            <Button
              variant={variant === 'gradient' ? 'ghost' : 'secondary'}
              onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button
              variant={variant === 'gradient' ? 'secondary' : 'primary'}
              onClick={onSave}>
              {saveLabel}
            </Button>
          </div>
        )}
      </div>
    );
  },
);

Card.displayName = 'Card';
