import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { ButtonIcon } from '../button';
import { Icon } from '../icon';
import { Input, type InputProps } from '../input';
import './Combobox.scss';

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export interface ComboboxProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'type' | 'endElement' | 'startIcon'
> {
  options: ComboboxOption[];
  /** Keeps any typed text as the value, so the options act as suggestions. */
  allowsCustomValue?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

const fold = (text: string) => text.trim().toLocaleLowerCase();

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      allowsCustomValue = false,
      value: valueProp,
      defaultValue = '',
      onValueChange,
      size = 'md',
      name,
      form,
      id,
      className,
      disabled,
      readOnly,
      onChange,
      onKeyDown,
      onClick,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listId = `${inputId}-list`;
    const inputRef = useRef<HTMLInputElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => inputRef.current!, []);

    const [ownValue, setOwnValue] = useState(defaultValue);
    // What was typed, and the value it belongs to: a value changed from
    // outside makes the text stale, so the label shows again.
    const [typed, setTyped] = useState<{ text: string; value: string }>();
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const value = valueProp ?? ownValue;
    const query = typed?.value === value ? typed.text : undefined;
    const text =
      query ??
      options.find((option) => option.value === value)?.label ??
      (allowsCustomValue ? value : '');
    const matches = options.filter((option) =>
      option.label.toLocaleLowerCase().includes(fold(query ?? '')),
    );
    // Suggestions get out of the way when there are none.
    const expanded =
      open &&
      !disabled &&
      !readOnly &&
      (matches.length > 0 || !allowsCustomValue);
    const listed = expanded && matches.length > 0;
    const activeId =
      listed && matches[activeIndex]
        ? `${inputId}-option-${activeIndex}`
        : undefined;

    const changeValue = (next: string) => {
      if (next === value) return;
      setOwnValue(next);
      onValueChange?.(next);
    };

    const show = (index = -1) => {
      if (disabled || readOnly) return;
      setOpen(true);
      setActiveIndex(index);
    };

    const hide = () => {
      setOpen(false);
      setActiveIndex(-1);
    };

    // Leaving the field: only a listed option may stay as the value.
    const commit = () => {
      hide();
      if (allowsCustomValue || query === undefined) return;
      const match = options.find(
        (option) => !option.disabled && fold(option.label) === fold(query),
      );
      if (!fold(query)) changeValue('');
      else if (match) changeValue(match.value);
      setTyped(undefined);
    };

    const pick = (option: ComboboxOption) => {
      if (option.disabled) return;
      changeValue(option.value);
      setTyped(undefined);
      hide();
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      const match = options.find(
        (option) => !option.disabled && fold(option.label) === fold(next),
      );
      const nextValue = allowsCustomValue ? (match?.value ?? next) : value;
      setTyped({ text: next, value: nextValue });
      changeValue(nextValue);
      show();
      onChange?.(event);
    };

    const enabled = matches.flatMap((option, index) =>
      option.disabled ? [] : [index],
    );

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      // Enter and arrows belong to the input method while composing text.
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      const { key } = event;

      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        const step = key === 'ArrowDown' ? 1 : -1;
        const at = enabled.indexOf(activeIndex);
        const from = at === -1 && step === -1 ? 0 : at;
        const next = enabled.at((from + step) % enabled.length) ?? -1;
        if (!expanded) show(event.altKey ? -1 : next);
        else setActiveIndex(next);
      } else if ((key === 'Home' || key === 'End') && activeId) {
        event.preventDefault();
        setActiveIndex(enabled.at(key === 'Home' ? 0 : -1) ?? -1);
      } else if (key === 'Enter' && expanded) {
        const active = matches[activeIndex];
        // Free text still submits the form; an unfinished choice does not.
        if (active || !allowsCustomValue) event.preventDefault();
        if (active) pick(active);
        else commit();
      } else if (key === 'Escape' && (expanded || text)) {
        // Kept from a surrounding dialog, which closes on the next Escape.
        event.preventDefault();
        event.stopPropagation();
        if (expanded) hide();
        else changeValue('');
        if (!expanded || !allowsCustomValue) setTyped(undefined);
      }
    };

    useEffect(() => {
      const owner = inputRef.current?.form;
      if (!owner) return;
      const reset = () => {
        setOwnValue(defaultValue);
        setTyped(undefined);
      };
      owner.addEventListener('reset', reset);
      return () => owner.removeEventListener('reset', reset);
    }, [defaultValue]);

    useLayoutEffect(() => {
      const popup = popupRef.current;
      const input = inputRef.current;
      if (!expanded || !popup || !input) return;
      // The top layer keeps the list above dialogs and clipping containers.
      popup.showPopover?.();

      const position = () => {
        const rect = input.getBoundingClientRect();
        const gap = 8;
        const below = window.innerHeight - rect.bottom - gap * 2;
        const above = rect.top - gap * 2;
        const flip = popup.scrollHeight > below && above > below;
        Object.assign(popup.style, {
          top: flip ? 'auto' : `${rect.bottom + gap}px`,
          bottom: flip ? `${window.innerHeight - rect.top + gap}px` : 'auto',
          left: `${rect.left}px`,
          width: `${rect.width}px`,
        });
        popup.style.setProperty(
          '--combobox-space',
          `${flip ? above : below}px`,
        );
      };

      position();
      window.addEventListener('resize', position);
      window.addEventListener('scroll', position, true);
      return () => {
        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
      };
    }, [expanded, matches.length]);

    useEffect(() => {
      if (activeId) {
        document.getElementById(activeId)?.scrollIntoView?.({
          block: 'nearest',
        });
      }
    }, [activeId]);

    const keepFocus = (event: MouseEvent) => event.preventDefault();

    return (
      <div
        className={className ? `combobox ${className}` : 'combobox'}
        data-size={size}>
        <Input
          {...props}
          ref={inputRef}
          id={inputId}
          size={size}
          form={form}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={listed}
          aria-controls={listed ? listId : undefined}
          aria-activedescendant={activeId}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onClick={(event: MouseEvent<HTMLInputElement>) => {
            if (!expanded) show();
            onClick?.(event);
          }}
          onBlur={(event: FocusEvent<HTMLInputElement>) => {
            commit();
            onBlur?.(event);
          }}
          endElement={
            <ButtonIcon
              label="Show Options"
              tabIndex={-1}
              aria-expanded={listed}
              onMouseDown={keepFocus}
              onClick={() => {
                inputRef.current?.focus();
                if (expanded) commit();
                else show();
              }}>
              <Icon icon={ChevronDown} size="sm" />
            </ButtonIcon>
          }
        />
        {name && (
          <input
            type="hidden"
            name={name}
            form={form}
            value={value}
            disabled={disabled}
          />
        )}
        <span className="combobox-status" role="status">
          {expanded && !listed ? 'No results' : ''}
        </span>
        {expanded && (
          <div
            ref={popupRef}
            className="combobox-popup"
            popover="manual"
            onMouseDown={keepFocus}>
            <span id={`${inputId}-list-name`} hidden>
              {props.label}
            </span>
            {listed ? (
              <ul
                className="combobox-list"
                id={listId}
                role="listbox"
                aria-labelledby={`${inputId}-list-name`}>
                {matches.map((option, index) => (
                  <li
                    key={option.value}
                    id={`${inputId}-option-${index}`}
                    className="combobox-option"
                    role="option"
                    aria-selected={option.value === value}
                    aria-disabled={option.disabled || undefined}
                    data-active={index === activeIndex || undefined}
                    onClick={() => pick(option)}>
                    {option.label}
                    {option.value === value && <Icon icon={Check} size="sm" />}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="combobox-empty" aria-hidden="true">
                No results
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);

Combobox.displayName = 'Combobox';
