import { describe, expect, it } from 'vitest';
import type { ComponentContract } from '../components/contracts.types';
import {
  getContractStateOptions,
  getContractVariantOptions,
} from './contractOptions';

const contract: ComponentContract = {
  schemaVersion: 1,
  name: 'Example',
  purpose: 'Test contract.',
  useInstead: [],
  variants: [{ prop: 'size', values: ['sm', 'md'], default: 'md' }],
  slots: [],
  propsCoverage: 'complete',
  props: [],
  states: ['default', 'invalid'],
  behaviour: [],
  layout: [],
  a11y: [],
  tokens: [],
  composition: [],
  rules: [],
};

describe('contract example options', () => {
  it('gets variant options from the contract', () => {
    expect(getContractVariantOptions(contract, 'size')).toEqual(['sm', 'md']);
  });

  it('returns configured states in contract order', () => {
    expect(getContractStateOptions(contract, ['invalid', 'default'])).toEqual([
      'default',
      'invalid',
    ]);
  });

  it('rejects a state demo absent from the contract', () => {
    expect(() => getContractStateOptions(contract, ['error'])).toThrow(
      'Example for "Example" configures undeclared state(s): error.',
    );
  });

  it('rejects a missing variant', () => {
    expect(() => getContractVariantOptions(contract, 'tone')).toThrow(
      'Contract "Example" does not declare variant "tone".',
    );
  });
});
