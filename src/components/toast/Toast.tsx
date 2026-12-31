import {
  Children,
  createContext,
  isValidElement,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { ButtonIcon } from '../button';
import { Callout, type CalloutProps, type CalloutVariant } from '../callout';
import { Icon } from '../icon';
import { Spinner } from '../spinner';
import './Toast.scss';

export type ToastVariant = CalloutVariant;

export type ToastProps = Omit<CalloutProps, 'icon' | 'onChange' | 'role'> & {
  /** One follow-up action, normally a small outline Button. */
  action?: ReactNode;
  /** Milliseconds before the toast dismisses itself. */
  duration?: number;
  /** Shows a spinner and keeps the toast until loading ends. */
  loading?: boolean;
  /** Called once the toast has left; remove it from the region here. */
  onDismiss: () => void;
};

export type ToastRegionProps = HTMLAttributes<HTMLElement> & {
  /** Names the landmark that holds the toasts. */
  label?: string;
  /** How many toasts show at once; older ones wait their turn. */
  limit?: number;
};

const ToastRegionContext = createContext({
  paused: false,
  overLimit: false,
  // The last toast to leave ends the hover, which it can never report itself.
  release: () => {},
});

// Where focus was before it entered the region, to hand back on dismissal.
const returnTargets = new WeakMap<Element, HTMLElement>();

// Pointer travel before a press counts as a swipe, and the least that dismisses
const SWIPE_SLOP = 5;
const SWIPE_MIN_DISTANCE = 48;

export function ToastRegion({
  label = 'Notifications',
  limit = 3,
  className,
  children,
  ...props
}: ToastRegionProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  // A removed toast never reports the pointer leaving, and a finger leaves the
  // screen after a tap, so watch for the pointer being used elsewhere.
  const regionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!hovered) return;
    const closeOutside = (event: Event) => {
      if (!regionRef.current?.contains(event.target as Node)) setHovered(false);
    };
    const events = ['pointerdown', 'pointermove'] as const;
    events.forEach((type) => document.addEventListener(type, closeOutside));
    return () =>
      events.forEach((type) =>
        document.removeEventListener(type, closeOutside),
      );
  }, [hovered]);

  const toasts = Children.toArray(children).filter(isValidElement);
  // Toasts stack until someone hovers or focuses them
  const expanded = hovered || focused;

  return (
    <section
      {...props}
      ref={regionRef}
      aria-label={label}
      className={[
        'toast-region',
        expanded && 'toast-region-expanded',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onBlur={(event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        const from = event.relatedTarget;
        if (
          from instanceof HTMLElement &&
          !event.currentTarget.contains(from)
        ) {
          returnTargets.set(event.currentTarget, from);
        }
        setFocused(true);
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') setHovered(false);
      }}>
      {/* Mounted before any toast, so each added one is announced. */}
      <div aria-atomic="false" className="toast-list" role="status">
        {toasts.map((toast, index) => (
          <ToastRegionContext
            key={toast.key}
            value={{
              paused: expanded || hidden,
              overLimit: index < toasts.length - limit,
              // With no toast left there is nothing to stay hovered over
              release: () => {
                if (toasts.length === 1) setHovered(false);
              },
            }}>
            {toast}
          </ToastRegionContext>
        ))}
      </div>
    </section>
  );
}

// Keeps keyboard users in place when the toast they are in goes away.
function moveFocusFrom(toast: HTMLElement) {
  const region = toast.closest('.toast-region');
  const next = [
    ...(region?.querySelectorAll<HTMLElement>(
      '.toast:not(.toast-leaving, [inert]) .toast-close button',
    ) ?? []),
  ].find((button) => !toast.contains(button));
  const target = next ?? (region && returnTargets.get(region));
  if (target?.isConnected) target.focus();
  else (document.activeElement as HTMLElement).blur();
}

export const Toast = forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      variant = 'info',
      title,
      children,
      action,
      duration = 5000,
      loading = false,
      onDismiss,
      className,
      ...props
    },
    ref,
  ) => {
    const { paused, overLimit, release } = useContext(ToastRegionContext);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [leaving, setLeaving] = useState(false);
    // Unfinished work, an error or an action must not vanish on its own
    const persistent =
      loading ||
      variant === 'error' ||
      Boolean(action) ||
      !Number.isFinite(duration);
    const running = !paused && !overLimit && !leaving;
    const remaining = useRef(duration);

    const dismiss = () => {
      const toast = rootRef.current!;
      if (toast.contains(document.activeElement)) moveFocusFrom(toast);
      release();
      setLeaving(true);
    };

    useEffect(() => {
      remaining.current = duration;
    }, [duration]);

    // A pause keeps the time left, in step with the countdown bar
    useEffect(() => {
      if (persistent || !running) return;
      const start = Date.now();
      const timer = setTimeout(() => setLeaving(true), remaining.current);
      return () => {
        clearTimeout(timer);
        remaining.current -= Date.now() - start;
      };
    }, [duration, persistent, running]);

    // A swipe toward the end edge, the way a toast leaves, dismisses it
    const swipe = useRef<{ x: number; distance: number } | null>(null);
    const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
      const control = (event.target as Element).closest('button, a, input');
      if (event.button !== 0 || control) return;
      swipe.current = { x: event.clientX, distance: 0 };
    };
    const moveSwipe = (event: PointerEvent<HTMLDivElement>) => {
      if (!swipe.current) return;
      const toast = event.currentTarget;
      const end = getComputedStyle(toast).direction === 'rtl' ? -1 : 1;
      const distance = (event.clientX - swipe.current.x) * end;
      if (!swipe.current.distance && Math.abs(distance) < SWIPE_SLOP) return;
      toast.setPointerCapture?.(event.pointerId);
      swipe.current.distance = distance;
      toast.style.transition = 'none';
      toast.style.translate = `${Math.max(distance, 0) * end}px`;
    };
    const endSwipe = (event: PointerEvent<HTMLDivElement>) => {
      if (!swipe.current) return;
      const toast = event.currentTarget;
      const enough = Math.max(toast.offsetWidth / 3, SWIPE_MIN_DISTANCE);
      const dismissed =
        event.type === 'pointerup' && swipe.current.distance >= enough;
      swipe.current = null;
      toast.style.transition = '';
      if (dismissed) dismiss();
      else toast.style.translate = '';
    };

    return (
      <div
        {...props}
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={[
          'toast',
          leaving && 'toast-leaving',
          overLimit && 'toast-over-limit',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        inert={overLimit}
        onPointerCancel={endSwipe}
        onPointerDown={startSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={endSwipe}
        onAnimationEnd={(event) => {
          if (leaving && event.target === event.currentTarget) onDismiss();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault();
            dismiss();
          }
        }}>
        <div className="toast-clip">
          {/* The region announces the toast, so Callout drops its own role. */}
          <Callout
            icon={
              loading ? (
                // The region announces it, so Spinner drops its own role
                <Spinner className="toast-spinner" role={undefined} />
              ) : undefined
            }
            role={undefined}
            title={title}
            variant={variant}>
            {children}
            {action && <div className="toast-action">{action}</div>}
          </Callout>
          <div className="toast-close">
            <ButtonIcon label="Dismiss" onClick={dismiss}>
              <Icon icon={X} />
            </ButtonIcon>
          </div>
          {!persistent && (
            <div aria-hidden="true" className="toast-countdown">
              <span
                key={duration}
                className={`toast-countdown-bar callout-${variant}`}
                style={
                  {
                    animationDuration: `${duration}ms`,
                    animationPlayState: running ? 'running' : 'paused',
                  } as CSSProperties
                }
              />
            </div>
          )}
        </div>
      </div>
    );
  },
);

Toast.displayName = 'Toast';
