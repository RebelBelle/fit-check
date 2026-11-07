/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Textarea } from './index';
import textareaContractData from './Textarea.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const textareaContract = validateComponentContract(textareaContractData);

const label = 'Project Summary';
const placeholder = 'Describe the project';
const rows = 4;
const hint = 'A short overview is enough';
const errorMessage = 'Add a project summary';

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
  } = useFormFieldControls(textareaContract);
  const showInvalid = state === 'invalid';
  const propsText = [
    `label="${label}"`,
    `placeholder="${placeholder}"`,
    `size="${size}"`,
    `rows={${rows}}`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(required ? ['required'] : []),
    ...(showInvalid ? [`error="${errorMessage}"`] : []),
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
          error={showInvalid ? errorMessage : undefined}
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
  group: 'Form',
  description: textareaContract.purpose,
  accessibility: textareaContract.a11y.join(' '),
  stateCoverage: {
    controls: [
      {
        legend: 'State',
        options: [
          'default',
          'hover',
          'focusVisible',
          'active',
          'disabled',
          'invalid',
        ],
      },
      { legend: 'Required', options: ['no', 'yes'], states: ['required'] },
    ],
  },
  Example: TextareaExample,
};

export default textareaExample;
