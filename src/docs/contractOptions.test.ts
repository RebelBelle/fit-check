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
import { getContractControls } from './ContractPlayground';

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
const pendingStateCoverage = new Set<string>([]);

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
        expect(markup).toMatch(/<(button|input)\b/);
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

describe('contract-driven playground controls', () => {
  const controlContract: ComponentContract = {
    ...contract,
    variants: [
      { prop: 'variant', values: ['a', 'b'], default: 'a' },
      { prop: 'size', values: ['sm', 'md'], default: 'md' },
    ],
    props: [
      { name: 'busy', description: '', required: false, type: 'boolean' },
      { name: 'invalid', description: '', required: false, type: 'boolean' },
      { name: 'type', description: '', required: false, type: { enum: ['x'] } },
      {
        name: 'size',
        description: '',
        required: false,
        type: { enum: ['sm', 'md'] },
      },
      {
        name: 'variant',
        description: '',
        required: false,
        type: { enum: ['a', 'b'] },
      },
    ],
  };

  it('orders variants, then other enums, then booleans not driven by a state', () => {
    expect(
      getContractControls(controlContract).map(({ legend }) => legend),
    ).toEqual(['Variant', 'Size', 'Type', 'Busy']);
  });

  it('rejects props it cannot control unless excluded with a reason', () => {
    const withLabel: ComponentContract = {
      ...controlContract,
      props: [
        ...controlContract.props,
        { name: 'label', description: '', required: true, type: 'string' },
      ],
    };
    expect(() => getContractControls(withLabel)).toThrow(
      'Example playground has no control for prop(s): label.',
    );
    expect(() =>
      getContractControls(withLabel, { label: 'Set by the example' }),
    ).not.toThrow();
  });
});

// Examples whose playground is still hand-built. This is the migration work
// list; remove a slug once its example uses ContractPlayground.
const pendingContractPlayground = new Set([
  'avatar',
  'buttonicon',
  'card',
  'checkbox',
  'checkboxgroup',
  'dialog',
  'dropdown',
  'flex',
  'form',
  'grid',
  'icon',
  'input',
  'radio',
  'select',
  'switch',
  'tabs',
  'textarea',
  'tooltip',
]);

describe('playground migration', () => {
  it.each(
    Object.entries(examplesBySlug).filter(([, example]) => example.Example),
  )('%s uses the contract-driven playground or is pending', (slug, example) => {
    const markup = renderToStaticMarkup(
      createElement(example.Example!, { theme: 'theme-1' }),
    );
    expect(
      markup.includes('playground-contract-check'),
      pendingContractPlayground.has(slug)
        ? `"${slug}" now uses ContractPlayground; remove it from pendingContractPlayground`
        : `"${slug}" must use ContractPlayground`,
    ).toBe(!pendingContractPlayground.has(slug));
  });
});
