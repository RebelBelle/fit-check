import { createElement, isValidElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar';
import buttonContractData from './button/Button.contract.json';
import { ButtonIcon } from './button';
import cardInstanceData from './card/Card.instance.json';
import checkboxInstanceData from './checkbox/Checkbox.instance.json';
import { validateComponentContract } from './contracts.types';
import { Dialog } from './dialog';
import { Dropdown } from './dropdown';
import { instanceContracts } from './instance-contracts';
import { renderComponentInstance } from './instances';
import {
  InstanceValidationError,
  type FlexInstance,
  type FormInstance,
  type GridInstance,
  normalizeInstance,
  serializeInstance,
  type AvatarInstance,
  type ButtonInstance,
  type CardInstance,
  type CheckboxGroupInstance,
  type CheckboxInstance,
  type ButtonIconInstance,
  type InstanceContracts,
  type InputInstance,
  type SwitchInstance,
  type TextareaInstance,
} from './instances.core';
import { Tooltip } from './tooltip';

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

const invalidAvatarProps: AvatarInstance['props'] = {
  // @ts-expect-error Avatar instances reject props absent from the contract.
  alt: 'Portrait',
};
void invalidAvatarProps;

const invalidButtonProps: ButtonInstance['props'] = {
  // @ts-expect-error Button instances reject props absent from the contract.
  className: 'extra',
};
void invalidButtonProps;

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

const invalidCheckboxProps: CheckboxInstance['props'] = {
  // @ts-expect-error Checkbox instances reject callback props.
  onChange: () => undefined,
};
void invalidCheckboxProps;

const invalidCheckboxGroupSlots: CheckboxGroupInstance['slots'] = {
  legend: 'Preferences',
  // @ts-expect-error Checkbox Group children must be component instances.
  children: 'Email updates',
};
void invalidCheckboxGroupSlots;

const invalidCheckboxGroupChild: CheckboxGroupInstance['slots']['children'] = {
  // @ts-expect-error Checkbox Group children must be Checkbox instances.
  component: 'avatar',
  props: { value: 'avatar' },
  slots: { label: 'Avatar child' },
};
void invalidCheckboxGroupChild;

const invalidButtonIconProps: ButtonIconInstance['props'] = {
  label: 'Profile',
  // @ts-expect-error ButtonIcon instances reject props absent from the contract.
  size: 'lg',
};
void invalidButtonIconProps;

const invalidButtonIconSlots: ButtonIconInstance['slots'] = {
  // @ts-expect-error ButtonIcon accepts one component as its icon.
  children: [
    { component: 'avatar', props: {}, slots: {} },
    { component: 'avatar', props: {}, slots: {} },
  ],
};
void invalidButtonIconSlots;

const invalidInputSlots: InputInstance['slots'] = {
  label: 'Email',
  // @ts-expect-error Input text slots do not accept component instances.
  hint: { component: 'avatar', props: {}, slots: {} },
};
void invalidInputSlots;

const invalidSwitchProps: SwitchInstance['props'] = {
  // @ts-expect-error Switch instances reject props absent from the contract.
  onChange: () => undefined,
};
void invalidSwitchProps;

const invalidTextareaProps: TextareaInstance['props'] = {
  // @ts-expect-error Textarea instances reject props absent from the contract.
  onChange: () => undefined,
};
void invalidTextareaProps;

describe('framework-independent instance core', () => {
  const boundedNumberContract = validateComponentContract({
    ...buttonContractData,
    name: 'Bounded Number Example',
    variants: [],
    slots: [],
    propsCoverage: 'complete',
    props: [
      {
        name: 'columns',
        description: 'Sets columns at supported responsive breakpoints.',
        required: true,
        type: {
          object: [
            {
              name: 'base',
              description: 'Sets the base column count.',
              required: true,
              type: { number: { integer: true, minimum: 1, maximum: 4 } },
            },
            {
              name: 'tablet',
              description: 'Sets the tablet column count.',
              required: false,
              type: { number: { integer: true, minimum: 1, maximum: 4 } },
            },
            {
              name: 'desktop',
              description: 'Sets the desktop column count.',
              required: false,
              type: { number: { integer: true, minimum: 1, maximum: 4 } },
            },
          ],
        },
      },
    ],
  });

  it('validates reusable numeric constraints and defaults in contracts', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [],
        slots: [],
        props: [
          {
            name: 'columns',
            description: 'Selects the number of columns.',
            required: false,
            type: { number: { integer: true, minimum: 1, maximum: 4 } },
            default: 5,
          },
        ],
      }),
    ).toThrow('Invalid default for contract prop "columns".');

    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [],
        slots: [],
        props: [
          {
            name: 'columns',
            description: 'Selects the number of columns.',
            required: false,
            type: { number: { minimum: 4, maximum: 1 } },
          },
        ],
      }),
    ).toThrow('Invalid component contract.');
  });

  it('normalizes integer values within declared numeric bounds', () => {
    for (const columns of [{ base: 1 }, { base: 1, tablet: 2, desktop: 4 }]) {
      expect(
        normalizeInstance(
          { component: 'boundedNumber', props: { columns }, slots: {} },
          { boundedNumber: boundedNumberContract },
        ).props.columns,
      ).toEqual(columns);
    }

    for (const [columns, field] of [
      [{ base: 0 }, 'base'],
      [{ base: 1, tablet: 5 }, 'tablet'],
      [{ base: 1.5 }, 'base'],
    ] as const) {
      expectValidationError(
        () =>
          normalizeInstance(
            { component: 'boundedNumber', props: { columns }, slots: {} },
            { boundedNumber: boundedNumberContract },
          ),
        'INVALID_PROP_VALUE',
        ['props', 'columns', field],
      );
    }
  });

  it('normalizes and renders Avatar instances', () => {
    const normalized = normalizeInstance(
      {
        component: 'avatar',
        props: { name: 'Jordan Lee' },
        slots: {},
      },
      instanceContracts,
    );
    expect(normalized.props).toEqual({ size: 'md', name: 'Jordan Lee' });
    expect(renderToStaticMarkup(renderComponentInstance(normalized))).toContain(
      'aria-label="Jordan Lee"',
    );
  });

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
        iconPosition: 'start',
      },
      slots: { children: 'Save' },
    });
    expect(normalized).not.toBe(input);
    expect(normalized.props).not.toBe(input.props);
    expect(input.props).toEqual({ disabled: false });
  });

  it('builds ButtonIcon with a nested Avatar React element as icon content', () => {
    const normalized = normalizeInstance(
      {
        component: 'buttonIcon',
        props: { label: 'Open profile' },
        slots: {
          children: {
            component: 'avatar',
            props: { name: 'Jordan Lee' },
            slots: {},
          },
        },
      },
      instanceContracts,
    );
    const rendered = renderComponentInstance(normalized);

    expect(normalized.props).toMatchObject({
      label: 'Open profile',
      disabled: false,
      loading: false,
      type: 'button',
    });
    expect(isValidElement(rendered)).toBe(true);
    if (!isValidElement(rendered)) {
      throw new Error('Expected ButtonIcon to render a React element.');
    }
    const buttonIconElement = rendered as ReactElement<{
      label: string;
      children: ReactElement;
    }>;
    expect(buttonIconElement.type).toBe(ButtonIcon);
    expect(buttonIconElement.props.label).toBe('Open profile');
    expect(buttonIconElement.props.children.type).toBe(Avatar);
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'buttonIcon',
            props: { label: 'Open profile' },
            slots: {
              children: [
                { component: 'avatar', props: {}, slots: {} },
                { component: 'avatar', props: {}, slots: {} },
              ],
            },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'children'],
    );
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

  it('renders Avatar as nested content in a Card image slot', () => {
    const normalized = normalizeInstance(
      {
        component: 'card',
        props: {},
        slots: {
          image: {
            component: 'avatar',
            props: { name: 'Jordan Lee' },
            slots: {},
          },
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(markup).toContain('class="card card-vertical"');
    expect(markup).toContain('aria-label="Jordan Lee"');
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

  it('normalizes and renders Checkbox Group with nested Checkbox instances', () => {
    const normalized = normalizeInstance(
      {
        component: 'checkboxGroup',
        props: { name: 'notifications' },
        slots: {
          legend: 'Notifications',
          children: [
            {
              component: 'checkbox',
              props: { value: 'email' },
              slots: { label: 'Email' },
            },
            {
              component: 'checkbox',
              props: { value: 'sms', disabled: true },
              slots: { label: 'Text message' },
            },
          ],
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(normalized.props).toEqual({
      name: 'notifications',
      disabled: false,
      required: false,
      size: 'md',
      orientation: 'vertical',
      appearance: 'default',
    });
    expect(markup).toContain('<legend class="form-label">Notifications');
    expect(markup).toContain('name="notifications"');
    expect(markup).toContain('>Email</span>');
    expect(markup).toContain('disabled=""');
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'checkboxGroup',
            props: { name: 'notifications' },
            slots: {
              legend: 'Notifications',
              children: {
                component: 'avatar',
                props: {},
                slots: {},
              },
            },
          },
          instanceContracts,
        ),
      'UNKNOWN_COMPONENT',
      ['slots', 'children', 'component'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'checkboxGroup',
            props: { name: 'notifications' },
            slots: {
              legend: 'Notifications',
              children: {
                component: 'checkbox',
                props: {},
                slots: { label: 'Missing value' },
              },
            },
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_PROP',
      ['slots', 'children', 'props', 'value'],
    );
  });

  it('normalizes and renders Dialog slots with nested footer actions', () => {
    const normalized = normalizeInstance(
      {
        component: 'dialog',
        props: { open: false, variant: 'confirm' },
        slots: {
          children: [
            'This action is permanent. ',
            {
              component: 'button',
              props: {},
              slots: { children: 'Review details' },
            },
          ],
          footer: {
            component: 'button',
            props: { variant: 'primary' },
            slots: { children: 'Delete' },
          },
        },
      },
      instanceContracts,
    );
    const rendered = renderComponentInstance(normalized);
    const markup = renderToStaticMarkup(rendered);

    expect(isValidElement(rendered)).toBe(true);
    if (isValidElement(rendered)) {
      expect(rendered.type).toBe(Dialog);
      const dialogElement = rendered as ReactElement<{
        onClose: () => void;
        variant: string;
        title?: string;
      }>;
      expect(dialogElement.props.onClose).toBeTypeOf('function');
      expect(dialogElement.props.variant).toBe('confirm');
      expect(dialogElement.props.title).toBeUndefined();
    }
    expect(normalized.props.size).toBe('sm');
    expect(markup).toContain('This action is permanent.');
    expect(markup).toContain('>Review details</button>');
    expect(markup).toContain('>Delete</button>');
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'dialog',
            props: { open: false },
            slots: { title: { component: 'avatar', props: {}, slots: {} } },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'title'],
    );
  });

  it('enforces Dialog variant-dependent title and confirm-size constraints', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'dialog',
            props: { open: false, variant: 'default' },
            slots: {},
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'title'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'dialog',
            props: { open: false, variant: 'confirm', size: 'lg' },
            slots: {},
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['props', 'size'],
    );
    expect(
      normalizeInstance(
        {
          component: 'dialog',
          props: { open: false, variant: 'confirm' },
          slots: {},
        },
        instanceContracts,
      ).props.size,
    ).toBe('sm');
  });

  it('normalizes Dropdown arrays, item objects, nested icons, and one submenu level', () => {
    const normalized = normalizeInstance(
      {
        component: 'dropdown',
        props: {
          items: [
            {
              label: 'Profile',
              icon: {
                component: 'avatar',
                props: { name: 'Jordan' },
                slots: {},
              },
            },
            {
              label: 'Danger zone',
              icon: {
                component: 'avatar',
                props: { initials: 'DZ' },
                slots: {},
              },
              variant: 'danger',
              submenu: [
                {
                  label: 'Delete',
                  icon: {
                    component: 'avatar',
                    props: { initials: 'D' },
                    slots: {},
                  },
                  disabled: true,
                },
              ],
            },
          ],
        },
        slots: {
          triggerContent: {
            component: 'avatar',
            props: { name: 'Menu' },
            slots: {},
          },
        },
      },
      instanceContracts,
    );
    expect(normalized.props.label).toBe('Actions');
    const rendered = renderComponentInstance(normalized);
    expect(isValidElement(rendered)).toBe(true);
    if (isValidElement(rendered)) {
      expect(rendered.type).toBe(Dropdown);
      const dropdownElement = rendered as ReactElement<{
        items: { icon: ReactElement; submenu?: { icon: ReactElement }[] }[];
        triggerContent: ReactElement;
      }>;
      const items = dropdownElement.props.items;
      expect(items[0].icon.type).toBe(Avatar);
      expect(items[1].submenu?.[0].icon.type).toBe(Avatar);
      expect(isValidElement(dropdownElement.props.triggerContent)).toBe(true);
    }
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'dropdown',
            props: {
              items: [{ icon: { component: 'avatar', props: {}, slots: {} } }],
            },
            slots: {},
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_PROP',
      ['props', 'items', 0, 'label'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'dropdown',
            props: {
              items: [
                {
                  label: 'Save',
                  icon: { component: 'avatar', props: {}, slots: {} },
                  onSelect: true,
                },
              ],
            },
            slots: {},
          },
          instanceContracts,
        ),
      'UNSUPPORTED_PROP',
      ['props', 'items', 0, 'onSelect'],
    );
  });

  it('normalizes Input instances and declared text slots', () => {
    const normalized = normalizeInstance(
      {
        component: 'input',
        props: { type: 'email', required: false },
        slots: { label: 'Email Address', hint: 'Used for updates' },
      },
      instanceContracts,
    );

    expect(normalized.props).toEqual({
      type: 'email',
      required: false,
      size: 'md',
      disabled: false,
    });
    expect(renderToStaticMarkup(renderComponentInstance(normalized))).toContain(
      'Used for updates',
    );
  });

  it('validates the required Input label slot', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'input', props: {}, slots: {} },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'label'],
    );
  });

  it('restricts Radio Group children to contract-defined Radio instances', () => {
    const normalized = normalizeInstance(
      {
        component: 'radioGroup',
        props: { name: 'plan' },
        slots: {
          legend: 'Plan',
          children: [
            {
              component: 'radio',
              props: { value: 'basic' },
              slots: { label: 'Basic' },
            },
            {
              component: 'radio',
              props: { value: 'pro', disabled: true },
              slots: { label: 'Pro' },
            },
          ],
          hint: 'Choose one',
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));
    expect(markup).toContain('<legend class="form-label">Plan');
    expect(markup).toContain('name="plan"');
    expect(markup).toContain('>Basic</span>');
    expect(markup).toContain('>Pro</span>');
    expect(markup).toContain('Choose one');
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'radioGroup',
            props: { name: 'plan' },
            slots: {
              legend: 'Plan',
              children: {
                component: 'checkbox',
                props: {},
                slots: { label: 'Wrong child' },
              },
            },
          },
          instanceContracts,
        ),
      'UNKNOWN_COMPONENT',
      ['slots', 'children', 'component'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'radio', props: { value: 'x' }, slots: { label: 'X' } },
          instanceContracts,
        ),
      'UNKNOWN_COMPONENT',
      ['component'],
    );
  });

  it('normalizes and renders Select options and grouped options', () => {
    const normalized = normalizeInstance(
      {
        component: 'select',
        props: { required: true, disabled: false },
        slots: {
          label: 'Country',
          children: [
            {
              component: 'option',
              props: { value: 'ca' },
              slots: { children: 'Canada' },
            },
            {
              component: 'optgroup',
              props: { label: 'Other' },
              slots: {
                children: [
                  {
                    component: 'option',
                    props: { value: 'us', disabled: true },
                    slots: { children: 'United States' },
                  },
                ],
              },
            },
          ],
          hint: 'Choose a country',
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(normalized.props.size).toBe('md');
    expect(markup).toContain('<label class="form-label"');
    expect(markup).toContain('<option value="ca">Canada</option>');
    expect(markup).toContain('<optgroup label="Other">');
    expect(markup).toContain('value="us" disabled=""');
    expect(markup).toContain('Choose a country');
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'select',
            props: {},
            slots: {
              label: 'Country',
              children: {
                component: 'button',
                props: {},
                slots: { children: 'Invalid option' },
              },
            },
          },
          instanceContracts,
        ),
      'UNKNOWN_COMPONENT',
      ['slots', 'children', 'component'],
    );
  });

  it('normalizes and renders Switch instances', () => {
    const normalized = normalizeInstance(
      {
        component: 'switch',
        props: { checked: false },
        slots: { label: 'Email notifications' },
      },
      instanceContracts,
    );
    expect(normalized.props).toEqual({
      checked: false,
      size: 'md',
      labelPosition: 'end',
    });
    expect(renderToStaticMarkup(renderComponentInstance(normalized))).toContain(
      'role="switch"',
    );
  });

  it('validates an invalid Switch prop and blank required label', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'switch',
            props: { labelPosition: 'top' },
            slots: { label: 'Email notifications' },
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['props', 'labelPosition'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'switch', props: {}, slots: { label: '  ' } },
          instanceContracts,
        ),
      'BLANK_REQUIRED_SLOT',
      ['slots', 'label'],
    );
  });

  it('normalizes and renders Tabs with mixed nested panel content', () => {
    const normalized = normalizeInstance(
      {
        component: 'tabs',
        props: { label: 'Project sections', defaultValue: 'overview' },
        slots: {
          items: [
            {
              component: 'tab',
              props: { value: 'overview' },
              slots: { label: 'Overview', content: 'Project status' },
            },
            {
              component: 'tab',
              props: { value: 'files', disabled: true },
              slots: {
                label: 'Files',
                content: [
                  'Browse files ',
                  {
                    component: 'button',
                    props: {},
                    slots: { children: 'Open files' },
                  },
                ],
              },
            },
          ],
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(markup).toContain('aria-label="Project sections"');
    expect(markup).toContain('role="tab"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain('disabled=""');
    expect(markup).toContain('Project status');
    expect(markup).toContain('Browse files');
    expect(markup).toContain('>Open files</button>');
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'tabs',
            props: { label: 'Sections' },
            slots: {
              items: {
                component: 'tab',
                props: {},
                slots: { label: 'Missing value', content: 'Panel' },
              },
            },
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_PROP',
      ['slots', 'items', 'props', 'value'],
    );
  });

  it('normalizes and renders Textarea defaults and text slots', () => {
    const normalized = normalizeInstance(
      {
        component: 'textarea',
        props: { rows: 4, required: false },
        slots: { label: 'Project Summary', hint: 'Keep it brief' },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(normalized.props).toEqual({
      rows: 4,
      required: false,
      size: 'md',
    });
    expect(markup).toContain('rows="4"');
    expect(markup).toContain('>Project Summary</label>');
    expect(markup).toContain('Keep it brief');
  });
  it('validates and renders Tooltip with one required component trigger', () => {
    const normalized = normalizeInstance(
      {
        component: 'tooltip',
        props: { content: 'More information' },
        slots: {
          children: {
            component: 'button',
            props: {},
            slots: { children: 'Help' },
          },
        },
      },
      instanceContracts,
    );
    const rendered = renderComponentInstance(normalized);
    expect(isValidElement(rendered)).toBe(true);
    if (isValidElement(rendered)) {
      expect(rendered.type).toBe(Tooltip);
      const tooltipElement = rendered as ReactElement<{
        children: ReactElement<{ children: string }>;
      }>;
      expect(isValidElement(tooltipElement.props.children)).toBe(true);
      expect(tooltipElement.props.children.props.children).toBe('Help');
    }
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'tooltip',
            props: { content: 'Help' },
            slots: {
              children: [
                { component: 'button', props: {}, slots: { children: 'A' } },
              ],
            },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'children'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'tooltip',
            props: { content: 'Help' },
            slots: {},
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'children'],
    );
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

  it('rejects a prop that requires an undeclared prop or slot', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        props: buttonContractData.props.map((prop) =>
          prop.name === 'iconPosition' ? { ...prop, requires: 'badge' } : prop,
        ),
      }),
    ).toThrow(
      'Contract prop "iconPosition" requires an undeclared prop or slot.',
    );
  });

  it('rejects variant values outside the associated prop enum', () => {
    expect(() =>
      validateComponentContract({
        ...buttonContractData,
        variants: [
          {
            ...buttonContractData.variants[0],
            values: [...buttonContractData.variants[0].values, 'unknown'],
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
    ).toEqual({ orientation: 'vertical', headingLevel: 3, variant: 'default' });
  });

  it('enforces required component and text slots for new instances', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'checkboxGroup',
            props: { name: 'preferences' },
            slots: { legend: 'Preferences' },
          },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'children'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          { component: 'textarea', props: {}, slots: {} },
          instanceContracts,
        ),
      'MISSING_REQUIRED_SLOT',
      ['slots', 'label'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'buttonIcon',
            props: { label: 'Open profile' },
            slots: { children: 'avatar' },
          },
          instanceContracts,
        ),
      'INVALID_SLOT_CONTENT',
      ['slots', 'children'],
    );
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
            props: { variant: 'unknown' },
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
                  props: { variant: 'unknown' },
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

  it('normalizes and renders recursively composed Flex instances', () => {
    const input = {
      component: 'flex',
      props: { justifyContent: 'between' },
      slots: {
        children: [
          {
            component: 'flex',
            props: { direction: 'column', gap: 'sm' },
            slots: {
              children: [
                'Notifications',
                {
                  component: 'switch',
                  props: {},
                  slots: { label: 'Email updates' },
                },
              ],
            },
          },
          {
            component: 'button',
            props: { variant: 'outline' },
            slots: { children: 'Manage' },
          },
        ],
      },
    } satisfies FlexInstance;

    const normalized = normalizeInstance(input, instanceContracts);
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(JSON.parse(serializeInstance(normalized))).toEqual(normalized);
    expect(normalized.props).toMatchObject({
      direction: 'row',
      gap: 'md',
      alignItems: 'stretch',
      justifyContent: 'between',
      wrap: false,
    });
    expect(markup).toContain('class="layout-flex"');
    expect(markup).toContain('data-direction="column"');
    expect(markup).toContain('Notifications');
    expect(markup).toContain('Email updates');
    expect(markup).toContain('Manage</button>');
  });

  it('normalizes and renders responsive weighted Grid tracks', () => {
    const input = {
      component: 'grid',
      props: { columns: { base: 1, desktop: [1, 3] } },
      slots: {
        children: [
          { component: 'card', props: {}, slots: { title: 'Navigation' } },
          { component: 'card', props: {}, slots: { title: 'Main content' } },
        ],
      },
    } satisfies GridInstance;

    const normalized = normalizeInstance(input, instanceContracts);
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));

    expect(JSON.parse(serializeInstance(normalized))).toEqual(normalized);
    expect(markup).toContain(
      '--layout-grid-template-desktop:minmax(0, 1fr) minmax(0, 3fr)',
    );
    expect(markup).toContain('Navigation');
    expect(markup).toContain('Main content');
  });

  it('normalizes and renders Form with a labelled header, fields, and actions', () => {
    const input = {
      component: 'form',
      props: {},
      slots: {
        title: 'Project Details',
        description: 'Share the basics.',
        children: {
          component: 'input',
          props: {},
          slots: { label: 'Project Name' },
        },
        actions: {
          component: 'button',
          props: {},
          slots: { children: 'Save' },
        },
      },
    } satisfies FormInstance;

    const normalized = normalizeInstance(input, instanceContracts);
    const markup = renderToStaticMarkup(renderComponentInstance(normalized));
    const titleId = markup.match(/<h2 class="form-title" id="([^"]+)"/)?.[1];

    expect(JSON.parse(serializeInstance(normalized))).toEqual(normalized);
    expect(markup.startsWith('<form class="form"')).toBe(true);
    expect(titleId).toBeTruthy();
    expect(markup).toContain(`aria-labelledby="${titleId}"`);
    expect(markup.indexOf('Project Name')).toBeLessThan(
      markup.indexOf('<div class="form-actions">'),
    );
    expect(markup).toContain('>Save</button>');
  });

  it('rejects weighted Grid tracks outside the declared bounds', () => {
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'grid',
            props: { columns: { base: 1, desktop: [1, 5] } },
            slots: {},
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['props', 'columns', 'desktop'],
    );
    expectValidationError(
      () =>
        normalizeInstance(
          {
            component: 'grid',
            props: { columns: { base: 1, desktop: [1] } },
            slots: {},
          },
          instanceContracts,
        ),
      'INVALID_PROP_VALUE',
      ['props', 'columns', 'desktop'],
    );
  });
});

