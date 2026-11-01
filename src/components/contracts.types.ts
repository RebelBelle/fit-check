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
