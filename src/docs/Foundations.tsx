import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  CircleCheck,
  Info,
  Play,
  Square,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import contrastNotes from '../../tokens/build/contrast.json';
import semanticTokens from '../../tokens/semantic.json';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';

// Foundations pages list the semantic tokens and render each one through its
// live --product-* variable, so they follow the selected theme.
type Token = { path: string; type: string; variable: string };

type TokenTree = { [key: string]: TokenTree | unknown };
const collect = (
  node: TokenTree,
  path: string[] = [],
  groupType?: string,
): Token[] => {
  const type = (node.$type as string | undefined) ?? groupType;
  if ('$value' in node) {
    return [
      {
        path: path.join('.'),
        type: type ?? '',
        variable: `--product-${path.join('-')}`,
      },
    ];
  }
  return Object.entries(node)
    .filter(([key]) => !key.startsWith('$'))
    .flatMap(([key, child]) =>
      collect(child as TokenTree, [...path, key], type),
    );
};
const tokens = collect(semanticTokens as TokenTree);
const ofType = (type: string) => tokens.filter((token) => token.type === type);
const toTitle = (name: string) =>
  name.replace(
    /(^|-)(\w)/g,
    (_, dash, letter) => `${dash && ' '}${letter.toUpperCase()}`,
  );

/** Shows a variable's resolved value in the current theme. */
function TokenValue({ variable }: { variable: string }) {
  return (
    <code
      className="token-value"
      ref={(element) => {
        if (element) {
          element.textContent = getComputedStyle(element)
            .getPropertyValue(variable)
            .trim();
        }
      }}
    />
  );
}