describe('Header instances', () => {
  it('renders link instances as the header links', () => {
    const instance = normalizeInstance(
      {
        component: 'header',
        props: {},
        slots: {
          brand: {
            component: 'link',
            props: { href: '#' },
            slots: { children: 'Acme' },
          },
          links: {
            component: 'headerLink',
            props: { href: '#work', current: true },
            slots: { label: 'Work' },
          },
        },
      },
      instanceContracts,
    );
    const markup = renderToStaticMarkup(renderComponentInstance(instance));
    expect(markup).toContain(
      '<a aria-current="page" class="header-link" href="#work">Work</a>',
    );
  });
});

describe('Breadcrumb and List instances', () => {
  const render = (component: string, items: object[]) =>
    renderToStaticMarkup(
      renderComponentInstance(
        normalizeInstance(
          { component, props: {}, slots: { items } },
          instanceContracts,
        ),
      ),
    );

  it('renders item instances as breadcrumb pages', () => {
    const markup = render('breadcrumb', [
      {
        component: 'breadcrumbItem',
        props: { href: '#work' },
        slots: { label: 'Work' },
      },
      { component: 'breadcrumbItem', props: {}, slots: { label: 'Project' } },
    ]);
    expect(markup).toContain('href="#work">Work</a>');
    expect(markup).toContain('aria-current="page">Project</span>');
  });

  it('renders item instances as list rows, with nested content', () => {
    const markup = render('list', [
      {
        component: 'listItem',
        props: { id: 'a', href: '#a' },
        slots: {
          title: 'Breakfast',
          end: { component: 'badge', props: {}, slots: { children: 'New' } },
        },
      },
    ]);
    expect(markup).toContain('href="#a">Breakfast</a>');
    expect(markup).toContain('New');
  });
});
