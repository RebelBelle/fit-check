/* eslint-disable react-refresh/only-export-components -- Control derivation is exported for tests alongside the component that uses it. */
import { Fragment, isValidElement, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ComponentContract,
  ContractProp,
} from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { StateCoverage } from './types';
import type { ProductTheme } from '../theming/types';

type PropValue = string | boolean;
type Values = Readonly<Record<string, unknown>>;
type ValuesFrom = Values | ((controlValues: Values) => Values);

export type ContractControl =
  | { kind: 'enum'; prop: string; legend: string; options: readonly string[] }
  | { kind: 'choice'; prop: string; legend: string; options: readonly string[] }
  | { kind: 'boolean'; prop: string; legend: string }
  | { kind: 'content'; prop: string; legend: string };

export type StatePreview = {
  className?: string;
  props?: Readonly<Record<string, unknown>>;
  comment?: string;
};

/** How an example adapts the generated playground; share it with stateCoverage. */
export type ContractPlaygroundOptions = {
  /** Props or slots the example fills, shown in the code sample. A function receives the current control values. */
  values?: ValuesFrom;
  /** Named choices for props too complex for a generated control, e.g. Grid columns. */
  choices?: Readonly<Record<string, Values>>;
  /** Content states shown as Yes/No controls that add optional content, e.g. a card image. */
  contentStates?: Readonly<
    Record<string, { legend: string; props: ValuesFrom }>
  >;
  /** Props left out of the playground, each with the reason why. */
  exclude?: Readonly<Record<string, string>>;
  /** Previews for states the shared rules cannot derive. */
  states?: Readonly<Record<string, StatePreview>>;
  /** Boolean states that combine with others; they keep their own Yes/No prop control. */
  toggleStates?: readonly string[];
  /** States reached by interacting with the preview rather than a control. */
  interactionStates?: readonly string[];
};

// Standard attributes every component forwards; they never get a control.
const standardAttributes: Record<string, string> = {
  className: 'Standard attribute; state previews set it.',
  id: 'Standard attribute; generated when omitted.',
};

// States every interactive component previews the same way: a class that
// forces the visual state without real pointer or keyboard input.
const forcedStates: Record<string, StatePreview> = {
  default: {},
  hover: { className: 'is-hovered', comment: 'Hover preview' },
  focusVisible: { className: 'is-focused', comment: 'Keyboard focus preview' },
  active: { className: 'is-active', comment: 'Active preview' },
};

const toLegend = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^\w/, (c) => c.toUpperCase());

const resolve = (from: ValuesFrom | undefined, controlValues: Values) =>
  (typeof from === 'function' ? from(controlValues) : from) ?? {};

const isBooleanProp = (prop: ContractProp) => prop.type === 'boolean';
const enumValues = (prop: ContractProp) =>
  typeof prop.type === 'object' && 'enum' in prop.type ? prop.type.enum : null;

/** States shown in the State control, in contract order. */
const selectableStates = (
  contract: ComponentContract,
  {
    toggleStates = [],
    interactionStates = [],
    contentStates = {},
  }: ContractPlaygroundOptions,
) =>
  contract.states.filter(
    (state) =>
      !toggleStates.includes(state) &&
      !interactionStates.includes(state) &&
      !(state in contentStates),
  );

/**
 * Derives playground controls from a contract in a fixed order: variants (in
 * contract order), other enum props and named choices (in contract order),
 * boolean props, then optional content. Boolean props named
 * after a selectable state are driven by the State control instead. Every
 * other prop must be filled by the example, set by a state preview, or
 * excluded with a reason.
 */
export function getContractControls(
  contract: ComponentContract,
  options: ContractPlaygroundOptions = {},
): readonly ContractControl[] {
  const {
    exclude = {},
    states = {},
    choices = {},
    contentStates = {},
  } = options;
  const stateDriven = selectableStates(contract, options);
  const variantProps = contract.variants.map(({ prop }) => prop);
  const ordered = [
    ...variantProps.map((name) => contract.props.find((p) => p.name === name)),
    // Then enum props and named choices together, in contract order.
    ...contract.props.filter(
      (prop) =>
        !variantProps.includes(prop.name) &&
        (enumValues(prop) || prop.name in choices),
    ),
    ...contract.props.filter(isBooleanProp),
  ].filter((prop): prop is ContractProp => Boolean(prop));

  const skipped = new Set([
    ...Object.keys(resolve(options.values, {})),
    ...Object.keys(exclude),
    ...Object.keys(standardAttributes),
    ...Object.values(states).flatMap(({ props = {} }) => Object.keys(props)),
  ]);
  const controls = ordered
    .filter((prop) => !skipped.has(prop.name))
    .filter((prop) => !(isBooleanProp(prop) && stateDriven.includes(prop.name)))
    .map((prop): ContractControl => {
      if (prop.name in choices) {
        return {
          kind: 'choice',
          prop: prop.name,
          legend: toLegend(prop.name),
          options: Object.keys(choices[prop.name]),
        };
      }
      const enumOptions = enumValues(prop);
      return enumOptions
        ? {
            kind: 'enum',
            prop: prop.name,
            legend: toLegend(prop.name),
            options: enumOptions,
          }
        : { kind: 'boolean', prop: prop.name, legend: toLegend(prop.name) };
    });

  const contentControls = Object.entries(contentStates).map(
    ([state, { legend }]): ContractControl => ({
      kind: 'content',
      prop: state,
      legend,
    }),
  );
  const contentProps = Object.values(contentStates).flatMap(({ props }) =>
    Object.keys(resolve(props, {})),
  );
  const handled = new Set([
    ...ordered.map((prop) => prop.name),
    ...skipped,
    ...contentProps,
  ]);
  const unhandled = contract.props.filter((prop) => !handled.has(prop.name));
  if (unhandled.length) {
    throw new TypeError(
      `${contract.name} playground has no control for prop(s): ${unhandled
        .map((prop) => prop.name)
        .join(', ')}. Fill them in the example or exclude them with a reason.`,
    );
  }
  return [...controls, ...contentControls];
}

