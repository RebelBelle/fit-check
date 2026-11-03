import type { ComponentContract } from './contracts.types';

export type InstanceContracts = Readonly<Record<string, ComponentContract>>;
export type InstancePathSegment = string | number;
export type ComponentInstance =
  | ButtonInstance
  | CheckboxInstance
  | CardInstance
  | AvatarInstance
  | InputInstance
  | SwitchInstance
  | CheckboxGroupInstance
  | TextareaInstance
  | IconButtonInstance;
export type InstanceContent = string | ComponentInstance | InstanceContent[];
export type ComponentContent = ComponentInstance | ComponentContent[];

export type ButtonInstance = {
  component: 'button';
  props: {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
  };
  slots: { children: string };
};

export type CheckboxInstance = {
  component: 'checkbox';
  props: {
    size?: 'sm' | 'md' | 'lg';
    id?: string;
    value?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    disabled?: boolean;
    required?: boolean;
    className?: string;
  };
  slots: { label: string; hint?: string; error?: string };
};

export type CardInstance = {
  component: 'card';
  props: { layout?: 'vertical' | 'horizontal' };
  slots: {
    image?: InstanceContent;
    title?: InstanceContent;
    titleActions?: ComponentInstance | ComponentInstance[];
    children?: InstanceContent;
  };
};

export type AvatarInstance = {
  component: 'avatar';
  props: {
    name?: string;
    src?: string;
    initials?: string;
    size?: 'sm' | 'md' | 'lg';
  };
  slots: Record<string, never>;
};

export type InputInstance = {
  component: 'input';
  props: {
    size?: 'sm' | 'md' | 'lg';
    type?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
  };
  slots: { label: string; hint?: string; error?: string };
};

export type SwitchInstance = {
  component: 'switch';
  props: {
    size?: 'sm' | 'md' | 'lg';
    labelPosition?: 'left' | 'right';
    checked?: boolean;
    disabled?: boolean;
    className?: string;
  };
  slots: { label: string };
};

export type CheckboxGroupInstance = {
  component: 'checkboxGroup';
  props: {
    name: string;
    disabled?: boolean;
    required?: boolean;
    size?: 'sm' | 'md' | 'lg';
    orientation?: 'vertical' | 'horizontal';
  };
  slots: {
    legend: string;
    children: ComponentContent;
  };
};

export type TextareaInstance = {
  component: 'textarea';
  props: {
    size?: 'sm' | 'md' | 'lg';
    rows?: number;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
  };
  slots: { label: string; hint?: string; error?: string };
};

export type IconButtonInstance = {
  component: 'iconButton';
  props: {
    label: string;
    disabled?: boolean;
    loading?: boolean;
    type?: 'button' | 'submit' | 'reset';
    className?: string;
  };
  slots: { children: ComponentContent };
};

export type InstanceErrorCode =
  | 'INVALID_INSTANCE'
  | 'NON_JSON_VALUE'
  | 'UNSUPPORTED_FIELD'
  | 'UNKNOWN_COMPONENT'
  | 'UNSUPPORTED_PROP'
  | 'MISSING_REQUIRED_PROP'
  | 'INVALID_PROP_VALUE'
  | 'UNDECLARED_SLOT'
  | 'MISSING_REQUIRED_SLOT'
  | 'INVALID_SLOT_CONTENT'
  | 'BLANK_REQUIRED_SLOT';

export class InstanceValidationError extends Error {
  readonly code: InstanceErrorCode;
  readonly path: readonly InstancePathSegment[];

  constructor(
    code: InstanceErrorCode,
    path: readonly InstancePathSegment[],
    message: string,
  ) {
    super(message);
    this.name = 'InstanceValidationError';
    this.code = code;
    this.path = path;
  }
}

export type NormalizedContent =
  string | NormalizedComponentInstance | readonly NormalizedContent[];

declare const normalizedInstanceBrand: unique symbol;

export type NormalizedComponentInstance = {
  readonly [normalizedInstanceBrand]: true;
  readonly component: string;
  readonly props: Readonly<Record<string, string | number | boolean>>;
  readonly slots: Readonly<Record<string, NormalizedContent>>;
};

