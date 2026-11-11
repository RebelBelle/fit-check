import type {
  ComponentContract,
  ContractChildDefinition,
  ContractPropType,
} from './contracts.types';
import { matchesContractPropType } from './contracts.types';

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
  | ButtonIconInstance
  | TooltipInstance
  | DropdownInstance
  | RadioGroupInstance
  | DialogInstance
  | SelectInstance
  | TabsInstance
  | FlexInstance
  | FormInstance
  | GridInstance;
export type CheckboxGroupChildInstance = {
  component: 'checkbox';
  props: Omit<CheckboxInstance['props'], 'value'> & { value: string };
  slots: CheckboxInstance['slots'];
};
export type InstanceContent = string | ComponentInstance | InstanceContent[];
export type ComponentContent = ComponentInstance | ComponentContent[];

export type ButtonInstance = {
  component: 'button';
  props: {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    iconPosition?: 'start' | 'end';
  };
  slots: {
    children: string;
    icon?: ComponentInstance;
  };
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
  props: {
    orientation?: 'vertical' | 'horizontal';
    headingLevel?: 2 | 3 | 4 | 5 | 6;
  };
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
    labelPosition?: 'start' | 'end';
    checked?: boolean;
    disabled?: boolean;
    className?: string;
  };
  slots: { label: string; hint?: string };
};

