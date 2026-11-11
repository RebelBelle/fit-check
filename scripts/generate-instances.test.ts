import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';
import { renderInstances } from './generate-instances.mjs';

const projectRoot = resolve(import.meta.dirname, '..');

test('committed instance registration matches current contracts', async () => {
  for (const output of await renderInstances(projectRoot)) {
    await expect(readFile(output.path, 'utf8')).resolves.toBe(output.content);
  }
});

test('a new contract registers without hand edits', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fit-check-instances-'));
  try {
    const folder = join(root, 'src/components/status-badge');
    await mkdir(folder, { recursive: true });
    await writeFile(
      join(folder, 'StatusBadge.contract.json'),
      JSON.stringify({
        schemaVersion: 2,
        name: 'Status Badge',
        purpose: 'Shows a short status.',
        props: [
          {
            name: 'tone',
            description: 'Selects the tone.',
            required: false,
            type: { enum: ['neutral', 'danger'] },
          },
        ],
        slots: [{ name: 'children', required: true, contentType: 'text' }],
      }),
    );

    const [contracts, types, renderers] = (await renderInstances(root)).map(
      (output) => output.content,
    );
    expect(contracts).toContain(
      'statusBadge: validateComponentContract(statusBadgeContractData)',
    );
    expect(types).toContain("component: 'statusBadge';");
    expect(types).toContain("tone?: 'neutral' | 'danger'");
    expect(types).toContain('slots: { children: string }');
    expect(renderers).toContain(
      "import { StatusBadge } from './status-badge';",
    );
    expect(renderers).toContain('statusBadge: (props) =>');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
