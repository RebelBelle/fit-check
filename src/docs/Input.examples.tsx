/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState, type ChangeEvent } from 'react';
import { Input } from '../components/Input';
import { Playground } from './Playground';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const placeholder = 'name@example.com';
const hint = "We'll never share your email";
const errorMessage = 'Enter a valid email address';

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
  const [email, setEmail] = useState('');
  const [hasEdited, setHasEdited] = useState(false);
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const emailError = hasEdited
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
      label="Interactive Input example"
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
        </>
      }
      code={{
        component: 'Input',
        props: propsText,
        comment:
          stateComment ?? '{/* Validation updates as the value changes */}',
      }}
    />
  );
}

const inputExample: ExampleModule = {
  title: 'Input',
  group: 'Form Fields',
  description:
    'A labeled text field with optional hint and error messages, for typing or editing a single line of information.',
  accessibility:
    'Every Input has a visible label linked to the field. Hint and error messages are linked with aria-describedby, and an error sets aria-invalid and is announced politely when it appears. Focus shows a visible ring, and native keyboard behavior and validation semantics are preserved.',
  Example: InputExample,
};

export default inputExample;
