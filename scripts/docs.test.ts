import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { expect, test } from 'vitest';

// PLAN.md is left out: it names files that are still to be written.
const docs = [
  'AGENTS.md',
  'README.md',
  'CONTRIBUTING.md',
  'PRODUCT.md',
  'DESIGN.md',
];
const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

test('every file and npm script named in the main docs exists', () => {
  const tracked = execFileSync('git', ['ls-files'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\n')
    .map((path) => basename(path));
  const scripts = (
    JSON.parse(read('package.json')) as { scripts: Record<string, string> }
  ).scripts;

  const missing = docs.flatMap((doc) => {
    const text = read(doc);
    // Backticked values and link targets. Globs, placeholders, and URLs are
    // skipped, and so are bare lowercase names, which read like token names.
    const paths = [...text.matchAll(/`([^`\s]+)`|\]\(([^)\s]+)\)/g)]
      .map(([, code, link]) => code ?? link)
      .filter((path) => !/[*<:#]/.test(path))
      .filter((path) => path.includes('/') || /^[A-Z].*\.\w+$/.test(path))
      .filter((path) => !path.startsWith('/'));
    return [
      ...paths.filter((path) =>
        path.includes('/')
          ? !existsSync(resolve(root, path))
          : !tracked.includes(path),
      ),
      ...[...text.matchAll(/npm run ([\w:-]+)/g)]
        .filter(([, name]) => !(name in scripts))
        .map(([command]) => command),
    ].map((name) => `${doc}: ${name}`);
  });

  expect(missing).toEqual([]);
});

test('AGENTS.md describes every src folder', () => {
  const agents = read('AGENTS.md');
  const missing = readdirSync(resolve(root, 'src'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `src/${entry.name}/`)
    .filter((folder) => !agents.includes(`\`${folder}`));

  expect(missing).toEqual([]);
});
