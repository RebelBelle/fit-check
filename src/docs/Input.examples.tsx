/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Input, type InputSize } from '../components/Input';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type InputState = 'default' | 'hover' | 'focus' | 'disabled' | 'error';

const sizes: InputSize[] = ['sm', 'md', 'lg'];
const states: InputState[] = ['default', 'hover', 'focus', 'disabled', 'error'];

const placeholder = 'name@example.com';
const hint = "We'll never share your email";
const errorMessage = 'Enter a valid email address';

function InputExample({ theme }: { theme: ProductTheme }) {
  const [size, setSize] = useState<InputSize>('md');
  const [state, setState] = useState<InputState>('default');

  const propsText = [
    'label="Email Address"',
    'type="email"',
    `size="${size}"`,
    `placeholder="${placeholder}"`,
    `hint="${hint}"`,
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(state === 'error' ? [`error="${errorMessage}"`] : []),
  ].join(' ');
  const stateComment = stateComments[state] ?? '';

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
          disabled={state === 'disabled'}
          error={state === 'error' ? errorMessage : undefined}
          className={forcedClass[state]}
        />
      }
      inspector={
        <>
          <SegmentedControl
            legend="Size"
            options={sizes}
            value={size}
            onChange={setSize}
          />
          <SegmentedControl
            legend="State"
            options={states}
            value={state}
            onChange={setState}
          />
        </>
      }
      code={{ component: 'Input', props: propsText, comment: stateComment }}
    />
  );
}

const inputExample: ExampleModule = {
  title: 'Input',
  description:
    'A labeled text field with optional hint and error messages, for typing or editing a single line of information.',
  accessibility:
    'Every Input has a visible label linked to the field. Hint and error messages are linked with aria-describedby, and an error sets aria-invalid and is announced politely when it appears. Focus shows a visible ring, and native keyboard behavior and validation semantics are preserved.',
  Example: InputExample,
};

export default inputExample;
