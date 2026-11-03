import { useState } from 'react';
import type { ComponentContract } from '../components/contracts.types';
import {
  getContractStateOptions,
  getContractVariantOptions,
} from './contractOptions';
import { SegmentedControl } from './SegmentedControl';
import { forcedClass, stateComments } from './states';

export type FormFieldSize = 'sm' | 'md' | 'lg';
export type FormFieldState =
  | 'default'
  | 'unchecked'
  | 'hover'
  | 'focusVisible'
  | 'disabled'
  | 'required'
  | 'invalid'
  | 'error';
const commonStateDemos: FormFieldState[] = [
  'default',
  'unchecked',
  'hover',
  'focusVisible',
  'disabled',
  'required',
  'invalid',
  'error',
];

export function useFormFieldControls(contract: ComponentContract) {
  const sizes = getContractVariantOptions<FormFieldSize>(contract, 'size');
  const states = getContractStateOptions(
    contract,
    commonStateDemos.filter((state) => contract.states.includes(state)),
  ) as readonly FormFieldState[];
  const [size, setSize] = useState<FormFieldSize>(
    (contract.variants.find((variant) => variant.prop === 'size')?.default ??
      'md') as FormFieldSize,
  );
  const [state, setState] = useState<FormFieldState>(
    (states.includes('default')
      ? 'default'
      : states.includes('unchecked')
        ? 'unchecked'
        : (states[0] ?? 'default')) as FormFieldState,
  );
  const [required, setRequired] = useState(true);

  return {
    size,
    state,
    required: required || state === 'required',
    stateClass:
      state === 'focusVisible' ? forcedClass.focus : forcedClass[state],
    stateComment: stateComments[state === 'focusVisible' ? 'focus' : state],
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
        value={required || state === 'required' ? 'yes' : 'no'}
        onChange={(value) => {
          setRequired(value === 'yes');
          if (value === 'no' && state === 'required') {
            setState(
              states.includes('default') ? 'default' : (states[0] ?? state),
            );
          }
        }}
      />
    ),
  };
}
