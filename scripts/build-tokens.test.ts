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
