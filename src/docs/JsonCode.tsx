import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

// Colors JSON tokens with the shared code-panel classes.
function highlightJsonLine(line: string) {
  const parts = line.split(
    /("(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b|[{}[\],:])/g,
  );

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('"')) {
      const isKey = parts.slice(index + 1).find((nextPart) => nextPart.trim());

      return (
        <span
          className={isKey === ':' ? 'code-attribute' : 'code-string'}
          key={index}>
          {part}
        </span>
      );
    }

    if (/^-?\d/.test(part)) {
      return (
        <span className="code-number" key={index}>
          {part}
        </span>
      );
    }

    if (/^(true|false|null)$/.test(part)) {
      return (
        <span className="code-component" key={index}>
          {part}
        </span>
      );
    }

    if (/^[{}[\],:]$/.test(part)) {
      return (
        <span className="code-muted" key={index}>
          {part}
        </span>
      );
    }

    return part;
  });
}

// A code panel showing JSON, as in the Code panel's JSON tab. With
// `copyable`, a copy icon sits in the heading's corner.
export function JsonCode({
  title,
  json,
  className,
  copyable = false,
  copyDisabled = false,
}: {
  title: string;
  json: string;
  className?: string;
  copyable?: boolean;
  copyDisabled?: boolean;
}) {
  // The last copy attempt, kept until the JSON changes.
  const [copy, setCopy] = useState<{ json: string; ok: boolean }>();
  const result = copy?.json === json ? copy : undefined;
  const label = !result ? 'Copy JSON' : result.ok ? 'Copied' : 'Copy failed';

  return (
    <div className={className ? `code-panel ${className}` : 'code-panel'}>
      <div className="code-heading">
        <span>
          <span className="code-mark" aria-hidden="true">
            ⌘
          </span>{' '}
          {title}
        </span>
        <span className="code-language">JSON</span>
        {copyable && (
          <button
            aria-label={label}
            className="btn btn-icon btn-sm code-copy"
            data-tooltip={label}
            disabled={copyDisabled}
            onClick={async () => {
              // The browser can refuse clipboard access; say so instead.
              const ok = await navigator.clipboard.writeText(json).then(
                () => true,
                () => false,
              );
              setCopy({ json, ok });
            }}
            type="button">
            {result?.ok ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      <pre>
        <code>
          {json.split('\n').map((line, index, lines) => (
            <span key={index}>
              {highlightJsonLine(line)}
              {index < lines.length - 1 ? '\n' : ''}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
