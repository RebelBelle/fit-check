import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import './Tabs.scss';
import '../focus.scss';

export type TabsItem = {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export type TabsSize = 'sm' | 'md' | 'lg';
export type TabsIndicator = 'slide' | 'grow';

export type TabsProps = {
  items: readonly TabsItem[];
  label: string;
  size?: TabsSize;
  indicator?: TabsIndicator;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

export function Tabs({
  items,
  label,
  size = 'md',
  indicator = 'slide',
  value,
  defaultValue,
  onValueChange,
}: TabsProps) {
  const baseId = useId();
  const enabledItems = items.filter((item) => !item.disabled);
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? enabledItems[0]?.value,
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedItem =
    items.find(
      (item) => item.value === (value ?? uncontrolledValue) && !item.disabled,
    ) ?? enabledItems[0];

  // The slide indicator is one shared underline, measured to the selected tab.
  const selectedIndex = selectedItem ? items.indexOf(selectedItem) : -1;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (indicator !== 'slide' || !list) return;
    const place = () => {
      const tab = tabRefs.current[selectedIndex];
      if (!tab) return;
      list.style.setProperty('--tabs-indicator-x', `${tab.offsetLeft}px`);
      list.style.setProperty('--tabs-indicator-width', `${tab.offsetWidth}px`);
      // Glide only after the first placement, so it never slides in from 0.
      requestAnimationFrame(() =>
        list.setAttribute('data-indicator-ready', ''),
      );
    };
    place();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [indicator, selectedIndex, size]);

  function activate(item: TabsItem) {
    if (item.disabled) return;
    if (value === undefined) setUncontrolledValue(item.value);
    onValueChange?.(item.value);
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    item: TabsItem,
  ) {
    const currentIndex = enabledItems.findIndex(
      (enabledItem) => enabledItem.value === item.value,
    );
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % enabledItems.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        (currentIndex - 1 + enabledItems.length) % enabledItems.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = enabledItems.length - 1;
    }

    if (nextIndex === undefined || enabledItems.length === 0) return;
    event.preventDefault();
    const nextItem = enabledItems[nextIndex];
    if (!nextItem) return;
    tabRefs.current[items.indexOf(nextItem)]?.focus();
    activate(nextItem);
  }

  return (
    <div className="tabs" data-size={size} data-indicator={indicator}>
      <div
        className="tabs-list"
        role="tablist"
        aria-label={label}
        ref={listRef}>
        {items.map((item, index) => {
          const tabId = `${baseId}-tab-${index}`;
          const panelId = `${baseId}-panel-${index}`;
          const selected = selectedItem?.value === item.value;

          return (
            <button
              key={item.value}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              className="tabs-tab"
              type="button"
              role="tab"
              id={tabId}
              aria-controls={panelId}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => activate(item)}
              onKeyDown={(event) => handleKeyDown(event, item)}>
              <span className="tabs-tab-label">{item.label}</span>
            </button>
          );
        })}
        {indicator === 'slide' && (
          <span className="tabs-indicator" aria-hidden="true" />
        )}
      </div>
      {items.map((item, index) => {
        const selected = selectedItem?.value === item.value;

        return (
          <div
            key={item.value}
            className="tabs-panel"
            role="tabpanel"
            id={`${baseId}-panel-${index}`}
            aria-labelledby={`${baseId}-tab-${index}`}
            tabIndex={0}
            hidden={!selected}>
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
