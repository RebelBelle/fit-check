import {
  validateComponentContract,
  type ComponentContract,
} from '../components/contracts.types';

// The New Component draft: a structured form that builds a component contract.
// People see "component"; the contract is the format underneath.

export const newComponentSlug = 'new-component';

export type DraftPropType = 'string' | 'boolean' | 'enum' | 'number';
export type DraftContentType = 'text' | 'component' | 'mixed';

export type DraftProp = {
  name: string;
  description: string;
  type: DraftPropType;
  /** Comma-separated enum values. */
  values: string;
  min: string;
  max: string;
  required: boolean;
  default: string;
  /** Enum props only: shown as a visual variant. */
  variant: boolean;
};

export type DraftSlot = {
  name: string;
  description: string;
  contentType: DraftContentType;
  required: boolean;
  /** Names of existing components this slot is meant to hold. */
  components: string[];
};

export type ComponentDraft = {
  name: string;
  purpose: string;
  props: DraftProp[];
  slots: DraftSlot[];
  /** States picked from the design system's shared states. */
  states: string[];
  /** Comma-separated states the design system does not have yet. */
  newStates: string;
};

export const emptyDraft: ComponentDraft = {
  name: '',
  purpose: '',
  props: [],
  slots: [],
  states: [],
  newStates: '',
};

export const newProp = (): DraftProp => ({
  name: '',
  description: '',
  type: 'string',
  values: '',
  min: '',
  max: '',
  required: false,
  default: '',
  variant: false,
});

export const newSlot = (): DraftSlot => ({
  name: '',
  description: '',
  contentType: 'text',
  required: false,
  components: [],
});

/** States two or more existing components use, in order of use. */
export function sharedStates(contracts: readonly ComponentContract[]) {
  const counts = new Map<string, number>();
  for (const state of contracts.flatMap((contract) => contract.states)) {
    counts.set(state, (counts.get(state) ?? 0) + 1);
  }
  return [...counts]
    .filter(([state, count]) => state && count >= 2)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .map(([state]) => state);
}

/** A component name: Title Case words, such as Status Badge. */
export const titleCaseName = /^[A-Z][A-Za-z0-9 ]*$/;
/** A prop or slot name: camelCase, such as iconPosition. */
export const camelCaseName = /^[a-z][A-Za-z0-9]*$/;

// Words in any typed form: "icon position", "icon-position", "iconPosition".
const words = (text: string) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1);

/** Formats a typed name as camelCase: "Icon position" → iconPosition. */
export const toCamelCase = (text: string) =>
  words(text)
    .map((word, i) => (i === 0 ? word.toLowerCase() : capitalize(word)))
    .join('');

/** Formats a comma-separated list as camelCase items. */
export const toCamelCaseList = (text: string) =>
  list(text).map(toCamelCase).filter(Boolean).join(', ');

/** Formats a typed component name as Title Case words: Status Badge. */
export const toTitleCaseName = (text: string) =>
  words(text).map(capitalize).join(' ');

const orList = (names: readonly string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`;

export const list = (text: string) =>
  text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

function propType(prop: DraftProp) {
  if (prop.type === 'enum') return { enum: list(prop.values) };
  if (prop.type === 'number') {
    const bounds = {
      ...(prop.min.trim() ? { minimum: Number(prop.min) } : {}),
      ...(prop.max.trim() ? { maximum: Number(prop.max) } : {}),
    };
    return Object.keys(bounds).length ? { number: bounds } : 'number';
  }
  return prop.type;
}

function propDefault(prop: DraftProp) {
  const value = prop.default.trim();
  if (prop.type === 'enum') {
    // A variant always has a default; the first value stands in.
    return value || (prop.variant ? list(prop.values)[0] : undefined);
  }
  if (!value) return undefined;
  if (prop.type === 'boolean') return value === 'true';
  if (prop.type === 'number') return Number(value);
  return value;
}

/**
 * Only a text or number prop with no default can be required: a default
 * always makes a prop optional, and list and on/off props get one.
 */
export const canBeRequired = (prop: DraftProp) =>
  (prop.type === 'string' || prop.type === 'number') &&
  propDefault(prop) === undefined;

/** Builds the contract JSON the scaffold reads. */
export function draftToContract(draft: ComponentDraft) {
  const props = draft.props.map((prop) => {
    const value = propDefault(prop);
    return {
      name: prop.name.trim(),
      description: prop.description.trim(),
      required: prop.required && canBeRequired(prop),
      type: propType(prop),
      ...(value === undefined ? {} : { default: value }),
    };
  });
  return {
    schemaVersion: 2,
    name: draft.name.trim(),
    purpose: draft.purpose.trim(),
    useInstead: [],
    variants: draft.props
      .filter((prop) => prop.type === 'enum' && prop.variant)
      .map((prop) => ({
        prop: prop.name.trim(),
        values: list(prop.values),
        default: propDefault(prop) as string,
      })),
    slots: draft.slots.map((slot) => ({
      name: slot.name.trim(),
      ...(slot.description.trim()
        ? { description: slot.description.trim() }
        : {}),
      required: slot.required,
      contentType: slot.contentType,
    })),
    propsCoverage: 'complete',
    props,
    states: [...new Set([...draft.states, ...list(draft.newStates)])],
    behaviour: [],
    layout: [],
    a11y: [],
    tokens: [],
    // Existing components a slot holds, recorded where contracts describe
    // composition, e.g. "The children slot can hold Avatar or Button."
    composition: draft.slots
      .filter((slot) => slot.contentType !== 'text' && slot.components.length)
      .map(
        (slot) =>
          `The ${slot.name.trim()} slot can hold ${orList(slot.components)}.`,
      ),
    rules: [],
  };
}

/** The contract, or the first thing to fix before it is valid. */
export function checkDraft(
  draft: ComponentDraft,
): { contract: ComponentContract } | { problem: string } {
  if (!draft.name.trim()) return { problem: 'Name your component to start' };
  if (!titleCaseName.test(draft.name.trim())) {
    return { problem: 'Name uses Title Case words, such as Status Badge' };
  }
  if (!draft.purpose.trim()) return { problem: 'Describe what it is for' };
  const names = [...draft.props, ...draft.slots].map((item) =>
    item.name.trim(),
  );
  if (names.some((name) => !camelCaseName.test(name))) {
    return {
      problem: 'Prop and slot names use camelCase, such as iconPosition',
    };
  }
  if (new Set(names).size !== names.length) {
    return { problem: 'Each prop and slot needs its own name' };
  }
  const emptyEnum = draft.props.find(
    (prop) => prop.type === 'enum' && list(prop.values).length === 0,
  );
  if (emptyEnum) return { problem: `List the values for ${emptyEnum.name}` };
  try {
    return { contract: validateComponentContract(draftToContract(draft)) };
  } catch (error) {
    return {
      problem: String((error as Error).message).replace(/\.$/, ''),
    };
  }
}
