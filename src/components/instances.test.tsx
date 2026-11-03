import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import buttonContractData from './button/Button.contract.json';
import cardInstanceData from './card/Card.instance.json';
import checkboxInstanceData from './checkbox/Checkbox.instance.json';
import { validateComponentContract } from './contracts.types';
import { instanceContracts } from './instance-contracts';
import {
  InstanceValidationError,
  normalizeInstance,
  serializeInstance,
  type ButtonInstance,
  type CardInstance,
  type CheckboxInstance,
  type InstanceContracts,
} from './instances.core';
import { renderComponentInstance } from './instances';
import { renderToStaticMarkup } from 'react-dom/server';

const buttonContract = validateComponentContract(buttonContractData);

const expectValidationError = (
  run: () => unknown,
  code: InstanceValidationError['code'],
  path: (string | number)[],
) => {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(InstanceValidationError);
    expect(error).toMatchObject({ code, path });
    return;
  }

  throw new Error('Expected instance validation to fail.');
};

const validCardSlots: CardInstance['slots'] = {
  titleActions: {
    component: 'button',
    props: { variant: 'ghost' },
    slots: { children: 'View' },
  },
};
void validCardSlots;

const invalidCardSlots: CardInstance['slots'] = {
  // @ts-expect-error Card titleActions accepts component instances, not text.
  titleActions: 'View',
};
void invalidCardSlots;

const invalidButtonProps: ButtonInstance['props'] = {
  // @ts-expect-error Button instances reject props absent from the contract.
  className: 'extra',
};
void invalidButtonProps;

const invalidCheckboxProps: CheckboxInstance['props'] = {
  // @ts-expect-error Checkbox instances reject callback props.
  onChange: () => undefined,
};
void invalidCheckboxProps;

describe('framework-independent instance core', () => {
  it('normalizes defaults into a fresh tree without mutating input', () => {
    const input = {
      component: 'button',
      props: { disabled: false },
      slots: { children: 'Save' },
    };
    const normalized = normalizeInstance(input, instanceContracts);

    expect(normalized).toEqual({
      component: 'button',
      props: {
        disabled: false,
        variant: 'primary',
        size: 'md',
        type: 'button',
        loading: false,
      },
      slots: { children: 'Save' },
    });
    expect(normalized).not.toBe(input);
    expect(normalized.props).not.toBe(input.props);
    expect(input.props).toEqual({ disabled: false });
  });

  it('rejects inconsistent variant and prop defaults', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [
          { ...buttonContractData.variants[0], default: 'secondary' },
          ...buttonContractData.variants.slice(1),
        ],
      }),
    ).toThrow('Variant and prop defaults disagree for "variant".');
  });

  it('rejects variants that reference undeclared props', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [
          { prop: 'tone', values: ['primary'], default: 'primary' },
          ...buttonContractData.variants.slice(1),
        ],
      }),
    ).toThrow('Variant references undeclared prop "tone".');
  });

  it('rejects variant values outside the associated prop enum', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [
          {
            ...buttonContractData.variants[0],
            values: [...buttonContractData.variants[0].values, 'danger'],
          },
          ...buttonContractData.variants.slice(1),
        ],
      }),
    ).toThrow('Variant values exceed the enum for prop "variant".');
  });

  it('normalizes nested components recursively and renders the normalized tree', () => {
    const input = {
      component: 'card',
      props: {},
      slots: {
        children: {
          component: 'card',
          props: {},
          slots: {
            children: {
              component: 'button',
              props: {},
              slots: { children: 'Nested action' },
            },
          },
        },
      },
    };
    const normalized = normalizeInstance(input, instanceContracts);
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(markup.match(/class="card card-vertical"/g)).toHaveLength(2);
    expect(markup).toContain('>Nested action</button>');
    expect(
      (normalized.slots.children as { props: Record<string, unknown> }).props,
    ).toEqual({ layout: 'vertical' });
  });

  it('normalizes and renders the Card JSON with mixed ordered slot content', () => {
    const normalized = normalizeInstance(cardInstanceData, instanceContracts);
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(markup).toContain('<h3 class="card-title">Release notes</h3>');
    expect(markup).toContain('>View</button>');
    expect(markup.indexOf('Read the ')).toBeLessThan(
      markup.indexOf('>release notes</button>'),
    );
    expect(markup.indexOf('>release notes</button>')).toBeLessThan(
      markup.indexOf(' before deployment.'),
    );
  });

  it('normalizes Checkbox defaults and declared text slots', () => {
    const normalized = normalizeInstance(
      checkboxInstanceData,
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(normalized.props.size).toBe('md');
    expect(markup).toContain('Email me product updates');
    expect(markup).toContain('You can unsubscribe at any time');
  });

  it('serializes normalized trees as ordinary JSON and preserves array order', () => {
    const normalized = normalizeInstance(cardInstanceData, instanceContracts);
    const serialized = serializeInstance(normalized);

    expect(JSON.parse(serialized)).toEqual(normalized);
    expect(serialized.indexOf('Read the ')).toBeLessThan(
      serialized.indexOf('release notes'),
    );
    expect(serialized.indexOf('release notes')).toBeLessThan(
      serialized.indexOf('before deployment.'),
    );
  });

  it('reports structured paths for invalid props and nested instances', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'button',
            props: { variant: 'danger' },
            slots: { children: 'Save' },
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['props', 'variant'],
    );

    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'card',
            props: {},
            slots: {
              children: [
                'Read ',
                {
                  component: 'button',
                  props: { variant: 'danger' },
                  slots: { children: 'this' },
                },
              ],
            },
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['slots', 'children', 1, 'props', 'variant'],
    );
  });

  it('rejects callbacks and React elements as non-instance data', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'button',
            props: { disabled: () => undefined },
            slots: { children: 'Save' },
          },
          instanceContracts,
        ),
      'NON_JSON_VALUE',
      ['props', 'disabled'],
    );

    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'button',
            props: {},
            slots: { children: createElement('span', null, 'Save') },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'children'],
    );
  });

  it('reports missing required props, slots, and unknown component keys', () => {
    const contractWithRequiredProp = validateComponentContract({
      ...buttonContract,
      props: [
        ...buttonContract.props,
        {
          name: 'label',
          description: 'Required label.',
          required: true,
          type: 'string',
        },
      ],
    });
    const contracts = {
      button: buttonContract,
      requiredButton: contractWithRequiredProp,
    } satisfies InstanceContracts;

    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'requiredButton',
            props: {},
            slots: { children: 'Save' },
          },
          contracts,
        ),
      'MISSING_REQUIRED_PROP',
      ['props', 'label'],
    );

    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'button', props: {}, slots: {} },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'children'],
    );

    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'notRegistered', props: {}, slots: {} },
          instanceContracts,
        ),
      'UNKNOWN_COMPONENT',
      ['component'],
    );
  });

  it('rejects values that do not match declared slot content types', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'card',
            props: {},
            slots: { titleActions: 'View' },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'titleActions'],
    );
  });
});
