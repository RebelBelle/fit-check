import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import stylelint from 'stylelint';
import { expect, test } from 'vitest';

const projectRoot = resolve(import.meta.dirname, '..');
const read = (file: string) => readFileSync(resolve(projectRoot, file), 'utf8');
const componentFiles = (pattern: string) =>
  globSync(pattern, { cwd: projectRoot }).filter(
    (file) => !/\.(examples|test)\./.test(file),
  );

// Components read --product-* tokens only, plus local variables they declare
// themselves (root AGENTS.md, Tokens). Docs --app-* tokens never leak in.
test('component styles read only product tokens or their own variables', () => {
  const styles = componentFiles('src/components/**/*.scss');
  // Local variables are declared in a stylesheet or set as inline styles.
  const declared = new Set([
    ...styles.flatMap((file) =>
      [...read(file).matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name),
    ),
    ...componentFiles('src/components/**/*.tsx').flatMap((file) =>
      [...read(file).matchAll(/['`](--[\w-]+?)(?:-\$\{[^}]+\})?['`]/g)].map(
        ([, name]) => name,
      ),
    ),
  ]);
  const problems = styles.flatMap((file) =>
    [...read(file).matchAll(/var\((--[\w-]+)/g)]
      .map(([, name]) => name)
      .filter((name) => !name.startsWith('--product-') && !declared.has(name))
      .map((name) => `${file} reads ${name}`),
  );
  expect(problems).toEqual([]);
});

// Icons go through the Icon component so size tokens and decorative
// semantics apply (A11Y-14); a Lucide icon is passed as data, never rendered.
test('components render Lucide icons only through Icon', () => {
  const problems = componentFiles('src/components/**/*.tsx').flatMap((file) => {
    const source = read(file);
    const imported = /import \{([^}]+)\} from 'lucide-react'/.exec(source);
    if (!imported) return [];
    return imported[1]
      .split(',')
      .map((name) => name.trim())
      .filter((name) => new RegExp(`<${name}[\\s/>]`).test(source))
      .map((name) => `${file} renders <${name}> directly`);
  });
  expect(problems).toEqual([]);
});

// Each hardcoded value must be flagged in a component stylesheet, and its
// token counterpart must pass, so the lint rule cannot silently loosen.
test('stylelint flags hardcoded values in component styles', async () => {
  const cases: [hardcoded: string, tokenized: string][] = [
    ['color: #fff', 'color: var(--product-text-default)'],
    ['background: red', 'background: var(--product-surface-default)'],
    ['border-color: #000', 'border-color: var(--product-border-default)'],
    ['padding: 4px 8px', 'padding: var(--product-space-sm)'],
    ['color: rgb(10 20 30)', 'color: var(--product-text-default)'],
    ['background-color: oklch(0.5 0.1 200)', 'background-color: transparent'],
    ['fill: red', 'fill: currentColor'],
    ['margin: 8px', 'margin: auto'],
    ['padding-inline: 4px', 'padding-inline: var(--product-space-sm)'],
    ['gap: 8px', 'gap: var(--product-space-sm)'],
    ['inset: 2px', 'inset: 50%'],
    ['width: 24px', 'width: 100%'],
    ['min-height: 40px', 'min-height: var(--product-size-control-md)'],
    ['line-height: 20px', 'line-height: 1.4'],
    ['letter-spacing: 1px', 'letter-spacing: var(--product-letter-spacing)'],
    ['font-family: Arial', 'font-family: inherit'],
    ['font: 600 1rem Arial', 'font: inherit'],
    ['z-index: 1000', 'z-index: var(--product-z-index-dropdown)'],
    [
      'max-height: calc(100vh - 1rem)',
      'max-height: calc(100vh - var(--product-control-gap) * 2)',
    ],
    ['font-size: 14px', 'font-size: var(--product-font-size-sm)'],
    ['font-weight: 600', 'font-weight: var(--product-font-weight-medium)'],
    ['border-radius: 4px', 'border-radius: var(--product-radius-md)'],
    ['border-top-width: 1px', 'border-top-width: var(--product-border-width)'],
    ['box-shadow: 0 1px 2px black', 'box-shadow: var(--product-shadow-sm)'],
    ['outline-offset: 2px', 'outline-offset: var(--product-focus-offset)'],
    ['border: 1px solid red', 'border: var(--product-border-width) solid'],
    ['outline: 2px solid red', 'outline: var(--product-focus-width) solid'],
    [
      'transform: translateY(2px)',
      'transform: translateY(var(--product-space-xs))',
    ],
    [
      'transition: color 200ms',
      'transition: color var(--product-motion-duration-fast)',
    ],
    [
      'animation-duration: 1s',
      'animation-duration: var(--product-motion-duration-slow)',
    ],
    [
      'transition-timing-function: cubic-bezier(0, 0, 1, 1)',
      'transition-timing-function: var(--product-motion-easing)',
    ],
  ];
  const tokenWarnings = async (declaration: string) => {
    const { results } = await stylelint.lint({
      code: `.probe-root {\n  ${declaration};\n}\n`,
      codeFilename: resolve(projectRoot, 'src/components/probe/Probe.scss'),
      configFile: resolve(projectRoot, 'stylelint.config.js'),
    });
    return results[0].warnings.filter(({ text }) =>
      text.includes('Use a design token'),
    ).length;
  };
  const problems: string[] = [];
  for (const [hardcoded, tokenized] of cases) {
    if (!(await tokenWarnings(hardcoded))) problems.push(`missed ${hardcoded}`);
    if (await tokenWarnings(tokenized)) problems.push(`flagged ${tokenized}`);
  }
  expect(problems).toEqual([]);
});

// A visible required marker is decorative (A11Y-08): generated content gives
// it an empty alternative so screen readers rely on the native required state.
test('required markers are hidden from assistive technology', () => {
  const markers = componentFiles('src/components/**/*.scss').flatMap((file) =>
    [...read(file).matchAll(/\[data-required\][^{]*\{([^}]*)\}/g)].map(
      ([, block]) => ({ file, block }),
    ),
  );
  expect(markers.length).toBeGreaterThan(0);
  for (const { file, block } of markers) {
    expect(block, file).toMatch(/content: '[^']*' \/ '';/);
  }
});
