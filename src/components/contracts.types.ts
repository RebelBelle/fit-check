export type ContractPropType =
  | 'string'
  | 'number'
  | 'boolean'
  | { number: ContractNumberConstraints }
  | { enum: readonly string[] }
  | { array: ContractPropType; minItems?: number; maxItems?: number }
  | { oneOf: readonly ContractPropType[] }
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
  /** A prop or slot this prop only applies with, e.g. iconPosition needs icon. */
  requires?: string;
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

/** How a claim is verified: a named test, a manual check, or not yet. */
export type ContractClaimVerification =
  { type: 'test'; ref: string } | { type: 'manual' } | { type: 'unverified' };

/** One accessibility claim in a v2 contract, citing the requirements it meets. */
export type ContractA11yClaim = {
  id: string;
  label: string;
  claim: string;
  meets: readonly string[];
  verifiedBy: ContractClaimVerification;
};

type ComponentContractFields = {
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
  /** IDs of shared rules in requirements/*.md that this component must meet. */
  requirements?: readonly string[];
  tokens: readonly string[];
  composition: readonly string[];
  rules: readonly string[];
};

// v1 lists accessibility notes as prose; v2 lists claims. Keyed by
// schemaVersion until every contract is migrated.
export type ComponentContractV1 = ComponentContractFields & {
  schemaVersion: 1;
  a11y: readonly string[];
};

export type ComponentContractV2 = ComponentContractFields & {
  schemaVersion: 2;
  a11y: readonly ContractA11yClaim[];
};

export type ComponentContract = ComponentContractV1 | ComponentContractV2;

const isEnumPropType = (
  type: ContractPropType,
): type is { enum: readonly string[] } =>
  typeof type === 'object' && 'enum' in type;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isClaimVerification = (
  value: unknown,
): value is ContractClaimVerification =>
  isRecord(value) &&
  (value.type === 'test'
    ? typeof value.ref === 'string' &&
      value.ref.length > 0 &&
      Object.keys(value).length === 2
    : (value.type === 'manual' || value.type === 'unverified') &&
      Object.keys(value).length === 1);

const isA11yClaim = (value: unknown): value is ContractA11yClaim =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.label === 'string' &&
  typeof value.claim === 'string' &&
  isStringArray(value.meets) &&
  value.meets.length > 0 &&
  isClaimVerification(value.verifiedBy) &&
  Object.keys(value).every((key) =>
    ['id', 'label', 'claim', 'meets', 'verifiedBy'].includes(key),
  );

const isA11y = (schemaVersion: unknown, value: unknown) =>
  schemaVersion === 1
    ? isStringArray(value)
    : schemaVersion === 2 &&
      Array.isArray(value) &&
      value.every(isA11yClaim) &&
      new Set(value.map((claim) => claim.id)).size === value.length;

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

  if (!isRecord(value)) return false;
  if ('number' in value)
    return Object.keys(value).length === 1 && isNumberConstraints(value.number);
  if ('enum' in value)
    return Object.keys(value).length === 1 && isStringArray(value.enum);
  if ('array' in value) {
    const minItems = value.minItems;
    const maxItems = value.maxItems;
    return (
      isPropType(value.array) &&
      (!('minItems' in value) ||
        (typeof minItems === 'number' &&
          Number.isInteger(minItems) &&
          minItems >= 0)) &&
      (!('maxItems' in value) ||
        (typeof maxItems === 'number' &&
          Number.isInteger(maxItems) &&
          maxItems >= 0)) &&
      (typeof minItems !== 'number' ||
        typeof maxItems !== 'number' ||
        minItems <= maxItems) &&
      Object.keys(value).every((key) =>
        ['array', 'minItems', 'maxItems'].includes(key),
      )
    );
  }
  if ('oneOf' in value)
    return (
      Object.keys(value).length === 1 &&
      Array.isArray(value.oneOf) &&
      value.oneOf.length >= 2 &&
      value.oneOf.every(isPropType)
    );
  if ('component' in value)
    return Object.keys(value).length === 1 && value.component === true;
  if ('object' in value)
    return (
      Object.keys(value).length === 1 &&
      Array.isArray(value.object) &&
      value.object.every(isContractProp)
    );
  return false;
};

export const matchesContractPropType = (
  type: ContractPropType,
  value: unknown,
): boolean => {
  if (typeof type === 'string') {
    return type === 'number'
      ? typeof value === 'number' && Number.isFinite(value)
      : typeof value === type;
  }
  if ('number' in type) return matchesNumberConstraints(value, type.number);
  if ('enum' in type)
    return typeof value === 'string' && type.enum.includes(value);
  if ('array' in type) {
    return (
      Array.isArray(value) &&
      (type.minItems === undefined || value.length >= type.minItems) &&
      (type.maxItems === undefined || value.length <= type.maxItems) &&
      value.every((item) => matchesContractPropType(type.array, item))
    );
  }
  if ('oneOf' in type)
    return (
      type.oneOf.filter((candidate) =>
        matchesContractPropType(candidate, value),
      ).length === 1
    );
  if ('object' in type || 'component' in type) return isRecord(value);
  return false;
};

const isContractProp = (value: unknown): value is ContractProp => {
  if (
    !isRecord(value) ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.required !== 'boolean' ||
    !isPropType(value.type) ||
    ('when' in value && !isPropCondition(value.when)) ||
    ('requires' in value && typeof value.requires !== 'string')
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
    (value.schemaVersion !== 1 && value.schemaVersion !== 2) ||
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
    !isA11y(value.schemaVersion, value.a11y) ||
    (value.requirements !== undefined && !isStringArray(value.requirements)) ||
    !isStringArray(value.tokens) ||
    !isStringArray(value.composition) ||
    !isStringArray(value.rules)
  ) {
    throw new TypeError('Invalid component contract.');
  }

  const contract = value as unknown as ComponentContract;

  for (const prop of contract.props) {
    if (
      'default' in prop &&
      !matchesContractPropType(prop.type, prop.default)
    ) {
      throw new TypeError(`Invalid default for contract prop "${prop.name}".`);
    }
  }

  for (const prop of contract.props) {
    if (prop.requires === undefined) continue;
    const names = [...contract.props, ...contract.slots].map(
      (item) => item.name,
    );
    if (prop.requires === prop.name || !names.includes(prop.requires)) {
      throw new TypeError(
        `Contract prop "${prop.name}" requires an undeclared prop or slot.`,
      );
    }
  }

  for (const prop of contract.props) {
    if (!prop.when) continue;
    const conditionProp = contract.props.find(
      (item) => item.name === prop.when?.prop,
    );
    if (
      !conditionProp ||
      !matchesContractPropType(conditionProp.type, prop.when.equals)
    ) {
      throw new TypeError(
        `Invalid condition for contract prop "${prop.name}".`,
      );
    }
    if (
      prop.when.values?.some(
        (item) => !matchesContractPropType(prop.type, item),
      ) ||
      (prop.when.default !== undefined &&
        (!matchesContractPropType(prop.type, prop.when.default) ||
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
      !matchesContractPropType(conditionProp.type, slot.requiredWhen.equals)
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
    if (!matchesContractPropType(prop.type, variant.default)) {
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
