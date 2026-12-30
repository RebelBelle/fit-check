// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import buttonContract from '../components/button/Button.contract.json';
import { requirementsById } from './requirements';
import { RequirementsPanel } from './RequirementsPanel';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const buttonRules = buttonContract.requirements.map((id) =>
  requirementsById.get(id)!,
);
const countAt = (level: string) =>
  buttonRules.filter((rule) => rule.level === level).length;

let root: Root;

beforeEach(() => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  act(() =>
    root.render(createElement(RequirementsPanel, { rules: buttonRules })),
  );
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
});

const chip = (label: string) =>
  document.querySelector<HTMLButtonElement>(
    `[role="group"] button[aria-label^="${label} "]`,
  );
const click = (element: HTMLElement) => act(() => element.click());
const groupHeaders = () =>
  [...document.querySelectorAll('h3')].map((heading) => heading.textContent);
const listedIds = () =>
  [...document.querySelectorAll('.requirement-id')].map((id) => id.textContent);
const rows = () => [
  ...document.querySelectorAll<HTMLButtonElement>('.requirement-row'),
];
const openIds = () =>
  rows()
    .filter((row) => row.getAttribute('aria-expanded') === 'true')
    .map((row) => row.id);
const levelIds = (level: string) =>
  buttonRules.filter((rule) => rule.level === level).map((rule) => rule.id);

describe('RequirementsPanel', () => {
  it('summarises the rule count and the rules that include a manual check', () => {
    const manual = buttonRules.filter((rule) =>
      /\bManual\b/.test(rule.checkedBy),
    ).length;
    expect(document.querySelector('.requirements-summary')?.textContent).toBe(
      `${buttonRules.length} rules · ${manual} ${manual === 1 ? 'includes' : 'include'} a manual check`,
    );
  });

  it('names each chip with its level and count, and hides empty levels', () => {
    expect(chip('All')?.getAttribute('aria-label')).toBe(
      `All ${buttonRules.length} rules`,
    );
    for (const level of ['MUST', 'SHOULD', 'COULD']) {
      const count = countAt(level);
      const label = level[0] + level.slice(1).toLowerCase();
      if (count === 0) {
        expect(chip(label)).toBeNull();
        continue;
      }
      expect(chip(label)?.getAttribute('aria-label')).toBe(
        `${label} ${count} ${count === 1 ? 'rule' : 'rules'}`,
      );
      expect(chip(label)?.textContent).toBe(`${label} · ${count}`);
    }
  });

  it('starts on All with every rule listed and the first row open', () => {
    expect(chip('All')?.getAttribute('aria-pressed')).toBe('true');
    expect(chip('Must')?.getAttribute('aria-pressed')).toBe('false');
    expect(listedIds()).toEqual(buttonContract.requirements);
    expect(openIds()).toEqual([`requirement-${buttonRules[0].id}`]);
  });

  it('shows only the selected level and opens its first row', () => {
    click(chip('Should')!);
    expect(chip('Should')?.getAttribute('aria-pressed')).toBe('true');
    expect(chip('All')?.getAttribute('aria-pressed')).toBe('false');
    expect(groupHeaders()).toEqual([`Should · ${countAt('SHOULD')}`]);
    expect(listedIds()).toEqual(levelIds('SHOULD'));
    expect(openIds()).toEqual([`requirement-${levelIds('SHOULD')[0]}`]);

    click(chip('All')!);
    expect(listedIds()).toEqual(buttonContract.requirements);
  });

  it('keeps one row open at a time and closes an open row on click', () => {
    const [first, second] = rows();
    click(second);
    expect(openIds()).toEqual([second.id]);
    click(second);
    expect(openIds()).toEqual([]);
    click(first);
    expect(openIds()).toEqual([first.id]);
  });
});

describe('RequirementsPanel issues', () => {
  it('shows an issue on the row of the rule it breaks', () => {
    act(() =>
      root.render(
        createElement(RequirementsPanel, {
          issues: [
            { rule: 'A11Y-04', variant: 'primary', message: 'Hard to read' },
          ],
          rules: buttonRules,
        }),
      ),
    );
    const flagged = rows().filter((row) =>
      row.querySelector('.requirement-issue'),
    );
    expect(flagged.map((row) => row.id)).toEqual(['requirement-A11Y-04']);
    expect(flagged[0].textContent).toContain('Primary: Hard to read');
  });
});
