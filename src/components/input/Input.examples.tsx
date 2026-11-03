/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState, type ChangeEvent } from 'react';
import { Input } from './index';
import inputContractData from './Input.contract.json';
import { validateComponentContract } from '../contracts.types';
import { createCodeSample, Playground } from '../../docs/Playground';
import { useFormFieldControls } from '../../docs/useFormFieldControls';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const placeholder = 'name@example.com';
const hint = "We'll never share your email";
const errorMessage = 'Enter a valid email address';
const inputContract = validateComponentContract(inputContractData);
const invalidState = inputContract.states.find((state) => state === 'invalid');
if (!invalidState)
  throw new Error('Input contract must declare invalid state.');

function InputExample({ theme }: { theme: ProductTheme }) {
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
  const [email, setEmail] = useState('');
  const [hasEdited, setHasEdited] = useState(false);
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const emailError = showInvalid
    ? errorMessage
    : hasEdited
      ? required && !email.trim()
        ? 'Email is required'
        : email && !emailIsValid
          ? errorMessage
          : undefined
      : undefined;
  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setHasEdited(true);
  };

  const propsText = [
    'label="Email Address"',
    'type="email"',
    `size="${size}"`,
    `placeholder="${placeholder}"`,
    `hint="${hint}"`,
    ...(required ? ['required'] : []),
    ...(state === 'disabled' ? ['disabled'] : []),
    'onChange={handleEmailChange}',
    'error={emailError}',
  ].join(' ');
  return (
    <Playground
      theme={theme}
      preview={
        <Input
          label="Email Address"
          type="email"
          size={size}
          placeholder={placeholder}
          hint={hint}
          required={required}
          disabled={state === 'disabled'}
          value={email}
          onChange={handleEmailChange}
          error={emailError}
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
      code={createCodeSample(
        'Input',
        propsText,
        stateComment ?? '{/* Validation updates as the value changes */}',
      )}
    />
  );
}

const inputExample: ExampleModule = {
  title: inputContract.name,
  group: 'Form Fields',
  description: inputContract.purpose,
  accessibility: inputContract.a11y.join(' '),
  Example: InputExample,
};

export default inputExample;
