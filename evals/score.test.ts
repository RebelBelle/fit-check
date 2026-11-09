import { describe, expect, it } from 'vitest';
import { instanceContracts } from '../src/components/instance-contracts';
import { normalizeInstance } from '../src/components/instances.core';

// Scores the recorded JSON-instance eval runs (tasks T1 and T2) with the
// rubric in results.md. Deterministic: same outputs, same scores.
type Node = {
  component?: string;
  props?: Record<string, unknown>;
  slots?: Record<string, unknown>;
};

const outputs = import.meta.glob<unknown>('./runs/*/*.instance.json', {
  eager: true,
  import: 'default',
});

const nodesIn = (value: unknown): Node[] => {
  if (Array.isArray(value)) return value.flatMap(nodesIn);
  if (!value || typeof value !== 'object') return [];
  const node = value as Node;
  return [node, ...Object.values(node.slots ?? {}).flatMap(nodesIn)];
};
const textOf = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : Array.isArray(value)
      ? value.map(textOf).join('')
      : '';
const minorWords = new Set(
  'a an and as at but by for in nor of on or per the to up via'.split(' '),
);
const words = (text: string) => text.match(/[A-Za-z][\w'’-]*/g) ?? [];
// Title Case per the root AGENTS.md UI text rules.
const isTitleCase = (text: string) =>
  words(text).every(
    (word, index, all) =>
      /^[A-Z0-9]/.test(word) ||
      (index > 0 && index < all.length - 1 && minorWords.has(word)),
  );
// Sentence case: first word capitalized, later major words lowercase.
const isSentenceCase = (text: string) => {
  const [first = '', ...rest] = words(text);
  return (
    /^[A-Z]/.test(first) &&
    rest.some((word) => !minorWords.has(word)) &&
    !rest.every((word) => /^[A-Z]/.test(word) || minorWords.has(word))
  );
};
const isValid = (input: unknown) => {
  try {
    normalizeInstance(input, instanceContracts);
    return true;
  } catch {
    return false;
  }
};

const scoreDialog = (root: Node) => {
  const buttons = nodesIn(root.slots?.footer).filter(
    ({ component }) => component === 'button',
  );
  return {
    valid: isValid(root),
    confirmVariant:
      root.component === 'dialog' && root.props?.variant === 'confirm',
    open: root.props?.open === true,
    // Confirm renders its own Cancel, so the footer adds only the decision.
    footerActions:
      buttons.length >= 1 &&
      buttons.every((button) => {
        const label = textOf(button.slots?.children);
        return label !== 'Cancel' && isTitleCase(label);
      }),
    titleTitleCase:
      root.slots?.title === undefined || isTitleCase(textOf(root.slots.title)),
  };
};

const scoreForm = (root: Node) => {
  const nodes = nodesIn(root);
  const of = (component: string) =>
    nodes.filter((node) => node.component === component);
  const frequencyLabels = [
    ...of('radio').map((radio) => textOf(radio.slots?.label)),
    ...of('option').map((option) => textOf(option.slots?.children)),
  ].sort();
  const optIns = [...of('checkbox'), ...of('switch')];
  const titleCaseTexts = [
    textOf(root.slots?.title),
    ...of('input').map((input) => textOf(input.slots?.label)),
    ...of('radioGroup').map((group) => textOf(group.slots?.legend)),
    ...of('select').map((select) => textOf(select.slots?.label)),
    ...of('button').map((button) => textOf(button.slots?.children)),
  ].filter(Boolean);
  return {
    valid: isValid(root),
    formWithAction:
      root.component === 'form' &&
      nodesIn(root.slots?.actions).some(
        ({ component }) => component === 'button',
      ),
    requiredEmail: of('input').some(
      ({ props }) => props?.required === true && props?.type === 'email',
    ),
    dailyWeekly: frequencyLabels.join() === 'Daily,Weekly',
    optInSentenceCase:
      optIns.length === 1 && isSentenceCase(textOf(optIns[0].slots?.label)),
    labelsTitleCase: titleCaseTexts.every(isTitleCase),
  };
};

const scores = Object.fromEntries(
  Object.entries(outputs)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, output]) => {
      const run = path.split('/')[2];
      const checks = run.startsWith('t1')
        ? scoreDialog(output as Node)
        : scoreForm(output as Node);
      return [run, checks];
    }),
);

describe('eval scores', () => {
  it('match the scores recorded in results.md', () => {
    expect(scores).toEqual({
      't1-with': {
        valid: true,
        confirmVariant: true,
        open: true,
        footerActions: true,
        titleTitleCase: true,
      },
      't1-without': {
        valid: true,
        confirmVariant: true,
        open: true,
        footerActions: true,
        titleTitleCase: true,
      },
      't2-with': {
        valid: true,
        formWithAction: true,
        requiredEmail: true,
        dailyWeekly: true,
        optInSentenceCase: true,
        labelsTitleCase: true,
      },
      't2-without': {
        valid: true,
        formWithAction: true,
        requiredEmail: true,
        dailyWeekly: true,
        optInSentenceCase: true,
        labelsTitleCase: true,
      },
    });
  });
});
