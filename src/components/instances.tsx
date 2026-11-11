import { createElement, Fragment, type ReactNode } from 'react';
import { Dialog, type DialogProps } from './dialog';
import { generatedReactRenderers } from './instance-renderers';
import type {
  NormalizedComponentInstance,
  NormalizedContent,
} from './instances.core';

export type ReactRenderer = (props: Record<string, unknown>) => ReactNode;
export type ReactRendererRegistry = Readonly<Record<string, ReactRenderer>>;

// Renderers come from the contracts; overrides supply what JSON cannot hold.
export const reactRendererRegistry = {
  ...generatedReactRenderers,
  // A JSON instance cannot carry a callback, so Dialog gets a no-op onClose.
  dialog: (props) =>
    createElement(Dialog, {
      ...props,
      onClose: () => undefined,
    } as unknown as DialogProps),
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
