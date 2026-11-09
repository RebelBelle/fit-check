import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'vitest';

const projectRoot = resolve(import.meta.dirname, '..');
const read = (file: string) => readFileSync(resolve(projectRoot, file), 'utf8');

test('every --product-* variable used in src is defined by every theme', () => {
  const themes = globSync('tokens/build/*.css', { cwd: projectRoot });
  expect(themes.length).toBeGreaterThan(0);

  const used = new Set(
    globSync('src/**/*.{scss,ts,tsx}', { cwd: projectRoot }).flatMap((file) =>
      [...read(file).matchAll(/var\((--product-[\w-]+)/g)].map(
        ([, name]) => `${name} (${file})`,
      ),
    ),
  );

  for (const theme of themes) {
    const css = read(theme);
    const undefinedVariables = [...used].filter(
      (entry) => !css.includes(`  ${entry.split(' ')[0]}:`),
    );
    expect(undefinedVariables, theme).toEqual([]);
  }
});

// A contract's tokens list names every --product-* token the component's
// styles read, so the list never drifts from the stylesheets.
test('contract token lists match the tokens component styles read', () => {
  const css = read('tokens/build/theme-1.css');
  const tokenVariable = (token: string) => token.replaceAll('.', '-');
  const readTokens = (scss: string) =>
    new Set(
      [...scss.matchAll(/var\(--product-([\w-]+)/g)].map(([, name]) => name),
    );
  const problems: string[] = [];

  for (const folder of globSync('src/components/*', {
    cwd: projectRoot,
  }).filter((path) => !path.includes('.'))) {
    const contracts = globSync(`${folder}/*.contract.json`, {
      cwd: projectRoot,
    });
    if (!contracts.length) continue;
    // Example stylesheets style the docs demo, not the component.
    const ownStyles = globSync(`${folder}/*.scss`, { cwd: projectRoot })
      .filter((path) => !path.endsWith('.examples.scss'))
      .map(read)
      .join('\n');
    // Shared stylesheets a component imports, such as form styles in Input.scss.
    const importedStyles = globSync(`${folder}/*.tsx`, { cwd: projectRoot })
      .flatMap((file) =>
        [...read(file).matchAll(/import '(\.\.\/[^']+\.scss)'/g)].map(
          ([, path]) => resolve(projectRoot, folder, path),
        ),
      )
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    const readHere = readTokens(ownStyles);
    const readAnywhere = readTokens(`${ownStyles}\n${importedStyles}`);
    const listed = new Set<string>();

    for (const file of contracts) {
      for (const token of JSON.parse(read(file)).tokens as string[]) {
        const variable = tokenVariable(token);
        listed.add(variable);
        if (!css.includes(`  --product-${variable}:`)) {
          problems.push(`${file} lists undefined token ${token}`);
        } else if (!readAnywhere.has(variable)) {
          problems.push(`${file} lists ${token}, which its styles never read`);
        }
      }
    }
    for (const variable of readHere) {
      if (!listed.has(variable)) {
        problems.push(
          `${folder} reads --product-${variable}, which no contract lists`,
        );
      }
    }
  }
  expect(problems).toEqual([]);
});

type TokenTree = { [key: string]: TokenTree | string | number | boolean };
const tokenLeaves = (
  tree: TokenTree,
  path: string[] = [],
): [string, unknown][] =>
  Object.entries(tree).flatMap(([key, value]) => {
    if (key.startsWith('$')) return [];
    if (value && typeof value === 'object' && '$value' in value) {
      return [[[...path, key].join('.'), (value as TokenTree).$value]];
    }
    return value && typeof value === 'object'
      ? tokenLeaves(value as TokenTree, [...path, key])
      : [];
  });
const referencesIn = (value: unknown) =>
  [...JSON.stringify(value).matchAll(/\{([\w.-]+)\}/g)].map(([, path]) => path);
const readTokens = (file: string) => tokenLeaves(JSON.parse(read(file)));

// Foundation values, semantic roles, then component decisions: each tier may
// only reference the tier below it (root AGENTS.md, Tokens).
test('token tiers reference only the tier below and themes share one shape', () => {
  const problems: string[] = [];
  const themeFiles = globSync('tokens/themes/*.json', { cwd: projectRoot });
  const themeShapes = themeFiles.map((file) =>
    readTokens(file)
      .map(([path]) => path)
      .sort()
      .join('\n'),
  );
  if (new Set(themeShapes).size > 1) {
    problems.push('theme files do not define the same keys');
  }
  for (const file of [...themeFiles, 'tokens/shared.json']) {
    for (const [path, value] of readTokens(file)) {
      if (referencesIn(value).length) {
        problems.push(
          `${file} › ${path} references another token; foundation holds values only`,
        );
      }
    }
  }
  const semantic = new Set(
    readTokens('tokens/semantic.json').map(([path]) => path),
  );
  const componentFiles = globSync('tokens/components/*.json', {
    cwd: projectRoot,
  });
  const componentPaths = new Set(
    componentFiles.flatMap((file) => readTokens(file).map(([path]) => path)),
  );
  for (const [path, value] of readTokens('tokens/semantic.json')) {
    for (const reference of referencesIn(value)) {
      if (componentPaths.has(reference)) {
        problems.push(
          `semantic › ${path} references component token ${reference}`,
        );
      }
    }
  }
  for (const file of componentFiles) {
    for (const [path, value] of readTokens(file)) {
      for (const reference of referencesIn(value)) {
        if (!semantic.has(reference)) {
          problems.push(
            `${file} › ${path} references ${reference}, which is not a semantic token`,
          );
        }
      }
    }
  }
  expect(problems).toEqual([]);
});
