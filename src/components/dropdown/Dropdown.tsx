import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ChevronDown, ChevronRight, Ellipsis } from 'lucide-react';
import { Icon } from '../icon';
import { createPortal } from 'react-dom';
import { Button, ButtonIcon } from '../button';
import './Dropdown.scss';
import '../focus.scss';

type DropdownItemOptions = {
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
};

export type DropdownSubmenuItem = DropdownItemOptions;

export type DropdownItem = DropdownItemOptions & {
  submenu?: DropdownSubmenuItem[];
};

export type DropdownProps = {
  items: DropdownItem[];
  trigger?: 'button' | 'icon';
  label?: string;
  showIcons?: boolean;
  triggerContent?: ReactNode;
  closeOnBlur?: boolean;
};

export function Dropdown({
  items,
  trigger = 'button',
  label = 'Actions',
  showIcons = true,
  triggerContent,
  closeOnBlur = true,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);
  const firstSubmenuItemRef = useRef<HTMLButtonElement>(null);
  const submenuTriggerRef = useRef<HTMLButtonElement>(null);
  // Each menu grows out of its trigger, so the origin is the trigger's corner.
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    transformOrigin: '',
  });
  const [submenuPosition, setSubmenuPosition] = useState({
    top: 0,
    left: 0,
    transformOrigin: '',
  });
  // Untransformed size, so a menu mid-animation still positions correctly.
  const sizeOf = (element: HTMLElement | null) =>
    element && { width: element.offsetWidth, height: element.offsetHeight };
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const shouldFocusSubmenu = useRef(false);
  const [theme, setTheme] = useState<string>();
  const [colorMode, setColorMode] = useState<string>();
  useLayoutEffect(() => {
    if (!open) return;

    const positionMenu = () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect();
      const menuRect = sizeOf(menuRef.current);
      if (!triggerRect || !menuRect) return;

      const gap = 8;
      const below = triggerRect.bottom + gap;
      const top =
        below + menuRect.height <= window.innerHeight - gap
          ? below
          : Math.max(gap, triggerRect.top - menuRect.height - gap);
      const left = Math.min(
        window.innerWidth - menuRect.width - gap,
        Math.max(gap, triggerRect.right - menuRect.width),
      );
      setMenuPosition({
        top,
        left,
        transformOrigin: `${triggerRect.right - left}px ${top >= triggerRect.bottom ? '0' : '100%'}`,
      });
    };

    positionMenu();
    firstItemRef.current?.focus();
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!activeSubmenu) return;

    const positionSubmenu = () => {
      const triggerRect = submenuTriggerRef.current?.getBoundingClientRect();
      const submenuRect = sizeOf(submenuRef.current);
      if (!triggerRect || !submenuRect) return;

      const gap = 8;
      const left =
        triggerRect.right + submenuRect.width + gap <= window.innerWidth - gap
          ? triggerRect.right + gap
          : Math.max(gap, triggerRect.left - submenuRect.width - gap);
      const top = Math.min(
        Math.max(gap, triggerRect.top),
        window.innerHeight - submenuRect.height - gap,
      );
      setSubmenuPosition({
        top,
        left,
        transformOrigin: `${left >= triggerRect.right ? '0' : '100%'} ${triggerRect.top - top + triggerRect.height / 2}px`,
      });
    };

    positionSubmenu();
    if (shouldFocusSubmenu.current) {
      firstSubmenuItemRef.current?.focus();
      shouldFocusSubmenu.current = false;
    }
    window.addEventListener('resize', positionSubmenu);
    window.addEventListener('scroll', positionSubmenu, true);
    return () => {
      window.removeEventListener('resize', positionSubmenu);
      window.removeEventListener('scroll', positionSubmenu, true);
    };
  }, [activeSubmenu]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target) &&
        !submenuRef.current?.contains(target)
      ) {
        setOpen(false);
        setActiveSubmenu(null);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [open]);

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '.dropdown-item:not(:disabled)',
      ) ?? [],
    );
    const currentIndex = menuItems.indexOf(
      document.activeElement as HTMLButtonElement,
    );

    if (event.key === 'Escape') {
      if (activeSubmenu) {
        setActiveSubmenu(null);
        submenuTriggerRef.current?.focus();
      } else {
        setOpen(false);
        triggerRef.current?.focus();
      }
    } else if (event.key === 'ArrowLeft' && activeSubmenu) {
      event.preventDefault();
      setActiveSubmenu(null);
      submenuTriggerRef.current?.focus();
    } else if (
      event.key === 'ArrowRight' &&
      document.activeElement instanceof HTMLButtonElement &&
      document.activeElement.dataset.submenu
    ) {
      event.preventDefault();
      openSubmenu(document.activeElement.dataset.submenu, true);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      menuItems[
        (currentIndex + direction + menuItems.length) % menuItems.length
      ]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      menuItems[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      menuItems.at(-1)?.focus();
    }
  }

  function openSubmenu(label: string, focus = false) {
    if (activeSubmenu === label && focus) {
      firstSubmenuItemRef.current?.focus();
      return;
    }
    shouldFocusSubmenu.current = focus;
    setActiveSubmenu(label);
  }

  function handleSubmenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const submenuItems = Array.from(
      submenuRef.current?.querySelectorAll<HTMLButtonElement>(
        '.dropdown-item:not(:disabled)',
      ) ?? [],
    );
    const currentIndex = submenuItems.indexOf(
      document.activeElement as HTMLButtonElement,
    );

    if (event.key === 'Escape' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveSubmenu(null);
      submenuTriggerRef.current?.focus();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      submenuItems[
        (currentIndex + direction + submenuItems.length) % submenuItems.length
      ]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      submenuItems[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      submenuItems.at(-1)?.focus();
    }
  }

  function selectItem(item: DropdownItem | DropdownSubmenuItem) {
    if ('submenu' in item && item.submenu?.length) {
      openSubmenu(item.label, true);
      return;
    }
    item.onSelect?.();
    setOpen(false);
    setActiveSubmenu(null);
  }

  const activeSubmenuItems = items.find(
    (item) => item.label === activeSubmenu,
  )?.submenu;

  const handleTriggerClick = () => {
    setTheme(
      triggerRef.current?.closest<HTMLElement>('.product-theme-scope')?.dataset
        .productTheme,
    );
    setColorMode(
      triggerRef.current?.closest<HTMLElement>('[data-color-mode]')?.dataset
        .colorMode,
    );
    setOpen((value) => {
      if (value) setActiveSubmenu(null);
      return !value;
    });
  };

  const triggerButton = triggerContent ? (
    <button
      aria-expanded={open}
      aria-haspopup="menu"
      aria-label={label}
      className="dropdown-custom-trigger"
      onClick={handleTriggerClick}
      ref={triggerRef}
      type="button">
      {triggerContent}
    </button>
  ) : trigger === 'icon' ? (
    <ButtonIcon
      aria-expanded={open}
      aria-haspopup="menu"
      label={label}
      onClick={handleTriggerClick}
      ref={triggerRef}>
      <Icon icon={Ellipsis} />
    </ButtonIcon>
  ) : (
    <Button
      aria-expanded={open}
      aria-haspopup="menu"
      className="dropdown-trigger"
      onClick={handleTriggerClick}
      ref={triggerRef}
      variant="secondary">
      {label}
      <Icon className="dropdown-chevron" icon={ChevronDown} size="sm" />
    </Button>
  );

  return (
    <div className="dropdown" ref={rootRef}>
      {triggerButton}
      {open &&
        createPortal(
          <>
            <div
              className="dropdown-menu product-theme-scope"
              data-product-theme={theme}
              data-color-mode={colorMode}
              onBlur={(event) => {
                const target = event.relatedTarget as Node | null;
                if (
                  !rootRef.current?.contains(target) &&
                  !menuRef.current?.contains(target) &&
                  !submenuRef.current?.contains(target)
                ) {
                  if (closeOnBlur) {
                    setOpen(false);
                    setActiveSubmenu(null);
                  }
                }
              }}
              onKeyDown={handleMenuKeyDown}
              ref={menuRef}
              role="menu"
              aria-label={label}
              style={menuPosition}>
              {items.map((item, index) => (
                <Fragment key={item.label}>
                  {item.variant === 'danger' && (
                    <div className="dropdown-separator" role="separator" />
                  )}
                  <button
                    aria-expanded={
                      item.submenu ? activeSubmenu === item.label : undefined
                    }
                    aria-haspopup={item.submenu ? 'menu' : undefined}
                    className={`dropdown-item${item.variant === 'danger' ? ' dropdown-item-danger' : ''}`}
                    data-submenu={item.submenu ? item.label : undefined}
                    disabled={item.disabled}
                    onClick={() => selectItem(item)}
                    onMouseEnter={() =>
                      setActiveSubmenu(item.submenu ? item.label : null)
                    }
                    ref={(node) => {
                      if (index === 0) firstItemRef.current = node;
                      if (item.submenu && activeSubmenu === item.label) {
                        submenuTriggerRef.current = node;
                      }
                    }}
                    role="menuitem"
                    type="button">
                    {showIcons && (
                      <span aria-hidden="true" className="dropdown-item-icon">
                        {item.icon}
                      </span>
                    )}
                    {item.label}
                    {item.submenu && (
                      <Icon
                        className="dropdown-submenu-arrow"
                        icon={ChevronRight}
                        size="sm"
                      />
                    )}
                  </button>
                </Fragment>
              ))}
            </div>
            {activeSubmenu && activeSubmenuItems && (
              <div
                aria-label={activeSubmenu}
                className="dropdown-menu dropdown-submenu product-theme-scope"
                data-product-theme={theme}
                data-color-mode={colorMode}
                onBlur={(event) => {
                  const target = event.relatedTarget as Node | null;
                  if (
                    !rootRef.current?.contains(target) &&
                    !menuRef.current?.contains(target) &&
                    !submenuRef.current?.contains(target)
                  ) {
                    setOpen(false);
                    setActiveSubmenu(null);
                  }
                }}
                onKeyDown={handleSubmenuKeyDown}
                ref={submenuRef}
                role="menu"
                style={submenuPosition}>
                {activeSubmenuItems.map((item, index) => (
                  <button
                    className={`dropdown-item${item.variant === 'danger' ? ' dropdown-item-danger' : ''}`}
                    disabled={item.disabled}
                    key={item.label}
                    onClick={() => selectItem(item)}
                    ref={index === 0 ? firstSubmenuItemRef : undefined}
                    role="menuitem"
                    type="button">
                    {showIcons && (
                      <span aria-hidden="true" className="dropdown-item-icon">
                        {item.icon}
                      </span>
                    )}
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </>,
          document.body,
        )}
    </div>
  );
}
