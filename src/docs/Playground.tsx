/* eslint-disable react-refresh/only-export-components -- The reset context is exported with the Playground that consumes it. */
import { createContext, use, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { CircleCheck, RotateCcw } from 'lucide-react';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { ProductTheme } from '../theming/types';

export const PlaygroundResetContext = createContext(() => {});
export const PlaygroundUsageTargetContext = createContext<HTMLElement | null>(
  null,
);
export const PlaygroundControlContext = createContext<
  ((legend: string, changed: boolean) => void) | null
>(null);

type CodeSampleProps = {
  component: string;
  props?: string;
  comment?: string;
  children?: ReactNode; // omit for self-closing components like Input
};

export function createCodeSample(
  component: string,
  props: string,
  comment?: string,
  children?: ReactNode,
): CodeSampleProps {
  return { component, props, comment, children };
}

function CodeSample({ component, props, comment, children }: CodeSampleProps) {
  return (
    <div className="code-panel">
      <div className="code-heading">
        <span>
          <span className="code-mark" aria-hidden="true">
            ⌘
          </span>{' '}
          Example
        </span>
        <span className="code-language">TSX</span>
      </div>
      <pre>
        <code>
          {comment && (
            <>
              <span className="code-muted">{comment}</span>
              {'\n'}
            </>
          )}
          <span className="code-muted">&lt;</span>
          <span className="code-component">{component}</span>
          {props && (
            <>
              {' '}
              <span className="code-attribute">{props}</span>
            </>
          )}
          {children ? (
            <>
              <span className="code-muted">&gt;</span>
              {'\n  '}
              {children}
              {'\n'}
              <span className="code-muted">&lt;/</span>
              <span className="code-component">{component}</span>
              <span className="code-muted">&gt;</span>
            </>
          ) : (
            <>
              {' '}
              <span className="code-muted">/&gt;</span>
            </>
          )}
          {'\n'}
        </code>
      </pre>
    </div>
  );
}

type PlaygroundProps = {
  label?: string;
  /** Temporary review marker for playgrounds generated from their contract. */
  contractDriven?: boolean;
  /** `fill` stretches the preview to the stage width; `centered` centers intrinsically sized components. */
  layout?: 'fill' | 'centered';
  theme: ProductTheme;
  preview: ReactNode;
  inspector: ReactNode;
  code: CodeSampleProps;
};

export function Playground({
  label,
  contractDriven = false,
  layout = 'fill',
  theme,
  preview,
  inspector,
  code,
}: PlaygroundProps) {
  const resetExample = use(PlaygroundResetContext);
  const usageTarget = use(PlaygroundUsageTargetContext);
  const playgroundLabel =
    label ?? `Interactive ${code.component.replace(/Group$/, '')} Example`;
  const [changedControls, setChangedControls] = useState<
    Record<string, boolean>
  >({});
  const hasChangedControls = Object.values(changedControls).some(Boolean);
  const reportControlChange = (legend: string, changed: boolean) => {
    setChangedControls((current) => ({ ...current, [legend]: changed }));
  };

  return (
    <>
      <section className="playground" aria-label={playgroundLabel}>
        <div className="playground-canvas">
          <div className="section-kicker">Preview</div>
          <ProductThemeScope className="preview-theme-scope" theme={theme}>
            <div
              className={
                layout === 'centered'
                  ? 'preview-stage preview-stage-centered'
                  : 'preview-stage'
              }>
              {preview}
            </div>
          </ProductThemeScope>
        </div>

        <div className="playground-inspector">
          <div className="inspector-heading">
            <div className="section-kicker">
              Playground
              {contractDriven && (
                <CircleCheck
                  aria-label="Generated from contract"
                  className="playground-contract-check"
                  role="img"
                />
              )}
            </div>
            <div className="inspector-heading-actions">
              <button
                aria-label="Reset Preview"
                className="inspector-reset"
                data-tooltip="Reset Preview"
                disabled={!hasChangedControls}
                onClick={resetExample}
                type="button">
                <RotateCcw aria-hidden="true" />
              </button>
            </div>
          </div>
          <PlaygroundControlContext value={reportControlChange}>
            {inspector}
          </PlaygroundControlContext>
        </div>
      </section>
      {usageTarget && createPortal(<CodeSample {...code} />, usageTarget)}
    </>
  );
}
