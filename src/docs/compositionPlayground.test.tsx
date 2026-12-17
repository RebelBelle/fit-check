// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { segmentLabel } from './contractOptions';
import type { ExampleModule } from './types';

// Composed playgrounds keep parent or trigger states in their own control,
// show it only while the composition is on, preview each parent state, and
// keep the composed preview interactive.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const composed = Object.entries(
  import.meta.glob<ExampleModule>('../components/**/*.examples.tsx', {
    eager: true,
    import: 'default',
  }),
)
  .filter(([, example]) => example.stateCoverage?.composition)
  .map(([path, example]) => ({
    slug: path.slice(path.lastIndexOf('/') + 1, -'.examples.tsx'.length),
    example,
    composition: example.stateCoverage!.composition!,
  }));

const control = (legend: string) =>
  [...document.querySelectorAll('fieldset')].find(
    (fieldset) => fieldset.querySelector('legend')?.textContent === legend,
  );
const options = (legend: string) =>
  [...(control(legend)?.querySelectorAll('button') ?? [])].map(
    (button) => button.textContent,
  );
const choose = (legend: string, option: string) =>
  act(() => {
    [...control(legend)!.querySelectorAll('button')]
      .find((button) => button.textContent === segmentLabel(option))!
      .click();
  });

const toggle = (label: string) =>
  act(() => {
    [...document.querySelectorAll('label')]
      .find((element) => element.textContent === label)!
      .querySelector<HTMLElement>('[role="switch"]')!
      .click();
  });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('composed playgrounds', () => {
  it('has at least one composed playground to check', () => {
    expect(composed.length).toBeGreaterThan(0);
  });

  it.each(composed)(
    '$slug separates and demonstrates composition states',
    ({ example, composition }) => {
      const container = document.body.appendChild(
        document.createElement('div'),
      );
      act(() =>
        createRoot(container).render(
          createElement(example.Example!, { theme: 'theme-1' }),
        ),
      );
      const canvas = container.querySelector('.playground-canvas')!;

      expect(control(composition.stateLegend)).toBeUndefined();
      toggle(composition.legend);
      const stateLabels = composition.states.map(segmentLabel);
      expect(options(composition.stateLegend)).toEqual(stateLabels);
      expect(
        options('State').filter((state) => stateLabels.includes(state!)),
      ).toEqual([]);

      const previews = composition.states.map((state) => {
        choose(composition.stateLegend, state);
        return canvas.innerHTML;
      });
      expect(new Set(previews).size).toBe(composition.states.length);

      const trigger = canvas.querySelector<HTMLElement>('[aria-haspopup]');
      expect(trigger).not.toBeNull();
      act(() => trigger!.click());
      expect(trigger!.getAttribute('aria-expanded')).toBe('true');
    },
  );
});
