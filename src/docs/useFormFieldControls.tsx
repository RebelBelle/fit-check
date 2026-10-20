import { useState } from 'react';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';

export type FormFieldSize = 'sm' | 'md' | 'lg';
export type FormFieldState = 'default' | 'hover' | 'focus' | 'disabled';

const sizes: FormFieldSize[] = ['sm', 'md', 'lg'];
const states: FormFieldState[] = ['default', 'hover', 'focus', 'disabled'];

export function useFormFieldControls() {
  const [size, setSize] = useState<FormFieldSize>('md');
  const [state, setState] = useState<FormFieldState>('default');
  const [required, setRequired] = useState(true);

  return {
    size,
    state,
    required,
    stateClass: forcedClass[state],
    stateComment: stateComments[state],
    sizeControl: (
      <SegmentedControl
        legend="Size"
        options={sizes}
        value={size}
        onChange={setSize}
      />
    ),
    stateControl: (
      <SegmentedControl
        legend="State"
        options={states}
        value={state}
        onChange={setState}
      />
    ),
    requiredControl: (
      <SegmentedControl
        legend="Required"
        options={['no', 'yes'] as const}
        value={required ? 'yes' : 'no'}
        onChange={(value) => setRequired(value === 'yes')}
      />
    ),
  };
}
