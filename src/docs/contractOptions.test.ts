import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ComponentContract } from '../components/contracts.types';
import type { ExampleModule } from './types';
import {
  getContractStateOptions,
  getContractVariantOptions,
} from './contractOptions';
import { componentContractsByExampleSlug } from './componentContracts';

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

const examplesBySlug = Object.fromEntries(
  Object.entries(
    import.meta.glob<ExampleModule>('../components/**/*.examples.tsx', {
      eager: true,
      import: 'default',
    }),
  ).map(([path, example]) => [
    path
      .slice(path.lastIndexOf('/') + 1, -'.examples.tsx'.length)
      .toLowerCase(),
    example,
  ]),
);

const contractsWithStates = Object.entries(componentContractsByExampleSlug)
  .filter(([, contract]) => contract.states.length > 0)
  .map(([slug, contract]) => ({
    slug,
    contract,
    example: examplesBySlug[slug],
  }));

// Examples that do not declare stateCoverage yet. This is the work list for
// completing examples; remove a slug once its example declares coverage.
const pendingStateCoverage = new Set<string>([
  'button',
  'buttonicon',
  'card',
  'dialog',
  'dropdown',
  'form',
  'icon',
  'input',
  'radio',
  'select',
  'tabs',
  'textarea',
  'tooltip',
]);

const coveredContracts = contractsWithStates.filter(
  ({ example }) => example.stateCoverage,
);

describe('component contract state demonstrations', () => {
  it.each(contractsWithStates)(
    '$contract.name declares state coverage or is pending',
    ({ slug, example }) => {
      expect(
        Boolean(example.stateCoverage),
        pendingStateCoverage.has(slug)
          ? `"${slug}" now declares stateCoverage; remove it from pendingStateCoverage`
          : `"${slug}" must declare stateCoverage in its example`,
      ).toBe(!pendingStateCoverage.has(slug));
    },
  );

  it.each(coveredContracts)(
    '$contract.name accounts for component and composition states separately',
    ({ contract, example }) => {
      const {
        controls,
        interactionDrivenStates = [],
        composition,
      } = example.stateCoverage!;
      const markup = renderToStaticMarkup(
        createElement(example.Example!, { theme: 'theme-1' }),
      );
      const selectableStates = controls.flatMap(
        ({ options, states = options }) => states,
      );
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
