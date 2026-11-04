export type ContractPropType =
  | 'string'
  | 'number'
  | 'boolean'
  | { number: ContractNumberConstraints }
  | { enum: readonly string[] }
  | { array: ContractPropType }
  | { object: readonly ContractProp[] }
  | { component: true };

export type ContractNumberConstraints = {
  minimum?: number;
  maximum?: number;
  integer?: boolean;
};

export type ContractProp = {
  name: string;
  description: string;
  required: boolean;
  type: ContractPropType;
  default?: string | number | boolean;
  when?: {
    prop: string;
    equals: string;
    values?: readonly string[];
    default?: string | number | boolean;
  };
};

export type ContractCondition = { prop: string; equals: string };

export type ContractSlot = {
  name: string;
  description?: string;
  required?: boolean;
  contentType?: 'text' | 'component' | 'mixed';
  multiple?: boolean;
  components?: readonly ContractChildDefinition[];
  requiredWhen?: ContractCondition;
};

export type ContractChildDefinition = {
  key: string;
  name: string;
  props: readonly ContractProp[];
  slots: readonly ContractSlot[];
};

export type ComponentContract = {
  schemaVersion: 1;
  name: string;
  purpose: string;
  useInstead: readonly string[];
  variants: readonly {
    prop: string;
    values: readonly string[];
    default: string;
  }[];
  slots: readonly ContractSlot[];
  propsCoverage: 'selected' | 'complete';
  props: readonly ContractProp[];
  states: readonly string[];
  behaviour: readonly string[];
  layout: readonly string[];
  a11y: readonly string[];
  tokens: readonly string[];
  composition: readonly string[];
  rules: readonly string[];
};

const isEnumPropType = (
  type: ContractPropType,
): type is { enum: readonly string[] } =>
  typeof type === 'object' && 'enum' in type;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isNumberConstraints = (
  value: unknown,
): value is ContractNumberConstraints => {
  if (!isRecord(value) || Object.keys(value).length === 0) return false;

  const minimum = value.minimum;
  const maximum = value.maximum;
  return (
    (!('minimum' in value) ||
      (typeof minimum === 'number' && Number.isFinite(minimum))) &&
    (!('maximum' in value) ||
      (typeof maximum === 'number' && Number.isFinite(maximum))) &&
    (!('integer' in value) || typeof value.integer === 'boolean') &&
    Object.keys(value).every((key) =>
      ['minimum', 'maximum', 'integer'].includes(key),
    ) &&
    (typeof minimum !== 'number' ||
      typeof maximum !== 'number' ||
      minimum <= maximum)
  );
};

const matchesNumberConstraints = (
  value: unknown,
  constraints: ContractNumberConstraints,
) =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  (!constraints.integer || Number.isInteger(value)) &&
  (constraints.minimum === undefined || value >= constraints.minimum) &&
  (constraints.maximum === undefined || value <= constraints.maximum);

const isCondition = (value: unknown): value is ContractCondition =>
  isRecord(value) &&
  typeof value.prop === 'string' &&
  typeof value.equals === 'string' &&
  Object.keys(value).every((key) => key === 'prop' || key === 'equals');

const isPropCondition = (
  value: unknown,
): value is NonNullable<ContractProp['when']> =>
  isRecord(value) &&
  typeof value.prop === 'string' &&
  typeof value.equals === 'string' &&
  (!('values' in value) || isStringArray(value.values)) &&
  (!('default' in value) ||
    typeof value.default === 'string' ||
    typeof value.default === 'number' ||
    typeof value.default === 'boolean') &&
  Object.keys(value).every((key) =>
    ['prop', 'equals', 'values', 'default'].includes(key),
  );

const isPropType = (value: unknown): value is ContractPropType => {
  if (value === 'string' || value === 'number' || value === 'boolean') {
    return true;
  }

  if (!isRecord(value) || Object.keys(value).length !== 1) return false;
  if ('number' in value) return isNumberConstraints(value.number);
  if ('enum' in value) return isStringArray(value.enum);
  if ('array' in value) return isPropType(value.array);
  if ('component' in value) return value.component === true;
  if ('object' in value)
    return Array.isArray(value.object) && value.object.every(isContractProp);
  return false;
};

const matchesPropType = (type: ContractPropType, value: unknown): boolean =>
  typeof type === 'string'
    ? type === 'number'
      ? typeof value === 'number' && Number.isFinite(value)
      : typeof value === type
    : 'number' in type
      ? matchesNumberConstraints(value, type.number)
      : isEnumPropType(type) &&
        typeof value === 'string' &&
        type.enum.includes(value);

