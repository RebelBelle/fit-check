export type ContractPropType =
  | 'string'
  | 'number'
  | 'boolean'
  | { enum: readonly string[] }
  | { array: ContractPropType }
  | { object: readonly ContractProp[] }
  | { component: true };

export type ContractProp = {
  name: string;
  description: string;
  required: boolean;
  type: ContractPropType;
  default?: string | number | boolean;
};

export type ContractSlot = {
  name: string;
  description?: string;
  required?: boolean;
  contentType?: 'text' | 'component' | 'mixed';
  multiple?: boolean;
  components?: readonly ContractChildDefinition[];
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

const isPropType = (value: unknown): value is ContractPropType => {
  if (value === 'string' || value === 'number' || value === 'boolean') {
    return true;
  }

  if (!isRecord(value) || Object.keys(value).length !== 1) return false;
  if ('enum' in value) return isStringArray(value.enum);
  if ('array' in value) return isPropType(value.array);
  if ('component' in value) return value.component === true;
  if ('object' in value)
    return Array.isArray(value.object) && value.object.every(isContractProp);
  return false;
};

const matchesPropType = (type: ContractPropType, value: unknown): boolean =>
  typeof type === 'string'
    ? typeof value === type
    : isEnumPropType(type) &&
      typeof value === 'string' &&
      type.enum.includes(value);

const isContractProp = (value: unknown): value is ContractProp => {
  if (
    !isRecord(value) ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.required !== 'boolean' ||
    !isPropType(value.type)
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
            slot.components.every(isChildDefinition))),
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
