/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Textarea } from './index';
import textareaContractData from './Textarea.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const textareaContract = validateComponentContract(textareaContractData);
const invalidState = textareaContract.states.find(
  (state) => state === 'invalid',
);
if (!invalidState)
  throw new Error('Textarea contract must declare invalid state.');

const label = 'Project Summary';
const placeholder = 'Describe the project';
const rows = 4;
const hint = 'A short overview is enough';
const errorMessage = 'Add a project summary';

function TextareaExample({ theme }: { theme: ProductTheme }) {
  const [showInvalid, setShowInvalid] = useState(false);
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
          <fieldset className="control-group">
            <legend>Contract State</legend>
            <label>
              <input
                checked={showInvalid}
                onChange={(event) =>
                  setShowInvalid(event.currentTarget.checked)
                }
                type="checkbox"
              />{' '}
              {invalidState}
            </label>
          </fieldset>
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
