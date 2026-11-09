import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