const isContractProp = (value: unknown): value is ContractProp => {
  if (
    !isRecord(value) ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.required !== 'boolean' ||
    !isPropType(value.type) ||
    ('when' in value && !isPropCondition(value.when))
  ) {
    return false;
  }

  return (
    !('default' in value) ||
    typeof value.default === 'string' ||
    typeof value.default === 'number' ||
    typeof value.default === 'boolean'
  );
};

export function validateComponentContract(value: unknown): ComponentContract {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 1 ||
    typeof value.name !== 'string' ||
    typeof value.purpose !== 'string' ||
    !isStringArray(value.useInstead) ||
    !Array.isArray(value.variants) ||
    !value.variants.every(
      (variant) =>
        isRecord(variant) &&
        typeof variant.prop === 'string' &&
        isStringArray(variant.values) &&
        typeof variant.default === 'string',
    ) ||
    !Array.isArray(value.slots) ||
    !value.slots.every(
      (slot) =>
        isRecord(slot) &&
        typeof slot.name === 'string' &&
        (!('description' in slot) || typeof slot.description === 'string') &&
        (!('required' in slot) || typeof slot.required === 'boolean') &&
        (!('contentType' in slot) ||
          slot.contentType === 'text' ||
          slot.contentType === 'component' ||
          slot.contentType === 'mixed') &&
        (!('multiple' in slot) || typeof slot.multiple === 'boolean') &&
        (!('components' in slot) ||
          (Array.isArray(slot.components) &&
            slot.components.every(isChildDefinition))) &&
        (!('requiredWhen' in slot) || isCondition(slot.requiredWhen)),
    ) ||
    (value.propsCoverage !== 'selected' &&
      value.propsCoverage !== 'complete') ||
    !Array.isArray(value.props) ||
    !value.props.every(isContractProp) ||
    !isStringArray(value.states) ||
    !isStringArray(value.behaviour) ||
    !isStringArray(value.layout) ||
    !isStringArray(value.a11y) ||
    !isStringArray(value.tokens) ||
    !isStringArray(value.composition) ||
    !isStringArray(value.rules)
  ) {
    throw new TypeError('Invalid component contract.');
  }

  const contract = value as unknown as ComponentContract;

  for (const prop of contract.props) {
    if ('default' in prop && !matchesPropType(prop.type, prop.default)) {
      throw new TypeError(`Invalid default for contract prop "${prop.name}".`);
    }
  }

  for (const prop of contract.props) {
    if (!prop.when) continue;
    const conditionProp = contract.props.find(
      (item) => item.name === prop.when?.prop,
    );
    if (
      !conditionProp ||
      !matchesPropType(conditionProp.type, prop.when.equals)
    ) {
      throw new TypeError(
        `Invalid condition for contract prop "${prop.name}".`,
      );
    }
    if (
      prop.when.values?.some((item) => !matchesPropType(prop.type, item)) ||
      (prop.when.default !== undefined &&
        (!matchesPropType(prop.type, prop.when.default) ||
          (prop.when.values &&
            !prop.when.values.includes(String(prop.when.default)))))
    ) {
      throw new TypeError(
        `Invalid conditional values for contract prop "${prop.name}".`,
      );
    }
  }

  for (const slot of contract.slots) {
    if (!slot.requiredWhen) continue;
    const conditionProp = contract.props.find(
      (item) => item.name === slot.requiredWhen?.prop,
    );
    if (
      !conditionProp ||
      !matchesPropType(conditionProp.type, slot.requiredWhen.equals)
    ) {
      throw new TypeError(
        `Invalid condition for contract slot "${slot.name}".`,
      );
    }
  }

  for (const variant of contract.variants) {
    if (!variant.values.includes(variant.default)) {
      throw new TypeError(
        `Invalid default for contract variant "${variant.prop}".`,
      );
    }

    const prop = contract.props.find((item) => item.name === variant.prop);
    if (!prop) {
      throw new TypeError(
        `Variant references undeclared prop "${variant.prop}".`,
      );
    }
    if (isEnumPropType(prop.type)) {
      const allowedValues = prop.type.enum;
      if (variant.values.some((item) => !allowedValues.includes(item))) {
        throw new TypeError(
          `Variant values exceed the enum for prop "${variant.prop}".`,
        );
      }
    }
    if (!matchesPropType(prop.type, variant.default)) {
      throw new TypeError(
        `Variant default does not match prop "${variant.prop}".`,
      );
    }
    if (prop?.default !== undefined && prop.default !== variant.default) {
      throw new TypeError(
        `Variant and prop defaults disagree for "${variant.prop}".`,
      );
    }
  }

  return contract;
}

function isChildDefinition(value: unknown): value is ContractChildDefinition {
  return (
    isRecord(value) &&
    typeof value.key === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.props) &&
    value.props.every(isContractProp) &&
    Array.isArray(value.slots) &&
    value.slots.every((slot) => isRecord(slot) && typeof slot.name === 'string')
  );
}