function TokenName({ token }: { token: Token }) {
  return (
    <span className="token-name">
      <strong>{token.path}</strong>
      <TokenValue variable={token.variable} />
    </span>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="page-section" aria-label={title}>
      <div className="section-header">
        <h2 className="section-heading">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// The token build finds the low colors; this says what that means on screen
type LowContrast = 'text' | 'icon' | 'focus';
const lowContrast: Record<
  string,
  Record<string, LowContrast>
> = contrastNotes as Record<string, Record<string, LowContrast>>;
const contrastMessages: Record<LowContrast, string> = {
  text: 'White text on this color is hard to read',
  icon: 'Icons in this color are hard to see on white',
  focus: 'The focus outline in this color is hard to see on white',
};
const statusIcons: Record<string, LucideIcon> = {
  success: CircleCheck,
  warning: TriangleAlert,
};

function ContrastSample({ token, use }: { token: Token; use: LowContrast }) {
  const StatusIcon = statusIcons[token.path] ?? Info;
  return (
    <span aria-hidden="true" className={`contrast-sample is-${use}`}>
      {use === 'text' && 'Save Changes'}
      {use === 'icon' && <StatusIcon />}
      {use === 'focus' && <span />}
    </span>
  );
}

export function ColorsPage({ theme }: { theme: ProductTheme }) {
  const groups = new Map<string, Token[]>();
  for (const token of ofType('color')) {
    const group = token.path.split('.')[0];
    groups.set(group, [...(groups.get(group) ?? []), token]);
  }
  const notes = lowContrast[theme] ?? {};
  // A theme's own button or focus color has no semantic token, so add a swatch
  const extras = Object.keys(notes)
    .filter((path) => !tokens.some((token) => token.path === path))
    .map((path) => ({
      path,
      type: 'color',
      variable: `--product-${path.replaceAll('.', '-')}`,
    }));
  groups.set('action', [...extras, ...(groups.get('action') ?? [])]);
  return (
    <ProductThemeScope theme={theme} key={theme}>
      {[...groups].map(([group, groupTokens]) => (
        <Section key={group} title={toTitle(group)}>
          <ul className="token-grid">
            {groupTokens.map((token) => (
              <li className="token-swatch" key={token.path}>
                <span
                  className="token-swatch-color"
                  style={
                    {
                      '--app-swatch-color': `var(${token.variable})`,
                    } as CSSProperties
                  }>
                  {notes[token.path] && (
                    <ContrastSample token={token} use={notes[token.path]} />
                  )}
                </span>
                <TokenName token={token} />
                {notes[token.path] && (
                  <p className="contrast-note">
                    <TriangleAlert aria-hidden="true" />
                    {contrastMessages[notes[token.path]]}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </ProductThemeScope>
  );
}

const specimen = 'The quick brown fox jumps over the lazy dog';

export function TypographyPage({ theme }: { theme: ProductTheme }) {
  const family = 'var(--product-typography-font-family-base)';
  const rows: [string, Token[], (token: Token) => CSSProperties][] = [
    ['Font Family', ofType('fontFamily'), () => ({ fontFamily: family })],
    [
      'Font Weight',
      ofType('fontWeight'),
      (token) => ({ fontFamily: family, fontWeight: `var(${token.variable})` }),
    ],
    [
      'Font Size',
      ofType('dimension').filter((token) => token.path.endsWith('font-size')),
      (token) => ({ fontFamily: family, fontSize: `var(${token.variable})` }),
    ],
  ];
  return (
    <ProductThemeScope theme={theme} key={theme}>
      {rows.map(([title, rowTokens, style]) => (
        <Section key={title} title={title}>
          <ul className="token-list">
            {rowTokens.map((token) => (
              <li className="token-row" key={token.path}>
                <TokenName token={token} />
                <span className="token-specimen" style={style(token)}>
                  {specimen}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </ProductThemeScope>
  );
}

function MotionButton({
  playing,
  onClick,
}: {
  playing?: boolean;
  onClick: () => void;
}) {
  return (
    <button className="btn btn-sm" onClick={onClick} type="button">
      {playing ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
      {playing ? 'Stop Motion' : 'Play Motion'}
    </button>
  );
}

function TrackDot({
  motion,
  duration,
  easing,
}: {
  motion?: 'travel' | 'loop';
  duration: string;
  easing: string;
}) {
  return (
    <span className="token-track">
      <span
        className={`token-dot${motion ? ` token-dot-${motion}` : ''}`}
        style={{
          animationDuration: duration,
          animationTimingFunction: easing,
        }}
      />
    </span>
  );
}

const spring = 'var(--product-motion-easing-spring)';

export function MotionPage({ theme }: { theme: ProductTheme }) {
  // Duration includes a loop, so its button toggles; easing replays
  const [playing, setPlaying] = useState(false);
  const [easingPlays, setEasingPlays] = useState(0);
  const offsets = tokens.filter(
    (token) => token.path.startsWith('motion.') && token.type === 'dimension',
  );
  return (
    <ProductThemeScope theme={theme} key={theme}>
      <Section
        title="Duration"
        action={
          <MotionButton
            onClick={() => setPlaying((value) => !value)}
            playing={playing}
          />
        }>
        <ul className="token-list">
          {ofType('duration').map((token) => {
            const loop = token.path.endsWith('.loop');
            return (
              <li className="token-row" key={token.path}>
                <TokenName token={token} />
                <TrackDot
                  duration={`var(${token.variable})`}
                  easing={loop ? 'linear' : spring}
                  motion={playing ? (loop ? 'loop' : 'travel') : undefined}
                />
              </li>
            );
          })}
        </ul>
      </Section>
      <Section
        title="Easing and Offset"
        action={<MotionButton onClick={() => setEasingPlays((n) => n + 1)} />}>
        <ul className="token-list">
          {ofType('cubicBezier').map((token) => (
            <li className="token-row" key={token.path}>
              <TokenName token={token} />
              <TrackDot
                duration="var(--product-motion-duration-slow)"
                easing={`var(${token.variable})`}
                key={easingPlays}
                motion={easingPlays ? 'travel' : undefined}
              />
            </li>
          ))}
          {offsets.map((token) => (
            <li className="token-row" key={token.path}>
              <TokenName token={token} />
              <span>
                {/* A new key restarts the entrance on every play */}
                <span
                  className={`token-panel${easingPlays ? ' token-panel-enter' : ''}`}
                  key={easingPlays}
                  style={
                    {
                      '--app-motion-demo-offset': `var(${token.variable})`,
                      animationDuration: 'var(--product-motion-duration-slow)',
                      animationTimingFunction: spring,
                    } as CSSProperties
                  }>
                  Fades in as it rises
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </ProductThemeScope>
  );
}
