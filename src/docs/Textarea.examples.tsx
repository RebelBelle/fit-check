/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Textarea } from '../components/Textarea';
import textareaContractData from '../components/Textarea.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const textareaContract = validateComponentContract(textareaContractData);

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
      code={createCodeSample('Textarea', propsText, stateComment)}
    />
  );
}

const textareaExample: ExampleModule = {
  title: textareaContract.name,
  group: 'Form Fields',
  description: textareaContract.purpose,
  accessibility: textareaContract.a11y.join(' '),
  Example: TextareaExample,
};

export default textareaExample;
