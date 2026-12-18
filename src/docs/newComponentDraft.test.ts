import { describe, expect, it } from 'vitest';
import {
  checkDraft,
  draftToContract,
  emptyDraft,
  newProp,
  newSlot,
  sharedStates,
  toCamelCase,
  toCamelCaseList,
  toTitleCaseName,
  type ComponentDraft,
} from './newComponentDraft';

const draft: ComponentDraft = {
  name: 'Status Badge',
  purpose: 'Shows a short status next to related content.',
  props: [
    {
      ...newProp(),
      name: 'tone',
      type: 'enum',
      values: 'neutral, danger',
      variant: true,
    },
    { ...newProp(), name: 'pulsing', type: 'boolean', default: 'false' },
    { ...newProp(), name: 'count', type: 'number', min: '0', max: '99' },
  ],
  slots: [{ ...newSlot(), name: 'children', required: true }],
  states: ['default', 'disabled'],
  newStates: 'stale, disabled',
};

describe('New Component draft', () => {
  it('builds a valid contract from a filled draft', () => {
    const result = checkDraft(draft);
    expect('contract' in result).toBe(true);
  });

  it('gives a variant its first value as the default', () => {
    const contract = draftToContract(draft);
    expect(contract.variants).toEqual([
      { prop: 'tone', values: ['neutral', 'danger'], default: 'neutral' },
    ]);
    expect(contract.props[0].default).toBe('neutral');
  });

  it('turns defaults and bounds into contract values', () => {
    const contract = draftToContract(draft);
    expect(contract.props[1]).toMatchObject({
      type: 'boolean',
      default: false,
    });
    expect(contract.props[2].type).toEqual({
      number: { minimum: 0, maximum: 99 },
    });
    expect(contract.states).toEqual(['default', 'disabled', 'stale']);
  });

  it('keeps a prop required only when it has no default', () => {
    const required = draft.props.map((prop) => ({ ...prop, required: true }));
    const contract = draftToContract({
      ...draft,
      props: [
        ...required,
        { ...newProp(), name: 'label', required: true },
        { ...newProp(), name: 'title', required: true, default: 'Status' },
      ],
    });
    expect(contract.props.map((prop) => prop.required)).toEqual([
      false,
      false,
      true,
      true,
      false,
    ]);
  });

  it.each([
    ['Icon Position', 'iconPosition'],
    ['icon-position', 'iconPosition'],
    ['icon_position', 'iconPosition'],
    ['iconPosition', 'iconPosition'],
    ['URL path', 'urlPath'],
  ])('formats %s as camelCase', (typed, name) => {
    expect(toCamelCase(typed)).toBe(name);
  });

  it('formats lists and component names', () => {
    expect(toCamelCaseList('Focus Visible, , with-title')).toBe(
      'focusVisible, withTitle',
    );
    expect(toTitleCaseName('status badge')).toBe('Status Badge');
    expect(toTitleCaseName('statusBadge')).toBe('Status Badge');
  });

  it.each([
    [emptyDraft, 'Name your component to start'],
    [{ ...draft, name: 'status badge' }, 'Name uses Title Case words'],
    [{ ...draft, purpose: ' ' }, 'Describe what it is for'],
    [
      { ...draft, slots: [{ ...newSlot(), name: 'tone' }] },
      'Each prop and slot needs its own name',
    ],
    [
      { ...draft, props: [{ ...newProp(), name: 'tone', type: 'enum' }] },
      'List the values for tone',
    ],
  ] satisfies [ComponentDraft, string][])(
    'names the first thing to fix: %#',
    (input, problem) => {
      const result = checkDraft(input);
      expect('problem' in result && result.problem).toContain(problem);
    },
  );

  it('offers states two or more components share, most used first', () => {
    const contract = (states: string[]) =>
      ({ states }) as unknown as Parameters<typeof sharedStates>[0][number];
    expect(
      sharedStates([
        contract(['hover', 'disabled', 'stale']),
        contract(['disabled', 'hover']),
        contract(['disabled']),
      ]),
    ).toEqual(['disabled', 'hover']);
  });

  it('records the existing components a slot holds as composition', () => {
    const contract = draftToContract({
      ...draft,
      slots: [
        {
          ...newSlot(),
          name: 'children',
          contentType: 'component',
          components: ['Avatar', 'Button', 'Card'],
        },
        { ...newSlot(), name: 'label', components: ['Button'] },
      ],
    });
    expect(contract.composition).toEqual([
      'The children slot can hold Avatar, Button or Card.',
    ]);
  });
});