function fail(
  code: InstanceErrorCode,
  path: readonly InstancePathSegment[],
  message: string,
): never {
  throw new InstanceValidationError(code, path, message);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function assertJsonObject(
  value: Record<string, unknown>,
  path: readonly InstancePathSegment[],
) {
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') {
      fail(
        'NON_JSON_VALUE',
        path,
        'Instance objects cannot contain symbol keys.',
      );
    }

    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor?.enumerable || !('value' in descriptor)) {
      fail(
        'NON_JSON_VALUE',
        [...path, key],
        'Instance object fields must be enumerable JSON data.',
      );
    }
  }
}

function assertJsonArray(
  value: unknown[],
  path: readonly InstancePathSegment[],
) {
  const keys = Reflect.ownKeys(value).filter((key) => key !== 'length');
  if (
    keys.length !== value.length ||
    keys.some(
      (key) =>
        typeof key !== 'string' ||
        !/^(0|[1-9]\d*)$/.test(key) ||
        Number(key) >= value.length,
    )
  ) {
    fail(
      'NON_JSON_VALUE',
      path,
      'Instance arrays must contain only indexed JSON data.',
    );
  }

  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor?.enumerable || !('value' in descriptor)) {
      fail(
        'NON_JSON_VALUE',
        [...path, index],
        'Instance arrays must contain JSON data.',
      );
    }
  }
}

export function normalizeInstance(
  input: unknown,
  contracts: InstanceContracts,
): NormalizedComponentInstance {
  return normalizeNode(input, contracts, [], new WeakSet());
}

function normalizeNode(
  input: unknown,
  contracts: InstanceContracts,
  path: readonly InstancePathSegment[],
  ancestors: WeakSet<object>,
): NormalizedComponentInstance {
  if (!isPlainRecord(input)) {
    fail('INVALID_INSTANCE', path, 'Expected a component instance object.');
  }
  if (ancestors.has(input)) {
    fail(
      'NON_JSON_VALUE',
      path,
      'Instance data cannot contain circular references.',
    );
  }

  ancestors.add(input);
  try {
    assertJsonObject(input, path);

    for (const key of Object.keys(input)) {
      if (key !== 'component' && key !== 'props' && key !== 'slots') {
        fail(
          'UNSUPPORTED_FIELD',
          [...path, key],
          `Unsupported instance field "${key}".`,
        );
      }
    }

    if (typeof input.component !== 'string') {
      fail(
        'INVALID_INSTANCE',
        [...path, 'component'],
        'Component key must be a string.',
      );
    }
    if (!Object.hasOwn(contracts, input.component)) {
      fail(
        'UNKNOWN_COMPONENT',
        [...path, 'component'],
        `Unknown component key "${input.component}".`,
      );
    }
    const contract = contracts[input.component];
    if (!isPlainRecord(input.props)) {
      fail(
        'INVALID_INSTANCE',
        [...path, 'props'],
        'Props must be a JSON object.',
      );
    }
    if (!isPlainRecord(input.slots)) {
      fail(
        'INVALID_INSTANCE',
        [...path, 'slots'],
        'Slots must be a JSON object.',
      );
    }
    assertJsonObject(input.props, [...path, 'props']);
    assertJsonObject(input.slots, [...path, 'slots']);

    const propDefinitions = new Map(
      contract.props.map((prop) => [prop.name, prop]),
    );
    const normalizedProps: Record<string, string | number | boolean> = {};

    for (const name of Object.keys(input.props)) {
      const prop = propDefinitions.get(name);
      const propPath = [...path, 'props', name];
      if (!prop) {
        fail(
          'UNSUPPORTED_PROP',
          propPath,
          `Unsupported prop "${name}" for ${contract.name}.`,
        );
      }

      const value = input.props[name];
      if (
        typeof value === 'function' ||
        typeof value === 'symbol' ||
        typeof value === 'bigint' ||
        (typeof value === 'number' && !Number.isFinite(value)) ||
        value === undefined
      ) {
        fail(
          'NON_JSON_VALUE',
          propPath,
          `Prop "${name}" is not JSON-compatible.`,
        );
      }

      const valid =
        typeof prop.type === 'string'
          ? typeof value === prop.type
          : typeof value === 'string' && prop.type.enum.includes(value);
      if (!valid) {
        fail(
          'INVALID_PROP_VALUE',
          propPath,
          `Invalid value for prop "${name}".`,
        );
      }
      normalizedProps[name] = value as string | number | boolean;
    }

    for (const prop of contract.props) {
      if (Object.hasOwn(input.props, prop.name)) continue;
      const propPath = [...path, 'props', prop.name];
      if (prop.required) {
        fail(
          'MISSING_REQUIRED_PROP',
          propPath,
          `Required prop "${prop.name}" is missing.`,
        );
      }
      const variantDefault = contract.variants.find(
        (variant) => variant.prop === prop.name,
      )?.default;
      const defaultValue = prop.default ?? variantDefault;
      if (defaultValue !== undefined) {
        normalizedProps[prop.name] = defaultValue;
      }
    }

    const slotDefinitions = new Map(
      contract.slots.map((slot) => [slot.name, slot]),
    );
    const normalizedSlots: Record<string, NormalizedContent> = {};

    for (const name of Object.keys(input.slots)) {
      const slot = slotDefinitions.get(name);
      const slotPath = [...path, 'slots', name];
      if (!slot) {
        fail(
          'UNDECLARED_SLOT',
          slotPath,
          `Undeclared slot "${name}" for ${contract.name}.`,
        );
      }
      normalizedSlots[name] = normalizeContent(
        input.slots[name],
        slot.contentType ?? 'text',
        contracts,
        slotPath,
        ancestors,
      );
    }

    for (const slot of contract.slots) {
      const slotPath = [...path, 'slots', slot.name];
      if (!Object.hasOwn(input.slots, slot.name)) {
        if (slot.required) {
          fail(
            'MISSING_REQUIRED_SLOT',
            slotPath,
            `Required slot "${slot.name}" is missing.`,
          );
        }
        continue;
      }
      if (
        slot.required &&
        slot.contentType === 'text' &&
        !hasNonBlankText(normalizedSlots[slot.name])
      ) {
        fail(
          'BLANK_REQUIRED_SLOT',
          slotPath,
          `Required text slot "${slot.name}" cannot be blank.`,
        );
      }
    }

    return {
      component: input.component,
      props: normalizedProps,
      slots: normalizedSlots,
    } as NormalizedComponentInstance;
  } finally {
    ancestors.delete(input);
  }
}

