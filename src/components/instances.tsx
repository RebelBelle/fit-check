import { createElement, Fragment, type ReactNode } from 'react';
import { Button, type ButtonProps } from './button';
import { Card, type CardProps } from './card';
import { Checkbox, type CheckboxProps } from './checkbox';
import { Avatar, type AvatarProps } from './avatar';
import { Input, type InputProps } from './input';
import { Switch, type SwitchProps } from './switch';
import { CheckboxGroup, type CheckboxGroupProps } from './checkbox-group';
import { Textarea, type TextareaProps } from './textarea';
import { IconButton, type IconButtonProps } from './button';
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

  const slots = Object.fromEntries(
    Object.entries(instance.slots).map(([name, content]) => [
      name,
      renderContent(content, renderers),
    ]),
  );
  return render({ ...instance.props, ...slots });
}

export function renderComponentInstance(
  instance: NormalizedComponentInstance,
  renderers: ReactRendererRegistry = reactRendererRegistry,
): ReactNode {
  return renderNormalizedInstance(instance, renderers);
}
