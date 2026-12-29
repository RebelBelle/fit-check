import {
  cloneElement,
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react';
import { createPortal } from 'react-dom';
import './Tooltip.scss';

const subscribeToNothing = () => () => {};

export type TooltipPlacement = 'auto' | 'top' | 'bottom' | 'left' | 'right';
type TooltipPosition = {
  top: number;
  left: number;
  side: Exclude<TooltipPlacement, 'auto'>;
};

type TooltipProps = {
  content: string;
  children: ReactElement<{
    'aria-describedby'?: string;
    'aria-label'?: string;
  }>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: TooltipPlacement;
};

export function Tooltip({
  content,
  children,
  open: openProp,
  onOpenChange,
  placement = 'auto',
}: TooltipProps) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  // The tooltip portals into document.body, which only exists in the browser.
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Escape hides the tooltip until hover and focus both end (WCAG 1.4.13).
  const [dismissed, setDismissed] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [theme, setTheme] = useState<string>();
  const [colorMode, setColorMode] = useState<string>();
  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    side: 'top',
  });
  const open = openProp ?? ((hovered || focused) && !dismissed);

  // Leaving the trigger or the tooltip closes after a short delay, so the
  // pointer can cross the gap between them and rest on the tooltip.
  const pointerEnter = () => {
    clearTimeout(closeTimer.current);
    setHovered(true);
    onOpenChange?.(true);
  };
  const pointerLeave = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setHovered(false);
      if (!focused) {
        setDismissed(false);
        onOpenChange?.(false);
      }
    }, 100);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;

    // Captured first, so Escape closes the tooltip before an enclosing dialog.
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setDismissed(true);
      onOpenChange?.(false);
    };

    document.addEventListener('keydown', dismissOnEscape, true);
    return () => {
      document.removeEventListener('keydown', dismissOnEscape, true);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open || openProp === undefined) return;

    const closeOnOutsidePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onOpenChange?.(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointerDown);
    };
  }, [open, openProp, onOpenChange]);

  useLayoutEffect(() => {
    if (!open) return;

    const placeTooltip = () => {
      const triggerRect = rootRef.current?.getBoundingClientRect();
      // Untransformed size, so the grow-in animation never skews placement.
      const tooltip = tooltipRef.current;
      const tooltipRect = tooltip && {
        width: tooltip.offsetWidth,
        height: tooltip.offsetHeight,
      };
      if (!triggerRect || !tooltipRect) return;

      const gap = 8;
      const spaces = {
        top: triggerRect.top - gap,
        bottom: window.innerHeight - triggerRect.bottom - gap,
        left: triggerRect.left - gap,
        right: window.innerWidth - triggerRect.right - gap,
      };
      const side =
        placement === 'auto'
          ? spaces.top >= tooltipRect.height
            ? 'top'
            : spaces.bottom >= tooltipRect.height
              ? 'bottom'
              : spaces.right >= tooltipRect.width
                ? 'right'
                : spaces.left >= tooltipRect.width
                  ? 'left'
                  : spaces.top >= spaces.bottom
                    ? 'top'
                    : 'bottom'
          : placement;
      const maxTop = Math.max(
        gap,
        window.innerHeight - tooltipRect.height - gap,
      );
      const maxLeft = Math.max(
        gap,
        window.innerWidth - tooltipRect.width - gap,
      );
      const centerTop =
        triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
      const centerLeft =
        triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
      const top = Math.max(
        gap,
        Math.min(
          side === 'top'
            ? triggerRect.top - tooltipRect.height - gap
            : side === 'bottom'
              ? triggerRect.bottom + gap
              : centerTop,
          maxTop,
        ),
      );
      const left = Math.max(
        gap,
        Math.min(
          side === 'left'
            ? triggerRect.left - tooltipRect.width - gap
            : side === 'right'
              ? triggerRect.right + gap
              : centerLeft,
          maxLeft,
        ),
      );
      setPosition({ top, left, side });
    };

    const scopedTheme = rootRef.current?.closest<HTMLElement>(
      '.product-theme-scope',
    )?.dataset.productTheme;
    const scopedColorMode =
      rootRef.current?.closest<HTMLElement>('[data-color-mode]')?.dataset
        .colorMode;
    if (
      scopedTheme &&
      (scopedTheme !== theme || scopedColorMode !== colorMode)
    ) {
      setTheme(scopedTheme);
      setColorMode(scopedColorMode);
      return;
    }

    placeTooltip();
    window.addEventListener('resize', placeTooltip);
    window.addEventListener('scroll', placeTooltip, true);
    return () => {
      window.removeEventListener('resize', placeTooltip);
      window.removeEventListener('scroll', placeTooltip, true);
    };
  }, [open, content, placement, theme, colorMode]);

  // A tooltip that repeats the trigger's name, as in ButtonIcon, would be read
  // twice, so it only describes the trigger when it adds something.
  const repeatsName = children.props['aria-label'] === content;
  const describedBy = [children.props['aria-describedby'], !repeatsName && id]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <span
        className="tooltip-anchor"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setFocused(false);
            if (!hovered) {
              setDismissed(false);
              onOpenChange?.(false);
            }
          }
        }}
        onFocus={() => {
          setFocused(true);
          onOpenChange?.(true);
        }}
        onClick={() => {
          if (open && openProp !== undefined) onOpenChange?.(false);
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') pointerEnter();
        }}
        onPointerLeave={pointerLeave}
        ref={rootRef}>
        {cloneElement(children, {
          'aria-describedby': describedBy || undefined,
        })}
      </span>
      {isClient &&
        createPortal(
          <span
            className={`tooltip tooltip-${position.side} product-theme-scope${open ? ' tooltip-open' : ''}`}
            data-product-theme={theme}
            data-color-mode={colorMode}
            hidden={!open}
            id={id}
            onPointerEnter={pointerEnter}
            onPointerLeave={pointerLeave}
            ref={tooltipRef}
            role="tooltip"
            style={position}>
            {content}
          </span>,
          document.body,
        )}
    </>
  );
}