function normalizeContent(
  value: unknown,
  contentType: 'text' | 'component' | 'mixed',
  contracts: InstanceContracts,
  path: readonly InstancePathSegment[],
  ancestors: WeakSet<object>,
): NormalizedContent {
  if (typeof value === 'string' && contentType !== 'component') return value;

  if (Array.isArray(value)) {
    if (ancestors.has(value)) {
      fail(
        'NON_JSON_VALUE',
        path,
        'Instance content cannot contain circular references.',
      );
    }
    assertJsonArray(value, path);
    ancestors.add(value);
    try {
      return value.map((item, index) =>
        normalizeContent(
          item,
          contentType,
          contracts,
          [...path, index],
          ancestors,
        ),
      );
    } finally {
      ancestors.delete(value);
    }
  }

  if (contentType !== 'text' && isPlainRecord(value)) {
    return normalizeNode(value, contracts, path, ancestors);
  }

  if (
    typeof value === 'function' ||
    typeof value === 'symbol' ||
    typeof value === 'bigint' ||
    value === undefined ||
    (typeof value === 'number' && !Number.isFinite(value))
  ) {
    fail('NON_JSON_VALUE', path, 'Slot content is not JSON-compatible.');
  }
  fail(
    'INVALID_SLOT_CONTENT',
    path,
    'Slot content does not match its declared type.',
  );
}

function hasNonBlankText(content: NormalizedContent): boolean {
  if (typeof content === 'string') return content.trim().length > 0;
  if (Array.isArray(content)) return content.some(hasNonBlankText);
  return false;
}

export function serializeInstance(
  instance: NormalizedComponentInstance,
): string {
  const serialized = JSON.stringify(instance);
  if (serialized === undefined) {
    fail('NON_JSON_VALUE', [], 'Normalized instance could not be serialized.');
  }
  return serialized;
}
