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

type StatePreview = {
  className?: string;
  props?: Record<string, PropValue>;
  comment?: string;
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

/**
 * Derives playground controls from a contract in a fixed order: variants (in
 * contract order), other enum props, then boolean props. Boolean props that
 * share a name with a state are driven by the State control instead. Every
 * other prop must either become a control or be excluded with a reason.
 */
export function getContractControls(
  contract: ComponentContract,
  exclude: Readonly<Record<string, string>> = {},
): readonly ContractControl[] {
  const variantProps = contract.variants.map(({ prop }) => prop);
  const ordered = [
    ...variantProps.map((name) => contract.props.find((p) => p.name === name)),
    ...contract.props.filter(
      (prop) => !variantProps.includes(prop.name) && enumValues(prop),
    ),
    ...contract.props.filter(isBooleanProp),
  ].filter((prop): prop is ContractProp => Boolean(prop));

  const controls = ordered
    .filter((prop) => !(prop.name in exclude))
    .filter(
      (prop) => !(isBooleanProp(prop) && contract.states.includes(prop.name)),
    )
    .map((prop): ContractControl => {
      const options = enumValues(prop);
      return options
        ? {
            kind: 'enum',
            prop: prop.name,
            legend: toLegend(prop.name),
            options,
          }
        : { kind: 'boolean', prop: prop.name, legend: toLegend(prop.name) };
    });

  const handled = new Set([
    ...ordered.map((prop) => prop.name),
    ...Object.keys(exclude),
  ]);
  const unhandled = contract.props.filter((prop) => !handled.has(prop.name));
  if (unhandled.length) {
    throw new TypeError(
      `${contract.name} playground has no control for prop(s): ${unhandled
        .map((prop) => prop.name)
        .join(', ')}. Add a control type or exclude them with a reason.`,
    );
  }
  return controls;
}

export function getStatePreview(
  contract: ComponentContract,
  state: string,
): StatePreview {
  if (state in forcedStates) return forcedStates[state];
  const prop = contract.props.find((item) => item.name === state);
  if (prop && isBooleanProp(prop)) {
    return { props: { [state]: true }, comment: `${toLegend(state)} preview` };
  }
  throw new TypeError(
    `${contract.name} playground cannot preview state "${state}". Add a preview for it.`,
  );
}

/** State coverage for an example whose playground is generated from its contract. */
export const contractStateCoverage = (
  contract: ComponentContract,
): StateCoverage => ({
  controls: contract.states.length
    ? [{ legend: 'State', options: contract.states }]
    : [],
});

const defaultValue = (prop: ContractProp, control: ContractControl) =>
  prop.default ?? (control.kind === 'enum' ? control.options[0] : false);

type ContractPlaygroundProps = {
  contract: ComponentContract;
  theme: ProductTheme;
  layout?: 'fill' | 'centered';
  /** Slot content shown in both the preview and the code sample. */
  children?: string;
  /** Props left out of the playground, each with the reason why. */
  exclude?: Readonly<Record<string, string>>;
  render: (props: Record<string, unknown>) => ReactNode;
};

export function ContractPlayground({
  contract,
  theme,
  layout,
  children,
  exclude,
  render,
}: ContractPlaygroundProps) {
  const controls = getContractControls(contract, exclude);
  const propsByName = new Map(contract.props.map((prop) => [prop.name, prop]));
  const [values, setValues] = useState<Record<string, PropValue>>(() =>
    Object.fromEntries(
      controls.map((control) => [
        control.prop,
        defaultValue(propsByName.get(control.prop)!, control) as PropValue,
      ]),
    ),
  );
  const [state, setState] = useState(contract.states[0] ?? 'default');
  const preview = getStatePreview(contract, state);
  const props = { ...values, ...preview.props, className: preview.className };

  const variantProps = new Set(contract.variants.map(({ prop }) => prop));
  const propsText = Object.entries({ ...values, ...preview.props })
    .filter(
      ([name, value]) =>
        variantProps.has(name) || value !== propsByName.get(name)?.default,
    )
    .filter(([, value]) => value !== false)
    .map(([name, value]) => (value === true ? name : `${name}="${value}"`))
    .concat(preview.className ? [`className="${preview.className}"`] : [])
    .join(' ');

  const setValue = (prop: string, value: PropValue) =>
    setValues((current) => ({ ...current, [prop]: value }));

  return (
    <Playground
      contractDriven
      label={`Interactive ${contract.name} Example`}
      layout={layout}
      theme={theme}
      preview={render({ ...props, children })}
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
              <SegmentedControl
                key={control.prop}
                legend={control.legend}
                options={['No', 'Yes']}
                value={values[control.prop] ? 'Yes' : 'No'}
                onChange={(value) => setValue(control.prop, value === 'Yes')}
              />
            ),
          )}
          {contract.states.length > 0 && (
            <SegmentedControl
              legend="State"
              options={contract.states}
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
        children,
      )}
    />
  );
}
