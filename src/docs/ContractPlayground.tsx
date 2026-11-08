/* eslint-disable react-refresh/only-export-components -- Control derivation is exported for tests alongside the component that uses it. */
import { useState } from 'react';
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

export type ContractControl =
  | { kind: 'enum'; prop: string; legend: string; options: readonly string[] }
  | { kind: 'boolean'; prop: string; legend: string };

export type StatePreview = {
  className?: string;
  props?: Readonly<Record<string, unknown>>;
  comment?: string;
};

/** How an example adapts the generated playground; share it with stateCoverage. */
export type ContractPlaygroundOptions = {
  /** Props or slots the example fills with fixed content, shown in the code sample. */
  values?: Readonly<Record<string, unknown>>;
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

const isBooleanProp = (prop: ContractProp) => prop.type === 'boolean';
const enumValues = (prop: ContractProp) =>
  typeof prop.type === 'object' && 'enum' in prop.type ? prop.type.enum : null;

/** States shown in the State control, in contract order. */
const selectableStates = (
  contract: ComponentContract,
  { toggleStates = [], interactionStates = [] }: ContractPlaygroundOptions,
) =>
  contract.states.filter(
    (state) =>
      !toggleStates.includes(state) && !interactionStates.includes(state),
  );

/**
 * Derives playground controls from a contract in a fixed order: variants (in
 * contract order), other enum props, then boolean props. Boolean props named
 * after a selectable state are driven by the State control instead. Every
 * other prop must be filled by the example, set by a state preview, or
 * excluded with a reason.
 */
export function getContractControls(
  contract: ComponentContract,
  options: ContractPlaygroundOptions = {},
): readonly ContractControl[] {
  const { values = {}, exclude = {}, states = {} } = options;
  const stateDriven = selectableStates(contract, options);
  const variantProps = contract.variants.map(({ prop }) => prop);
  const ordered = [
    ...variantProps.map((name) => contract.props.find((p) => p.name === name)),
    ...contract.props.filter(
      (prop) => !variantProps.includes(prop.name) && enumValues(prop),
    ),
    ...contract.props.filter(isBooleanProp),
  ].filter((prop): prop is ContractProp => Boolean(prop));

  const skipped = new Set([
    ...Object.keys(values),
    ...Object.keys(exclude),
    ...Object.keys(standardAttributes),
    ...Object.values(states).flatMap(({ props = {} }) => Object.keys(props)),
  ]);
  const controls = ordered
    .filter((prop) => !skipped.has(prop.name))
    .filter((prop) => !(isBooleanProp(prop) && stateDriven.includes(prop.name)))
    .map((prop): ContractControl => {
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

  const handled = new Set([...ordered.map((prop) => prop.name), ...skipped]);
  const unhandled = contract.props.filter((prop) => !handled.has(prop.name));
  if (unhandled.length) {
    throw new TypeError(
      `${contract.name} playground has no control for prop(s): ${unhandled
        .map((prop) => prop.name)
        .join(', ')}. Fill them in the example or exclude them with a reason.`,
    );
  }
  return controls;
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
  const { toggleStates = [], interactionStates = [] } = options;
  const stateOptions = selectableStates(contract, options);
  return {
    controls: [
      ...toggleStates.map((state) => ({
        legend: toLegend(state),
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

const codeValue = (name: string, value: unknown) => {
  if (value === true) return name;
  if (typeof value === 'string') return `${name}="${value}"`;
  if (typeof value === 'number') return `${name}={${value}}`;
  // Components (functions or forwardRef objects) print by their display name;
  // other data prints as a variable named after the prop, e.g. items={items}.
  const component = value as { displayName?: string; name?: string } | null;
  const componentName =
    component?.displayName ??
    (typeof value === 'function' ? component?.name : undefined);
  return `${name}={${componentName ?? name}}`;
};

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
  const { values: fixedValues = {}, interactionStates = [] } = options;
  const controls = getContractControls(contract, options);
  const stateOptions = selectableStates(contract, options);
  const propsByName = new Map(contract.props.map((prop) => [prop.name, prop]));
  const [values, setValues] = useState<Record<string, PropValue>>(() =>
    Object.fromEntries(
      controls.map((control) => [
        control.prop,
        (propsByName.get(control.prop)?.default ??
          (control.kind === 'enum' ? control.options[0] : false)) as PropValue,
      ]),
    ),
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
    ...values,
    ...preview.props,
    className: preview.className,
  };

  const content = typeof children === 'function' ? children(props) : children;
  const variantProps = new Set(contract.variants.map(({ prop }) => prop));
  const propsText = Object.entries({
    ...fixedValues,
    ...values,
    ...preview.props,
  })
    .filter(
      ([name, value]) =>
        name in fixedValues ||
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
            control.kind === 'enum' ? (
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
          {interactionStates.length > 0 && (
            <p>
              Interact with the preview to see{' '}
              {interactionStates.map(toLegend).join(', ').toLowerCase()} states.
            </p>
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
