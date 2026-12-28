import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { ButtonIcon } from '../button';
import { Callout, type CalloutProps, type CalloutVariant } from '../callout';
import { Icon } from '../icon';
import './Toast.scss';

export type ToastVariant = CalloutVariant;

export type ToastProps = Omit<CalloutProps, 'onChange' | 'role'> & {
  /** One follow-up action, normally a small outline Button. */
  action?: ReactNode;
  /** Milliseconds before the toast dismisses itself. */
  duration?: number;
  /** Called once the toast has left; remove it from the region here. */
  onDismiss: () => void;
};

export type ToastRegionProps = HTMLAttributes<HTMLElement> & {
  /** Names the landmark that holds the toasts. */
  label?: string;
};

const ToastRegionContext = createContext({
  paused: false,
  // A removed toast never reports the pointer leaving, so it says so itself.
  release: () => {},
});

// Where focus was before it entered the region, to hand back on dismissal.
const returnTargets = new WeakMap<Element, HTMLElement>();

export function ToastRegion({
  label = 'Notifications',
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

  return (
    <section
      {...props}
      aria-label={label}
      className={className ? `toast-region ${className}` : 'toast-region'}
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
      onPointerLeave={() => setHovered(false)}>
      {/* Mounted before any toast, so each added one is announced. */}
      <div aria-atomic="false" className="toast-list" role="status">
        <ToastRegionContext
          value={{
            paused: hovered || focused || hidden,
            release: () => setHovered(false),
          }}>
          {children}
        </ToastRegionContext>
      </div>
    </section>
  );
}

// Keeps keyboard users in place when the toast they are in goes away.
function moveFocusFrom(toast: HTMLElement) {
  const region = toast.closest('.toast-region');
  const next = [
    ...(region?.querySelectorAll<HTMLElement>(
      '.toast:not(.toast-leaving) .toast-close button',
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
      onDismiss,
      className,
      ...props
    },
    ref,
  ) => {
    const { paused, release } = useContext(ToastRegionContext);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [leaving, setLeaving] = useState(false);
    // An error or an action must not vanish before people can use it.
    const persistent =
      variant === 'error' || Boolean(action) || !Number.isFinite(duration);

    const dismiss = () => {
      const toast = rootRef.current!;
      if (toast.contains(document.activeElement)) moveFocusFrom(toast);
      release();
      setLeaving(true);
    };

    useEffect(() => {
      if (persistent || paused || leaving) return;
      const timer = setTimeout(() => setLeaving(true), duration);
      return () => clearTimeout(timer);
    }, [duration, leaving, paused, persistent]);

    return (
      <div
        {...props}
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={['toast', leaving && 'toast-leaving', className]
          .filter(Boolean)
          .join(' ')}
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
          <Callout role={undefined} title={title} variant={variant}>
            {children}
            {action && <div className="toast-action">{action}</div>}
          </Callout>
          <div className="toast-close">
            <ButtonIcon label="Dismiss" onClick={dismiss}>
              <Icon icon={X} />
            </ButtonIcon>
          </div>
        </div>
      </div>
    );
  },
);

Toast.displayName = 'Toast';
