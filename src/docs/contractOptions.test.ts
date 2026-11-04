import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  validateComponentContract,
  type ComponentContract,
} from '../components/contracts.types';
import type { ExampleModule } from './types';
import {
  getContractStateOptions,
  getContractVariantOptions,
} from './contractOptions';
import avatarContractData from '../components/avatar/Avatar.contract.json';
import avatarExample from '../components/avatar/Avatar.examples';
import buttonContractData from '../components/button/Button.contract.json';
import checkboxContractData from '../components/checkbox/Checkbox.contract.json';
import checkboxExample from '../components/checkbox/Checkbox.examples';
import checkboxGroupContractData from '../components/checkbox-group/CheckboxGroup.contract.json';
import checkboxGroupExample from '../components/checkbox-group/CheckboxGroup.examples';
import switchContractData from '../components/switch/Switch.contract.json';
import switchExample from '../components/switch/Switch.examples';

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

const avatarContract = validateComponentContract(avatarContractData);
const buttonContract = validateComponentContract(buttonContractData);

type StateDemonstration = {
  contract: ComponentContract;
  example: ExampleModule;
  controls: readonly {
    legend: string;
    options: readonly string[];
    states: readonly string[];
  }[];
  interactionDrivenStates: readonly string[];
  composition?: {
    contract: ComponentContract;
    states: readonly string[];
  };
};

const control = (
  legend: string,
  options: readonly string[],
  states = options,
) => ({ legend, options, states });

const stateDemonstrations: readonly StateDemonstration[] = [
  {
    contract: avatarContract,
    example: avatarExample,
    controls: [
      control('Content', [
        'initials',
        'image',
        'placeholder',
        'imageErrorFallback',
      ]),
    ],
    interactionDrivenStates: [],
    composition: {
      contract: buttonContract,
      states: ['default', 'hover', 'focusVisible', 'active'],
    },
  },
  {
    contract: validateComponentContract(checkboxContractData),
    example: checkboxExample,
    controls: [
      control('State', [
        'unchecked',
        'checked',
        'hover',
        'focusVisible',
        'active',
        'disabled',
        'invalid',
      ]),
      control('Required', ['no', 'yes'], ['required']),
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
  {
    contract: validateComponentContract(checkboxGroupContractData),
    example: checkboxGroupExample,
    controls: [
      control('State', [
        'unchecked',
        'checked',
        'hover',
        'focusVisible',
        'disabled',
        'error',
      ]),
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
  {
    contract: validateComponentContract(switchContractData),
    example: switchExample,
    controls: [
      control('State', [
        'unchecked',
        'checked',
        'hover',
        'focusVisible',
        'active',
        'disabled',
      ]),
    ],
    interactionDrivenStates: ['unchecked', 'checked'],
  },
];

describe('component contract state demonstrations', () => {
  it.each(stateDemonstrations)(
    '$contract.name accounts for component and composition states separately',
    ({ contract, example, controls, interactionDrivenStates, composition }) => {
      const markup = renderToStaticMarkup(
        createElement(example.Example!, { theme: 'theme-1' }),
      );
      const selectableStates = controls.flatMap(({ states }) => states);
      const demonstratedStates = new Set([
        ...selectableStates,
        ...interactionDrivenStates,
      ]);

      expect([...demonstratedStates].sort()).toEqual(
        [...contract.states].sort(),
      );

      for (const { legend, options } of controls) {
        const legendIndex = markup.indexOf(`<legend>${legend}</legend>`);
        expect(legendIndex).toBeGreaterThanOrEqual(0);
        const controlMarkup = markup.slice(
          legendIndex,
          markup.indexOf('</fieldset>', legendIndex),
        );
        for (const option of options) {
          expect(controlMarkup).toContain(`>${option}</button>`);
        }
      }

      if (contract.name === 'Avatar') {
        expect(markup).not.toContain('<legend>Avatar Hover</legend>');
        expect(markup).not.toContain('<legend>Trigger State</legend>');
      }

      if (interactionDrivenStates.length) {
        expect(markup).toContain('type="checkbox"');
      }

      if (composition) {
        expect(
          getContractStateOptions(composition.contract, composition.states),
        ).toEqual(composition.states);
        expect(contract.states).not.toContain('default');
        expect(contract.states).not.toContain('focusVisible');
        expect(contract.states).not.toContain('active');
      }
    },
  );
});
