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

const chip = (level: string) =>
  document.querySelector<HTMLButtonElement>(
    `[role="group"] button[aria-label^="${level} "]`,
  )!;
const click = (element: HTMLElement) => act(() => element.click());
const groupHeaders = () =>
  [...document.querySelectorAll('h3')].map(
    (heading) => heading.firstChild?.textContent,
  );
const listedIds = () =>
  [...document.querySelectorAll('.requirement-id')].map((id) => id.textContent);

describe('RequirementsPanel', () => {
  it('names each chip with its level and Button rule count', () => {
    for (const level of ['MUST', 'SHOULD', 'COULD']) {
      const count = countAt(level);
      expect(chip(level).getAttribute('aria-label')).toBe(
        `${level} ${count} ${count === 1 ? 'rule' : 'rules'}`,
      );
      expect(chip(level).textContent).toBe(`${level} ${count}`);
    }
  });

  it('starts with every level on and disables empty levels', () => {
    expect(chip('MUST').getAttribute('aria-pressed')).toBe('true');
    expect(chip('SHOULD').getAttribute('aria-pressed')).toBe('true');
    expect(chip('COULD').disabled).toBe(countAt('COULD') === 0);
    expect(listedIds()).toEqual(buttonContract.requirements);
  });

  it('shows only the rules and headers of levels that are on', () => {
    click(chip('MUST'));
    expect(chip('MUST').getAttribute('aria-pressed')).toBe('false');
    expect(groupHeaders()).toEqual(['SHOULD']);
    expect(listedIds()).toEqual(
      buttonRules.filter((rule) => rule.level === 'SHOULD').map((r) => r.id),
    );

    click(chip('MUST'));
    click(chip('SHOULD'));
    expect(groupHeaders()).toEqual(['MUST']);
  });

  it('shows an empty state when every level is off and resets the filters', () => {
    click(chip('MUST'));
    click(chip('SHOULD'));
    expect(document.body.textContent).toContain('No requirements found');
    expect(listedIds()).toEqual([]);

    const resetFilters = [...document.querySelectorAll('button')].find(
      (button) => button.textContent === 'Reset Filters',
    )!;
    click(resetFilters);
    expect(chip('MUST').getAttribute('aria-pressed')).toBe('true');
    expect(chip('SHOULD').getAttribute('aria-pressed')).toBe('true');
    expect(listedIds()).toEqual(buttonContract.requirements);
  });
});
