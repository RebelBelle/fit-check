// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { ColorsPage, MotionPage, TypographyPage } from './Foundations';
import type { ExampleModule } from './types';

// Automates the structural accessibility requirements (names, roles, ARIA
// wiring, headings, icons) for every example in every playground option.
// Contrast and target size need real layout, so they stay in the browser audit.
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const examples = Object.entries(
  import.meta.glob<ExampleModule>('../components/**/*.examples.tsx', {
    eager: true,
    import: 'default',
  }),
)
  .map(([path, example]) => ({
    slug: path.slice(path.lastIndexOf('/') + 1, -'.examples.tsx'.length),
    example,
  }))
  // Foundations pages are docs pages, not component examples, but get the
  // same structural checks.
  .concat(
    [ColorsPage, TypographyPage, MotionPage].map((Example) => ({
      slug: Example.name,
      example: { title: Example.name, description: '', Example },
    })),
  );

const layoutRules = ['color-contrast', 'target-size'];
// A single example is not a whole page, so page-level rules do not apply.
const pageRules = [
  'region',
  'landmark-one-main',
  'page-has-heading-one',
  'document-title',
  'html-has-lang',
];

// jsdom has no modal dialogs; open and close are enough for structural checks.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

const violationsIn = async (label: string) => {
  const results = await axe.run(
    { exclude: [['.playground-inspector']] },
    {
      runOnly: {
        type: 'tag',
        values: [
          'wcag2a',
          'wcag2aa',
          'wcag21a',
          'wcag21aa',
          'wcag22aa',
          'best-practice',
        ],
      },
      rules: Object.fromEntries(
        [...layoutRules, ...pageRules].map((rule) => [
          rule,
          { enabled: false },
        ]),
      ),
    },
  );
  return results.violations.map(
    (violation) =>
      `${label}: ${violation.id} (${violation.nodes
        .map((node) => node.target.join(' '))
        .join(', ')})`,
  );
};

describe('accessibility of every example', () => {
  it.each(examples)(
    '$slug has no structural violations in any playground option',
    async ({ slug, example }) => {
      const container = document.createElement('div');
      document.body.replaceChildren(container);
      const root = createRoot(container);
      await act(async () => {
        root.render(createElement(example.Example!, { theme: 'theme-1' }));
      });

      const problems = await violationsIn(`${slug} default`);
      const segments = () => [...container.querySelectorAll('.segment')];
      for (let index = 0; index < segments().length; index += 1) {
        const segment = segments()[index] as HTMLButtonElement;
        const legend = segment.closest('fieldset')?.querySelector('legend');
        await act(async () => segment.click());
        problems.push(
          ...(await violationsIn(
            `${slug} ${legend?.textContent}=${segment.textContent}`,
          )),
        );
      }
      // On/off switches: check each one in its flipped state, then restore it.
      const toggles = () => [...container.querySelectorAll('.toggle')];
      for (let index = 0; index < toggles().length; index += 1) {
        const toggle = toggles()[index] as HTMLButtonElement;
        const label = toggle.closest('label')?.textContent;
        const checked = toggle.getAttribute('aria-checked') === 'true';
        await act(async () => toggle.click());
        problems.push(
          ...(await violationsIn(`${slug} ${label}=${checked ? 'No' : 'Yes'}`)),
        );
        await act(async () => (toggles()[index] as HTMLButtonElement).click());
      }
      await act(async () => root.unmount());
      expect([...new Set(problems)]).toEqual([]);
    },
    30000,
  );
});
