/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Checkbox } from './index';
import checkboxContractData from './Checkbox.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxContract = validateComponentContract(checkboxContractData);
const invalidState = checkboxContract.states.find(
  (state) => state === 'invalid',
);
if (!invalidState)
  throw new Error('Checkbox contract must declare invalid state.');
const label = 'Email me weekly updates';
const hint = 'A short summary of product news and improvements';
const errorMessage = 'Select this option to continue';

function CheckboxExample({ theme }: { theme: ProductTheme }) {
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
  const [showInvalid, setShowInvalid] = useState(false);
  const error = showInvalid ? errorMessage : undefined;
  const propsText = [
    `label="${label}"`,
    `size="${size}"`,
    `hint="${hint}"`,
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(showInvalid ? [`error="${errorMessage}"`] : []),
  ].join(' ');

  return (
    <Playground
      theme={theme}
      preview={
        <Checkbox
          label={label}
          size={size}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          error={error}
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
      code={createCodeSample('Checkbox', propsText, stateComment)}
    />
  );
}

const checkboxExample: ExampleModule = {
  title: checkboxContract.name,
  group: 'Form Fields',
  description: checkboxContract.purpose,
  accessibility: checkboxContract.a11y.join(' '),
  Example: CheckboxExample,
};

export default checkboxExample;