export function getStatePreview(
  contract: ComponentContract,
  state: string,
  states: ContractPlaygroundOptions['states'] = {},
): StatePreview {
  if (state in states) return states[state];
  if (state in forcedStates) return forcedStates[state];
  const isBoolean = (name: string) =>
    contract.props.some((prop) => prop.name === name && isBooleanProp(prop));
  if (isBoolean(state)) {
    return { props: { [state]: true }, comment: `${toLegend(state)} preview` };
  }
  // An "un"-prefixed state is the off position of a boolean, e.g. unchecked.
  const negated = state.replace(/^un/, '');
  if (negated !== state && isBoolean(negated)) {
    return { props: { [negated]: false } };
  }
  throw new TypeError(
    `${contract.name} playground cannot preview state "${state}". Add a preview for it.`,
  );
}

/** State coverage for an example whose playground is generated from its contract. */
export const contractStateCoverage = (
  contract: ComponentContract,
  options: ContractPlaygroundOptions = {},
): StateCoverage => {
  const {
    toggleStates = [],
    interactionStates = [],
    contentStates = {},
  } = options;
  const stateOptions = selectableStates(contract, options);
  return {
    controls: [
      ...toggleStates.map((state) => ({
        legend: toLegend(state),
        options: ['No', 'Yes'],
        states: [state],
      })),
      ...Object.entries(contentStates).map(([state, { legend }]) => ({
        legend,
        options: ['No', 'Yes'],
        states: [state],
      })),
      ...(stateOptions.length
        ? [{ legend: 'State', options: stateOptions }]
        : []),
    ],
    ...(interactionStates.length
      ? { interactionDrivenStates: interactionStates }
      : {}),
  };
};

const isPlainData = (value: unknown): boolean =>
  ['string', 'number', 'boolean'].includes(typeof value) ||
  (Array.isArray(value) && value.every(isPlainData)) ||
  (value !== null &&
    typeof value === 'object' &&
    Object.getPrototypeOf(value) === Object.prototype &&
    Object.values(value).every(isPlainData));

// Prints a value as JSX source: elements as tags, data as object literals.
const literal = (value: unknown): string => {
  if (typeof value === 'string') return `"${value}"`;
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (isValidElement(value)) return elementCode(value);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(
      ([key, item]) => `${key}: ${literal(item)}`,
    );
    return `{ ${entries.join(', ')} }`;
  }
  return String(value);
};

const typeName = (type: unknown) => {
  if (typeof type === 'string') return type;
  const component = type as { displayName?: string; name?: string };
  return component.displayName ?? component.name ?? 'Component';
};

function elementCode(element: React.ReactElement): string {
  const { children, ...elementProps } = element.props as Record<
    string,
    unknown
  >;
  const content = (Array.isArray(children) ? children : [children])
    .filter((child) => child !== undefined && child !== null && child !== false)
    .map((child) =>
      isValidElement(child) ? elementCode(child) : String(child),
    )
    .join('');
  if (element.type === Fragment) return `<>${content}</>`;
  const name = typeName(element.type);
  const attributes = Object.entries(elementProps)
    .map(([key, item]) => ` ${codeValue(key, item)}`)
    .join('');
  return content
    ? `<${name}${attributes}>${content}</${name}>`
    : `<${name}${attributes} />`;
}

function codeValue(name: string, value: unknown): string {
  if (value === true) return name;
  if (typeof value === 'string') return `${name}="${value}"`;
  // Callbacks print as conventional handler names, e.g. onSave={handleSave}.
  if (typeof value === 'function' && /^on[A-Z]/.test(name)) {
    return `${name}={handle${name.slice(2)}}`;
  }
  // Components (functions or forwardRef objects) print by their display name.
  const component = value as { displayName?: string } | null;
  if (typeof value === 'function' || component?.displayName) {
    return `${name}={${typeName(value)}}`;
  }
  if (isValidElement(value) || isPlainData(value)) {
    return `${name}={${literal(value)}}`;
  }
  // Other data, such as item lists with JSX inside, prints as a variable.
  return typeof value === 'object'
    ? `${name}={${name}}`
    : `${name}={${String(value)}}`;
}

