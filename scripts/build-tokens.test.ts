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
