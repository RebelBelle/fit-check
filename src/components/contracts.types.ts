export type ContractPropType =
  'string' | 'number' | 'boolean' | { enum: readonly string[] };

export type ContractProp = {
  name: string;
  description: string;
  required: boolean;
  type: ContractPropType;
  default?: string | number | boolean;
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
  slots: readonly {
    name: string;
    description?: string;
  }[];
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isPropType = (value: unknown): value is ContractPropType => {
  if (value === 'string' || value === 'number' || value === 'boolean') {
    return true;
  }

  return (
    isRecord(value) &&
    Object.keys(value).length === 1 &&
    isStringArray(value.enum)
  );
};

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
        (!('description' in slot) || typeof slot.description === 'string'),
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

  return value as unknown as ComponentContract;
}
