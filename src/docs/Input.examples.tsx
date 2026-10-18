/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import {
  Input,
  type InputSize
} from '../components/Input';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type InputState = 'default' | 'hover' | 'focus' | 'disabled' | 'invalid';

const sizes: InputSize[] = ['sm', 'md', 'lg'];
const states: InputState[] = ['default', 'hover', 'focus', 'disabled', 'invalid'];

function InputExample({ theme }: { theme: ProductTheme }) {
  const [size, setSize] = useState<InputSize>('md');
  const [state, setState] = useState<InputState>('default');

  const propsText = [
    `size="${size}"`,
    'placeholder="Email address"',
    'aria-label="Email address"',
    ...(state === 'disabled' ? ['disabled'] : []),
    ...(state === 'invalid' ? ['invalid'] : []),
  ].join(' ');
  const stateComment = stateComments[state] ?? '';
  
  return (
    <Playground
      label="Interactive Input example"
      theme={theme}
      preview={
        <Input
          size={size}
          placeholder="Email address"
          aria-label="Email address"
          disabled={state === 'disabled'}
          invalid={state === 'invalid'}
          className={forcedClass[state]}
        />
      }
      note={
        state === 'disabled'
          ? 'This input is disabled.'
          : state === 'invalid'
            ? 'This input has an error.'
            : 'Type in the field to preview its states.'
      }
      inspector={
        <>
          <SegmentedControl legend="Size" options={sizes} value={size}
            onChange={setSize} />
          <SegmentedControl legend="State" options={states} value={state}
            onChange={setState} />
        </>
      }
      code={{ component: 'Input', props: propsText, comment: stateComment }}
    />
  );
}

const inputExample: ExampleModule = {
  title: 'Input',
  description: 'An interactive control that lets users type or edit a single line of information.',
  accessibility: 'Input uses native keyboard behavior, a visible focus ring, and associated labels and error messages. It preserves native validation semantics and supports disabled and read-only states.',
  Example: InputExample,
};

export default inputExample;
