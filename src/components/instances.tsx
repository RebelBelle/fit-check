import {
  createElement,
  Fragment,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button, type ButtonProps } from './button';
import { Card, type CardProps } from './card';
import { Checkbox, type CheckboxProps } from './checkbox';
import { Avatar, type AvatarProps } from './avatar';
import { Input, type InputProps } from './input';
import { Switch, type SwitchProps } from './switch';
import { CheckboxGroup, type CheckboxGroupProps } from './checkbox-group';
import { Textarea, type TextareaProps } from './textarea';
import { IconButton, type IconButtonProps } from './button';
import { Tooltip } from './tooltip';
import { RadioGroup, type RadioGroupProps } from './radio-group';
import { Radio, type RadioProps } from './radio';
import { Dropdown, type DropdownProps } from './dropdown';
import { Dialog, type DialogProps } from './dialog';
import { Select, type SelectProps } from './select';
import { Tabs, type TabsProps } from './tabs';
import { Flex, type FlexProps } from './flex';
import { Form, type FormProps } from './form';
import { Grid, type GridProps } from './grid';
import type {
  NormalizedComponentInstance,
  NormalizedContent,
} from './instances.core';

export type ReactRenderer = (props: Record<string, unknown>) => ReactNode;
export type ReactRendererRegistry = Readonly<Record<string, ReactRenderer>>;

export const reactRendererRegistry = {
  button: (props) => createElement(Button, props as ButtonProps),
  card: (props) => createElement(Card, props as CardProps),
  checkbox: (props) =>
    createElement(Checkbox, props as unknown as CheckboxProps),
  avatar: (props) => createElement(Avatar, props as AvatarProps),
  input: (props) => createElement(Input, props as unknown as InputProps),
  switch: (props) => createElement(Switch, props as SwitchProps),
  checkboxGroup: (props) =>
    createElement(CheckboxGroup, props as unknown as CheckboxGroupProps),
  textarea: (props) =>
    createElement(Textarea, props as unknown as TextareaProps),
  iconButton: (props) =>
    createElement(IconButton, props as unknown as IconButtonProps),
  tooltip: (props) => {
    const { trigger, ...tooltipProps } = props;
    return createElement(Tooltip, {
      ...tooltipProps,
      children: trigger as ReactElement<{ 'aria-describedby'?: string }>,
    } as Parameters<typeof Tooltip>[0]);
  },
  radioGroup: (props) =>
    createElement(RadioGroup, props as unknown as RadioGroupProps),
  radio: (props) => createElement(Radio, props as unknown as RadioProps),
  dropdown: (props) =>
    createElement(Dropdown, props as unknown as DropdownProps),
  dialog: (props) =>
    createElement(Dialog, {
      ...props,
      onClose: () => undefined,
    } as unknown as DialogProps),
  select: (props) => createElement(Select, props as unknown as SelectProps),
  tabs: (props) => createElement(Tabs, props as unknown as TabsProps),
  flex: (props) => createElement(Flex, props as FlexProps),
  form: (props) => createElement(Form, props as FormProps),
  grid: (props) => createElement(Grid, props as GridProps),
  option: (props) => createElement('option', props),
  optgroup: (props) => createElement('optgroup', props),
} satisfies ReactRendererRegistry;

function isContentArray(
  content: NormalizedContent,
): content is readonly NormalizedContent[] {
  return Array.isArray(content);
}

function renderContent(
  content: NormalizedContent,
  renderers: ReactRendererRegistry,
): ReactNode {
  if (typeof content === 'string') return content;
  if (isContentArray(content)) {
    return createElement(
      Fragment,
      null,
      ...content.map((item, index) =>
        createElement(Fragment, { key: index }, renderContent(item, renderers)),
      ),
    );
  }
  return renderNormalizedInstance(content, renderers);
}

function renderNormalizedInstance(
  instance: NormalizedComponentInstance,
  renderers: ReactRendererRegistry,
): ReactNode {
  const render = renderers[instance.component];
  if (!render) {
    throw new TypeError(
      `No React renderer is registered for "${instance.component}".`,
    );
  }

  const props = Object.fromEntries(
    Object.entries(instance.props).map(([name, value]) => [
      name,
      renderPropValue(value, renderers),
    ]),
  );
  const slots: Record<string, unknown> = Object.fromEntries(
    Object.entries(instance.slots)
      .filter(([name]) => instance.component !== 'tabs' || name !== 'items')
      .map(([name, content]) => [name, renderContent(content, renderers)]),
  );
  if (instance.component === 'tabs') {
    const entries = instance.slots.items;
    const items = Array.isArray(entries) ? entries : [entries];
    slots.items = items.map((item) => {
      const tab = item as NormalizedComponentInstance;
      return {
        ...tab.props,
        label: renderContent(tab.slots.label, renderers),
        content: renderContent(tab.slots.content, renderers),
      };
    });
  }
  return render({ ...props, ...slots });
}

function renderPropValue(
  value: unknown,
  renderers: ReactRendererRegistry,
): unknown {
  if (Array.isArray(value))
    return value.map((item) => renderPropValue(item, renderers));
  if (typeof value === 'object' && value !== null) {
    if ('component' in value && 'props' in value && 'slots' in value) {
      return renderNormalizedInstance(
        value as NormalizedComponentInstance,
        renderers,
      );
    }
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        renderPropValue(item, renderers),
      ]),
    );
  }
  return value;
}

export function renderComponentInstance(
  instance: NormalizedComponentInstance,
  renderers: ReactRendererRegistry = reactRendererRegistry,
): ReactNode {
  return renderNormalizedInstance(instance, renderers);
}
