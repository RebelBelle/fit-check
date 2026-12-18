import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { renderComponent, scaffold } from './scaffold-component.mjs';

const contract = {
  schemaVersion: 2,
  name: 'Status Badge',
  purpose: 'Shows a short status.',
  variants: [
    { prop: 'tone', values: ['neutral', 'danger'], default: 'neutral' },
  ],
  slots: [{ name: 'children', required: true, contentType: 'text' }],
  props: [
    {
      name: 'tone',
      description: 'Selects the tone.',
      required: false,
      type: { enum: ['neutral', 'danger'] },
      default: 'neutral',
    },
    { name: 'label', description: 'Names it.', required: true, type: 'string' },
  ],
};

test('scaffolds a component, styles, example, and index from a contract', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'fit-check-scaffold-'));
  try {
    const contractPath = join(folder, 'StatusBadge.contract.json');
    await writeFile(contractPath, JSON.stringify(contract));
    const { created, skipped } = await scaffold(contractPath);
    expect(created.map((path) => path.slice(folder.length + 1))).toEqual([
      'StatusBadge.tsx',
      'StatusBadge.scss',
      'StatusBadge.examples.tsx',
      'index.ts',
    ]);
    expect(skipped).toEqual([]);

    const component = await readFile(join(folder, 'StatusBadge.tsx'), 'utf8');
    expect(component).toContain("tone?: 'neutral' | 'danger';");
    expect(component).toContain('label: string;');
    expect(component).toContain('children: ReactNode;');
    expect(component).toContain("{ tone = 'neutral', children }");
    expect(component).toContain('data-tone={tone}');

    const example = await readFile(
      join(folder, 'StatusBadge.examples.tsx'),
      'utf8',
    );
    expect(example).toContain(
      "import statusBadgeContractData from './StatusBadge.contract.json';",
    );
    expect(example).toContain("{'Status Badge'}");
    await expect(readFile(join(folder, 'index.ts'), 'utf8')).resolves.toBe(
      "export * from './StatusBadge';\n",
    );
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('never overwrites an existing file', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'fit-check-scaffold-'));
  try {
    const contractPath = join(folder, 'StatusBadge.contract.json');
    await writeFile(contractPath, JSON.stringify(contract));
    await writeFile(join(folder, 'StatusBadge.tsx'), '// authored\n');
    const { created, skipped } = await scaffold(contractPath);
    expect(skipped).toEqual([join(folder, 'StatusBadge.tsx')]);
    expect(created).toHaveLength(3);
    await expect(
      readFile(join(folder, 'StatusBadge.tsx'), 'utf8'),
    ).resolves.toBe('// authored\n');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('scaffolds a component with no defaults or slots', () => {
  const stub = renderComponent({
    ...contract,
    props: [],
    slots: [],
    variants: [],
  });
  expect(stub).toContain(
    'export function StatusBadge(_props: StatusBadgeProps)',
  );
  expect(stub).not.toContain('ReactNode');
});