type ContractPlaygroundProps = ContractPlaygroundOptions & {
  contract: ComponentContract;
  theme: ProductTheme;
  layout?: 'fill' | 'centered';
  /** Slot content shown in both the preview and the code sample. */
  children?: string | ((values: Readonly<Record<string, unknown>>) => string);
  render: (
    // Values come from the contract and are checked against it at runtime,
    // so they are typed loosely enough to spread onto any component.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    props: any,
    playground: { state: string; setState: (state: string) => void },
  ) => ReactNode;
};

export function ContractPlayground({
  contract,
  theme,
  layout,
  children,
  render,
  ...options
}: ContractPlaygroundProps) {
  const { choices = {}, contentStates = {} } = options;
  const controls = getContractControls(contract, options);
  const stateOptions = selectableStates(contract, options);
  const propsByName = new Map(contract.props.map((prop) => [prop.name, prop]));
  const [values, setValues] = useState<Record<string, PropValue>>(() =>
    Object.fromEntries(
      controls.map((control) => [
        control.prop,
        control.kind === 'boolean'
          ? Boolean(propsByName.get(control.prop)?.default)
          : control.kind === 'content'
            ? true
            : control.kind === 'choice'
              ? control.options[0]
              : ((propsByName.get(control.prop)?.default as string) ??
                control.options[0]),
      ]),
    ),
  );
  // Prop values from enum, choice, and boolean controls.
  const controlValues: Values = Object.fromEntries(
    controls
      .filter((control) => control.kind !== 'content')
      .map((control) => [
        control.prop,
        control.kind === 'choice'
          ? choices[control.prop][values[control.prop] as string]
          : values[control.prop],
      ]),
  );
  const fixedValues = resolve(options.values, controlValues);
  const contentValues: Values = Object.assign(
    {},
    ...Object.entries(contentStates)
      .filter(([state]) => values[state])
      .map(([, { props }]) => resolve(props, controlValues)),
  );
  const [state, setState] = useState(stateOptions[0] ?? 'default');
  const preview = getStatePreview(contract, state, options.states);
  // Boolean props the State control drives stay defined as false, so
  // controlled inputs such as checked never switch to uncontrolled.
  const stateDrivenOff = Object.fromEntries(
    contract.props
      .filter(
        (prop) =>
          isBooleanProp(prop) &&
          stateOptions.some(
            (option) => option.replace(/^un/, '') === prop.name,
          ),
      )
      .map((prop) => [prop.name, false]),
  );
  const props = {
    ...stateDrivenOff,
    ...fixedValues,
    ...controlValues,
    ...contentValues,
    ...preview.props,
    className: preview.className,
  };

  const content = typeof children === 'function' ? children(props) : children;
  const variantProps = new Set(contract.variants.map(({ prop }) => prop));
  const propsText = Object.entries({
    ...fixedValues,
    ...controlValues,
    ...contentValues,
    ...preview.props,
  })
    .filter(
      ([name, value]) =>
        name in fixedValues ||
        name in contentValues ||
        name in choices ||
        variantProps.has(name) ||
        value !== propsByName.get(name)?.default,
    )
    .filter(([, value]) => value !== false && value !== undefined)
    .map(([name, value]) => codeValue(name, value))
    .concat(preview.className ? [`className="${preview.className}"`] : [])
    .join(' ');

  const setValue = (prop: string, value: PropValue) =>
    setValues((current) => ({ ...current, [prop]: value }));
  const booleanControl = (prop: string, legend: string) => (
    <SegmentedControl
      key={prop}
      legend={legend}
      options={['No', 'Yes']}
      value={values[prop] ? 'Yes' : 'No'}
      onChange={(value) => setValue(prop, value === 'Yes')}
    />
  );

  return (
    <Playground
      contractDriven
      label={`Interactive ${contract.name} Example`}
      layout={layout}
      theme={theme}
      preview={render({ ...props, children: content }, { state, setState })}
      inspector={
        <>
          {controls.map((control) =>
            control.kind === 'enum' || control.kind === 'choice' ? (
              <SegmentedControl
                key={control.prop}
                legend={control.legend}
                options={control.options}
                value={values[control.prop] as string}
                onChange={(value) => setValue(control.prop, value)}
              />
            ) : (
              booleanControl(control.prop, control.legend)
            ),
          )}
          {stateOptions.length > 0 && (
            <SegmentedControl
              legend="State"
              options={stateOptions}
              value={state}
              onChange={setState}
            />
          )}
        </>
      }
      code={createCodeSample(
        contract.name,
        propsText,
        preview.comment && `{/* ${preview.comment} */}`,
        content,
      )}
    />
  );
}
