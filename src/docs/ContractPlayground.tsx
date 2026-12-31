/* eslint-disable react-refresh/only-export-components -- Control derivation is exported for tests alongside the component that uses it. */
import { Fragment, isValidElement, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ComponentContract,
  ContractProp,
} from '../components/contracts.types';
import { componentIssues } from './contrast';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl, ToggleControl } from './SegmentedControl';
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

/**
 * A composition the contract describes, such as Avatar used as a Dropdown
 * trigger. It shows as a Yes/No control; when on, the example wraps the
 * preview and the code sample in the composing component.
 */
export type Composition = {
  key: string;
  legend: string;
  /** Parent states shown in their own control, never credited to the child. */
  parent?: {
    contract: ComponentContract;
    legend: string;
    states: readonly string[];
  };
  /** Wraps the inner code sample, e.g. in <Dropdown triggerContent={…} />. */
  code: (
    inner: string,
    props: Values,
  ) => { component: string; props: string; children?: string };
};

/** How an example adapts the generated playground; share it with stateCoverage. */
export type ContractPlaygroundOptions = {
  /** Props or slots the example fills, shown in the code sample. A function receives the current control values. */
  values?: ValuesFrom;
  /** Named choices for props too complex for a generated control, e.g. Grid columns. */
  choices?: Readonly<Record<string, Values>>;
  /** Legends for named choices whose prop name alone is unclear, e.g. Tooltip Placement. */
  choiceLegends?: Readonly<Record<string, string>>;
  /** Starting control values when the contract default makes a poor demo; the code sample shows them. */
  initial?: Readonly<Record<string, PropValue>>;
  /** Compositions from the contract, each a Yes/No control, in order. */
  compositions?: readonly Composition[];
  /** Content states shown as Yes/No controls that add optional content, e.g. a card image. */
  contentStates?: Readonly<
    Record<
      string,
      {
        legend: string;
        props: ValuesFrom;
        /** Offers the control only when this returns true, e.g. footer actions on vertical cards. */
        when?: (values: Values) => boolean;
      }
    >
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
export const forcedStates: Record<string, StatePreview> = {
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
    choiceLegends = {},
    contentStates = {},
  } = options;
  const choiceLegend = (name: string) => choiceLegends[name] ?? toLegend(name);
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
          legend: choiceLegend(prop.name),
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
  // Named choices can also fill slots, e.g. Dropdown triggerContent.
  const slotChoices = contract.slots
    .filter((slot) => slot.name in choices)
    .map((slot): ContractControl => ({
      kind: 'choice',
      prop: slot.name,
      legend: choiceLegend(slot.name),
      options: Object.keys(choices[slot.name]),
    }));
  const firstBoolean = controls.findIndex(({ kind }) => kind === 'boolean');
  const split = firstBoolean === -1 ? controls.length : firstBoolean;
  const all = [
    ...controls.slice(0, split),
    ...slotChoices,
    ...controls.slice(split),
    ...contentControls,
  ];
  // A control for a prop that requires another sits directly below it.
  const requiresOf = (control: ContractControl) =>
    contract.props.find(({ name }) => name === control.prop)?.requires;
  return all
    .filter((control) => !requiresOf(control))
    .flatMap((control) => [
      control,
      ...all.filter((dependent) => requiresOf(dependent) === control.prop),
    ]);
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
  const composed = options.compositions?.find(({ parent }) => parent);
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
    ...(composed?.parent
      ? {
          composition: {
            contract: composed.parent.contract,
            states: composed.parent.states,
            legend: composed.legend,
            stateLegend: composed.parent.legend,
          },
        }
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

// No value to depend on: unset, off, or empty text.
const isEmpty = (value: unknown) =>
  value === undefined || value === false || value === '';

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
  /** Component name in the code sample when it differs from the contract name without spaces. */
  component?: string;
  /** Slot content shown in both the preview and the code sample. */
  children?: string | ((values: Readonly<Record<string, unknown>>) => string);
  render: (
    // Values come from the contract and are checked against it at runtime,
    // so they are typed loosely enough to spread onto any component.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    props: any,
    playground: {
      state: string;
      setState: (state: string) => void;
      /** Which compositions are on, and each parent's previewed state. */
      compositions: Readonly<Record<string, boolean>>;
      parentStates: Readonly<Record<string, string>>;
    },
  ) => ReactNode;
};

export function ContractPlayground({
  contract,
  theme,
  layout,
  component = contract.name.replace(/\s+/g, ''),
  children,
  render,
  ...options
}: ContractPlaygroundProps) {
  const { choices = {}, contentStates = {}, compositions = [] } = options;
  const controls = getContractControls(contract, options);
  const stateOptions = selectableStates(contract, options);
  const propsByName = new Map(contract.props.map((prop) => [prop.name, prop]));
  const [values, setValues] = useState<Record<string, PropValue>>(() =>
    Object.fromEntries(
      controls.map((control) => [
        control.prop,
        options.initial?.[control.prop] ??
          (control.kind === 'boolean'
            ? Boolean(propsByName.get(control.prop)?.default)
            : control.kind === 'content'
              ? true
              : control.kind === 'choice'
                ? control.options[0]
                : ((propsByName.get(control.prop)?.default as string) ??
                  control.options[0])),
      ]),
    ),
  );
  // Options an enum offers right now: a contract `when` rule can narrow
  // them, e.g. a confirm Dialog only comes in sm.
  const optionsFor = (control: ContractControl, current: Values) => {
    const when = propsByName.get(control.prop)?.when;
    const all = control.kind === 'enum' ? control.options : [];
    return when?.values && current[when.prop] === when.equals
      ? when.values
      : all;
  };
  // Prop values from enum, choice, and boolean controls, in control order so
  // a `when` rule sees the value it depends on.
  const controlValues: Values = controls
    .filter((control) => control.kind !== 'content')
    .reduce<Record<string, unknown>>((current, control) => {
      let value: unknown = values[control.prop];
      // A prop whose required prop or slot is empty takes no value.
      const requires = propsByName.get(control.prop)?.requires;
      if (requires && isEmpty(current[requires])) {
        return { ...current, [control.prop]: undefined };
      }
      if (control.kind === 'choice') {
        value = choices[control.prop][value as string];
      } else if (control.kind === 'enum') {
        const allowed = optionsFor(control, current);
        if (!allowed.includes(value as string)) {
          value = propsByName.get(control.prop)?.when?.default ?? allowed[0];
        }
      }
      return { ...current, [control.prop]: value };
    }, {});
  const [compositionsOn, setCompositionsOn] = useState<Record<string, boolean>>(
    {},
  );
  const [parentStates, setParentStates] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      compositions
        .filter(({ parent }) => parent)
        .map(({ key, parent }) => [key, parent!.states[0]]),
    ),
  );
  const fixedValues = resolve(options.values, controlValues);
  // In order, so a later state can build on an earlier one's props
  const contentValues = Object.entries(contentStates)
    .filter(
      ([state, { when }]) => values[state] && (when?.(controlValues) ?? true),
    )
    .reduce<Values>(
      (done, [, { props }]) => ({
        ...done,
        ...resolve(props, { ...controlValues, ...done }),
      }),
      {},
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

  // The component's own element, then each active composition wrapping it.
  type CodeParts = { component: string; props: string; children?: string };
  const ownCode: CodeParts = {
    component,
    props: propsText,
    children: content,
  };
  const elementSource = ({
    component,
    props: text,
    children: inner,
  }: CodeParts) =>
    `<${component}${text ? ` ${text}` : ''}${inner ? `>${inner}</${component}>` : ' />'}`;
  const wrapped = compositions
    .filter(({ key }) => compositionsOn[key])
    .reduce(
      (current, { code }) => code(elementSource(current), props),
      ownCode,
    );
  const composedCode = createCodeSample(
    wrapped.component,
    wrapped.props,
    preview.comment && `{/* ${preview.comment} */}`,
    wrapped.children,
  );

  const slug = contract.name.replace(/\s+/g, '').toLowerCase();
  const flags = {
    theme,
    messages: Object.fromEntries(
      componentIssues(theme, slug).map((issue) => [
        issue.variant,
        issue.message,
      ]),
    ),
  };
  const setValue = (prop: string, value: PropValue) =>
    setValues((current) => ({ ...current, [prop]: value }));
  const booleanControl = (prop: string, legend: string) => (
    <ToggleControl
      key={prop}
      legend={legend}
      value={Boolean(values[prop])}
      onChange={(value) => setValue(prop, value)}
    />
  );

  return (
    <Playground
      contractDriven
      label={`Interactive ${contract.name} Example`}
      layout={layout}
      theme={theme}
      preview={render(
        { ...props, children: content },
        {
          state,
          setState,
          compositions: compositionsOn,
          parentStates,
        },
      )}
      inspector={
        // Pointer presses in the controls never reach outside-click handlers,
        // so an open preview menu stays open while it is adjusted.
        <div
          style={{ display: 'contents' }}
          onPointerDown={(event) => event.stopPropagation()}>
          {controls.map((control) => {
            const requires = propsByName.get(control.prop)?.requires;
            if (requires && isEmpty(controlValues[requires])) return null;
            if (
              control.kind === 'content' &&
              contentStates[control.prop]?.when?.(controlValues) === false
            )
              return null;
            if (control.kind === 'enum') {
              const allowed = optionsFor(control, controlValues);
              return allowed.length > 1 ? (
                <SegmentedControl
                  flags={control.prop === 'variant' ? flags : undefined}
                  key={control.prop}
                  legend={control.legend}
                  options={allowed}
                  value={controlValues[control.prop] as string}
                  onChange={(value) => setValue(control.prop, value)}
                />
              ) : null;
            }
            return control.kind === 'choice' ? (
              <SegmentedControl
                key={control.prop}
                legend={control.legend}
                options={control.options}
                value={values[control.prop] as string}
                onChange={(value) => setValue(control.prop, value)}
              />
            ) : (
              booleanControl(control.prop, control.legend)
            );
          })}
          {compositions.map(({ key, legend }) => (
            <ToggleControl
              key={key}
              legend={legend}
              value={compositionsOn[key]}
              onChange={(value) =>
                setCompositionsOn((current) => ({ ...current, [key]: value }))
              }
            />
          ))}
          {stateOptions.length > 0 && (
            <SegmentedControl
              legend="State"
              options={stateOptions}
              value={state}
              onChange={setState}
            />
          )}
          {compositions
            .filter(({ key, parent }) => parent && compositionsOn[key])
            .map(({ key, parent }) => (
              <SegmentedControl
                key={`${key}-state`}
                legend={parent!.legend}
                options={parent!.states}
                value={parentStates[key]}
                onChange={(value) =>
                  setParentStates((current) => ({ ...current, [key]: value }))
                }
              />
            ))}
        </div>
      }
      code={composedCode}
    />
  );
}