export type CheckboxGroupInstance = {
  component: 'checkboxGroup';
  props: {
    name: string;
    value?: string[];
    defaultValue?: string[];
    disabled?: boolean;
    required?: boolean;
    size?: 'sm' | 'md' | 'lg';
    orientation?: 'vertical' | 'horizontal';
    id?: string;
    className?: string;
  };
  slots: {
    legend: string;
    children: CheckboxGroupChildInstance | CheckboxGroupChildInstance[];
    hint?: string;
    error?: string;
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

export type ButtonIconInstance = {
  component: 'buttonIcon';
  props: {
    label: string;
    disabled?: boolean;
    loading?: boolean;
    type?: 'button' | 'submit' | 'reset';
    tooltip?: {
      placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
      open?: boolean;
    };
    className?: string;
  };
  slots: { children: ComponentInstance };
};

export type TooltipInstance = {
  component: 'tooltip';
  props: {
    content: string;
    placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
    open?: boolean;
  };
  slots: { children: ComponentInstance };
};

export type DropdownItemInstance = {
  label: string;
  icon: ComponentInstance;
  variant?: 'default' | 'danger';
  disabled?: boolean;
  submenu?: {
    label: string;
    icon: ComponentInstance;
    variant?: 'default' | 'danger';
    disabled?: boolean;
  }[];
};

export type DropdownInstance = {
  component: 'dropdown';
  props: {
    items: DropdownItemInstance[];
    trigger?: 'button' | 'icon';
    label?: string;
    showIcons?: boolean;
    closeOnBlur?: boolean;
  };
  slots: { triggerContent?: InstanceContent };
};

export type RadioInstance = {
  component: 'radio';
  props: { value: string; id?: string; disabled?: boolean; className?: string };
  slots: { label: string };
};

export type RadioGroupInstance = {
  component: 'radioGroup';
  props: {
    name: string;
    value?: string;
    defaultValue?: string;
    disabled?: boolean;
    required?: boolean;
    size?: 'sm' | 'md' | 'lg';
    orientation?: 'vertical' | 'horizontal';
    id?: string;
    className?: string;
  };
  slots: {
    legend: string;
    children: RadioInstance | RadioInstance[];
    hint?: string;
    error?: string;
  };
};

export type DialogInstance = {
  component: 'dialog';
  props: {
    open: boolean;
    variant?: 'default' | 'confirm';
    size?: 'sm' | 'md' | 'lg';
  };
  slots: {
    title?: string;
    children?: InstanceContent;
    footer?: InstanceContent;
  };
};

export type SelectOptionInstance = {
  component: 'option';
  props: { value: string; disabled?: boolean };
  slots: { children: string };
};

export type SelectOptgroupInstance = {
  component: 'optgroup';
  props: { label: string; disabled?: boolean };
  slots: { children: SelectOptionInstance | SelectOptionInstance[] };
};

export type SelectInstance = {
  component: 'select';
  props: {
    size?: 'sm' | 'md' | 'lg';
    id?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
  };
  slots: {
    label: string;
    children?:
      | SelectOptionInstance
      | SelectOptgroupInstance
      | (SelectOptionInstance | SelectOptgroupInstance)[];
    hint?: string;
    error?: string;
  };
};

export type TabDefinitionInstance = {
  component: 'tab';
  props: { value: string; disabled?: boolean };
  slots: { label: InstanceContent; content: InstanceContent };
};

export type TabsInstance = {
  component: 'tabs';
  props: {
    label: string;
    size?: 'sm' | 'md' | 'lg';
    indicator?: 'slide' | 'grow';
    value?: string;
    defaultValue?: string;
  };
  slots: { items: TabDefinitionInstance | TabDefinitionInstance[] };
};

export type FlexInstance = {
  component: 'flex';
  props: {
    direction?: 'row' | 'column';
    gap?: 'sm' | 'md' | 'lg';
    alignItems?: 'start' | 'center' | 'end' | 'stretch';
    justifyContent?: 'start' | 'center' | 'end' | 'between';
    wrap?: boolean;
    className?: string;
  };
  slots: { children?: InstanceContent };
};

export type FormInstance = {
  component: 'form';
  props: { className?: string; headingLevel?: 2 | 3 | 4 | 5 | 6 };
  slots: {
    title?: InstanceContent;
    description?: InstanceContent;
    children?: InstanceContent;
    actions?: ComponentInstance | ComponentInstance[];
  };
};

export type GridTrackWeight = 1 | 2 | 3 | 4;
export type GridWeightedTracks =
  | readonly [GridTrackWeight, GridTrackWeight]
  | readonly [GridTrackWeight, GridTrackWeight, GridTrackWeight]
  | readonly [
      GridTrackWeight,
      GridTrackWeight,
      GridTrackWeight,
      GridTrackWeight,
    ];
export type GridColumnLayout = GridTrackWeight | GridWeightedTracks;
export type GridInstance = {
  component: 'grid';
  props: {
    columns?: {
      base: GridColumnLayout;
      tablet?: GridColumnLayout;
      desktop?: GridColumnLayout;
    };
    gap?: 'sm' | 'md' | 'lg';
    alignItems?: 'start' | 'center' | 'end' | 'stretch';
    className?: string;
  };
  slots: { children?: InstanceContent };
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

export interface NormalizedObject {
  readonly [key: string]: NormalizedValue;
}

export type NormalizedValue =
  | string
  | number
  | boolean
  | NormalizedComponentInstance
  | readonly NormalizedValue[]
  | NormalizedObject;
export type NormalizedContent =
  string | NormalizedComponentInstance | readonly NormalizedContent[];

declare const normalizedInstanceBrand: unique symbol;

export type NormalizedComponentInstance = {
  readonly [normalizedInstanceBrand]: true;
  readonly component: string;
  readonly props: Readonly<Record<string, NormalizedValue>>;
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
  childDefinitions: readonly ContractChildDefinition[] = [],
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
    const childDefinition = childDefinitions.find(
      (item) => item.key === input.component,
    );
    if (
      (childDefinitions.length > 0 && !childDefinition) ||
      (childDefinitions.length === 0 &&
        !Object.hasOwn(contracts, input.component))
    ) {
      fail(
        'UNKNOWN_COMPONENT',
        [...path, 'component'],
        `Unknown component key "${input.component}".`,
      );
    }
    const contract = childDefinition ?? contracts[input.component];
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
    const normalizedProps: Record<string, NormalizedValue> = {};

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

      normalizedProps[name] = normalizePropValue(
        value,
        prop.type,
        contracts,
        propPath,
        ancestors,
      );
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
      const variantDefault = (
        'variants' in contract ? contract.variants : []
      ).find((variant) => variant.prop === prop.name)?.default;
      const conditionValue = prop.when
        ? getConditionValue(
            prop.when.prop,
            normalizedProps,
            input.props,
            contract,
          )
        : undefined;
      const conditionalDefault =
        prop.when && conditionValue === prop.when.equals
          ? prop.when.default
          : undefined;
      const defaultValue = conditionalDefault ?? prop.default ?? variantDefault;
      if (defaultValue !== undefined) {
        normalizedProps[prop.name] = defaultValue;
      }
    }

    for (const prop of contract.props) {
      if (!prop.when || !prop.when.values) continue;
      const conditionValue = getConditionValue(
        prop.when.prop,
        normalizedProps,
        input.props,
        contract,
      );
      if (
        conditionValue === prop.when.equals &&
        !prop.when.values.includes(String(normalizedProps[prop.name]))
      ) {
        fail(
          'INVALID_PROP_VALUE',
          [...path, 'props', prop.name],
          `Prop "${prop.name}" is not allowed for this component variant.`,
        );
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
        slot.multiple !== false,
        slot.components,
      );
    }

    for (const slot of contract.slots) {
      const slotPath = [...path, 'slots', slot.name];
      const required =
        slot.required === true ||
        (slot.requiredWhen !== undefined &&
          normalizedProps[slot.requiredWhen.prop] === slot.requiredWhen.equals);
      if (!Object.hasOwn(input.slots, slot.name)) {
        if (required) {
          fail(
            'MISSING_REQUIRED_SLOT',
            slotPath,
            `Required slot "${slot.name}" is missing.`,
          );
        }
        continue;
      }
      if (
        required &&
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

function getConditionValue(
  name: string,
  normalizedProps: Readonly<Record<string, NormalizedValue>>,
  inputProps: Record<string, unknown>,
  contract: ComponentContract | ContractChildDefinition,
): unknown {
  if (Object.hasOwn(normalizedProps, name)) return normalizedProps[name];
  if (Object.hasOwn(inputProps, name)) return inputProps[name];
  const prop = contract.props.find((item) => item.name === name);
  const variantDefault =
    'variants' in contract
      ? contract.variants.find((variant) => variant.prop === name)?.default
      : undefined;
  return prop?.default ?? variantDefault;
}

function normalizeContent(
  value: unknown,
  contentType: 'text' | 'component' | 'mixed',
  contracts: InstanceContracts,
  path: readonly InstancePathSegment[],
  ancestors: WeakSet<object>,
  multiple = true,
  childDefinitions: readonly ContractChildDefinition[] = [],
): NormalizedContent {
  if (typeof value === 'string' && contentType !== 'component') return value;

  if (Array.isArray(value)) {
    if (!multiple)
      fail('INVALID_SLOT_CONTENT', path, 'Slot accepts only one content item.');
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
          true,
          childDefinitions,
        ),
      );
    } finally {
      ancestors.delete(value);
    }
  }

  if (contentType !== 'text' && isPlainRecord(value)) {
    return normalizeNode(value, contracts, path, ancestors, childDefinitions);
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

function normalizePropValue(
  value: unknown,
  type: ContractPropType,
  contracts: InstanceContracts,
  path: readonly InstancePathSegment[],
  ancestors: WeakSet<object>,
): NormalizedValue {
  if (typeof type === 'string') {
    if (typeof value !== type)
      fail('INVALID_PROP_VALUE', path, 'Invalid prop value.');
    return value as string | number | boolean;
  }
  if ('oneOf' in type) {
    const matches = type.oneOf.filter((candidate) =>
      matchesContractPropType(candidate, value),
    );
    if (matches.length !== 1)
      fail('INVALID_PROP_VALUE', path, 'Invalid prop value.');
    return normalizePropValue(value, matches[0], contracts, path, ancestors);
  }
  if ('number' in type) {
    const { minimum, maximum, integer } = type.number;
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      (integer && !Number.isInteger(value)) ||
      (minimum !== undefined && value < minimum) ||
      (maximum !== undefined && value > maximum)
    ) {
      fail('INVALID_PROP_VALUE', path, 'Invalid prop value.');
    }
    return value;
  }
  if ('enum' in type) {
    if (typeof value !== 'string' || !type.enum.includes(value))
      fail('INVALID_PROP_VALUE', path, 'Invalid prop value.');
    return value;
  }
  if ('component' in type) {
    if (!isPlainRecord(value))
      fail('INVALID_PROP_VALUE', path, 'Expected a component instance.');
    return normalizeNode(value, contracts, path, ancestors);
  }
  if ('array' in type) {
    if (!Array.isArray(value))
      fail('INVALID_PROP_VALUE', path, 'Expected an array.');
    if (
      (type.minItems !== undefined && value.length < type.minItems) ||
      (type.maxItems !== undefined && value.length > type.maxItems)
    )
      fail('INVALID_PROP_VALUE', path, 'Invalid array length.');
    if (ancestors.has(value))
      fail(
        'NON_JSON_VALUE',
        path,
        'Instance data cannot contain circular references.',
      );
    assertJsonArray(value, path);
    ancestors.add(value);
    try {
      return value.map((item, index) =>
        normalizePropValue(
          item,
          type.array,
          contracts,
          [...path, index],
          ancestors,
        ),
      );
    } finally {
      ancestors.delete(value);
    }
  }
  if (!isPlainRecord(value))
    fail('INVALID_PROP_VALUE', path, 'Expected an object.');
  if (ancestors.has(value))
    fail(
      'NON_JSON_VALUE',
      path,
      'Instance data cannot contain circular references.',
    );
  assertJsonObject(value, path);
  ancestors.add(value);
  try {
    const fields = new Map(type.object.map((prop) => [prop.name, prop]));
    const normalized: Record<string, NormalizedValue> = {};
    for (const name of Object.keys(value)) {
      const field = fields.get(name);
      const fieldPath = [...path, name];
      if (!field)
        fail(
          'UNSUPPORTED_PROP',
          fieldPath,
          `Unsupported object field "${name}".`,
        );
      const item = value[name];
      if (
        typeof item === 'function' ||
        typeof item === 'symbol' ||
        typeof item === 'bigint' ||
        item === undefined ||
        (typeof item === 'number' && !Number.isFinite(item))
      )
        fail('NON_JSON_VALUE', fieldPath, 'Value is not JSON-compatible.');
      normalized[name] = normalizePropValue(
        item,
        field.type,
        contracts,
        fieldPath,
        ancestors,
      );
    }
    for (const field of type.object) {
      if (Object.hasOwn(value, field.name)) continue;
      const fieldPath = [...path, field.name];
      if (field.required)
        fail(
          'MISSING_REQUIRED_PROP',
          fieldPath,
          `Required field "${field.name}" is missing.`,
        );
      if (field.default !== undefined) normalized[field.name] = field.default;
    }
    return normalized;
  } finally {
    ancestors.delete(value);
  }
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
