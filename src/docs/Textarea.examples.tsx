/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Textarea } from '../components/Textarea';
import { Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const label = 'Project Summary';
const placeholder = 'Describe the project';
const rows = 4;
const hint = 'A short overview is enough';

function TextareaExample({ theme }: { theme: ProductTheme }) {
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
    `placeholder="${placeholder}"`,
    `size="${size}"`,
    `rows={${rows}}`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(required ? ['required'] : []),
  ].join(' ');

  return (
    <Playground
      label="Interactive Textarea Example"
      theme={theme}
      preview={
        <Textarea
          label={label}
          placeholder={placeholder}
          size={size}
          rows={rows}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          className={stateClass}
        />
      }
      inspector={
        <>
          {sizeControl}
          {stateControl}
          {requiredControl}
        </>
      }
      code={{
        component: 'Textarea',
        props: propsText,
        comment: stateComment,
      }}
    />
  );
}

const textareaExample: ExampleModule = {
  title: 'Textarea',
  group: 'Form Fields',
  description:
    'A labeled multiline text field with optional hint and error messages.',
  accessibility:
    'Every Textarea has a visible label linked to the field. Hint and error messages are linked with aria-describedby, and an error sets aria-invalid. Native keyboard behavior and form semantics are preserved.',
  Example: TextareaExample,
};

export default textareaExample;
