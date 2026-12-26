import { useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * Columns of decorative content that drift in alternating directions, with a
 * pause button. Small screens get a short area to scroll instead. The content is
 * inert: it can't be clicked, focused, or read.
 */
export function DriftingColumns({ columns }: { columns: ReactNode[] }) {
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const toggleLabel = playing ? 'Pause Motion' : 'Play Motion';
  const ToggleIcon = playing ? Pause : Play;

  return (
    <div className="drifting" data-playing={playing}>
      {/* Small screens scroll this by touch, so only the columns are inert. */}
      <div className="drifting-window" aria-hidden="true" tabIndex={-1}>
        {columns.map((content, index) => (
          <div className="drifting-column" inert key={index}>
            {/* Two copies, so the loop has no seam. */}
            <div className="drifting-set">{content}</div>
            <div className="drifting-set">{content}</div>
          </div>
        ))}
      </div>
      <button
        aria-label={toggleLabel}
        className="drifting-toggle"
        onClick={() => setPlaying((current) => !current)}
        title={toggleLabel}
        type="button">
        <ToggleIcon aria-hidden="true" fill="currentColor" />
      </button>
    </div>
  );
}
