/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Select } from '../components/Select';
import { Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const label = 'Country';
const defaultValue = 'ca';
const hint = 'Select your country';
const options = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
];

function SelectExample({ theme }: { theme: ProductTheme }) {
  const {
    size,
    state,
    required,
    sizeControl,
    stateControl,
    requiredControl,
    stateClass,
    stateComment,
  } = useFormFieldControls();
  const propsText = [
    `label="${label}"`,
    `defaultValue="${defaultValue}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(required ? ['required'] : []),
  ].join(' ');
  const optionCode = options
    .map(
      ({ value, label: optionLabel }) =>
        `  <option value="${value}">${optionLabel}</option>`,
    )
    .join('\n');

  return (
    <Playground
      label="Interactive Select Example"
      theme={theme}
      preview={
        <Select
          label={label}
          defaultValue={defaultValue}
          size={size}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          className={stateClass}>
          {options.map(({ value, label: optionLabel }) => (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          ))}
        </Select>
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
        </>
      }
      code={{
        component: 'Select',
        props: propsText,
        children: optionCode,
        comment: stateComment,
      }}
    />
  );
}

const selectExample: ExampleModule = {
  title: 'Select',
  group: 'Form Fields',
  description:
    'A labeled native choice field with optional hint and error messages.',
  accessibility:
    'Every Select has a visible label linked to the field. Hint and error messages are linked with aria-describedby, and an error sets aria-invalid. Native keyboard navigation, disabled state, and form semantics are preserved.',
  Example: SelectExample,
};

export default selectExample;
