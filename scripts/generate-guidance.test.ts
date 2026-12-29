import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from 'vitest';
import {
  type ComponentContract,
  validateComponentContract,
} from '../src/components/contracts.types.ts';
import { requirementsById } from '../src/docs/requirements.ts';
import {
  generateGuidance,
  listContractFiles,
  renderGuidance,
} from './generate-guidance.mjs';

const projectRoot = resolve(import.meta.dirname, '..');

async function validateContractFile(path: string) {
  let data: unknown;
  try {
    data = JSON.parse(await readFile(path, 'utf8')) as unknown;
  } catch (error) {
    throw new Error(`Invalid JSON in ${path}: ${String(error)}`, {
      cause: error,
    });
  }

  try {
    validateComponentContract(data);
  } catch (error) {
    throw new Error(`Invalid contract ${path}: ${String(error)}`, {
      cause: error,
    });
  }
}

test('all authored component contracts validate before guidance generation', async () => {
  const contractPaths = await listContractFiles(projectRoot);
  expect(contractPaths.length).toBeGreaterThan(0);

  for (const path of contractPaths) {
    await validateContractFile(path);
  }
});

test('every contract has a row in the component selection table', async () => {
  const selection = await readFile(
    resolve(projectRoot, 'requirements/selection.md'),
    'utf8',
  );
  const byIntent = selection.split('## By Intent')[1].split('\n## ')[0];
  const listed = new Set(
    byIntent.split('\n').map((row) => row.split('|')[2]?.trim()),
  );
  const names = await Promise.all(
    (await listContractFiles(projectRoot)).map(
      async (path: string) =>
        (JSON.parse(await readFile(path, 'utf8')) as ComponentContract).name,
    ),
  );

  expect(
    names.filter((name) => !listed.has(name)),
    'Add a By Intent row to requirements/selection.md, then run npm run generate',
  ).toEqual([]);
});

test('contract validation reports malformed JSON with its source path', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fit-check-invalid-contract-'));
  const contractPath = join(root, 'Broken.contract.json');
  try {
    await writeFile(contractPath, '{ malformed json');
    await expect(validateContractFile(contractPath)).rejects.toThrow(
      `Invalid JSON in ${contractPath}`,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('contract validation rejects cross-field inconsistencies with source path', async () => {
  const root = await mkdtemp(
    join(tmpdir(), 'fit-check-inconsistent-contract-'),
  );
  const contractPath = join(root, 'Button.contract.json');
  try {
    const button = JSON.parse(
      await readFile(
        resolve(projectRoot, 'src/components/button/Button.contract.json'),
        'utf8',
      ),
    ) as { variants: { prop: string }[] };
    button.variants[0].prop = 'undeclared';
    await writeFile(contractPath, JSON.stringify(button));
    await expect(validateContractFile(contractPath)).rejects.toThrow(
      `Invalid contract ${contractPath}: TypeError: Variant references undeclared prop "undeclared".`,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

async function loadContracts(): Promise<
  { source: string; contract: ComponentContract }[]
> {
  return Promise.all(
    (await listContractFiles(projectRoot)).map(async (path: string) => ({
      source: relative(projectRoot, path).split(sep).join('/'),
      contract: validateComponentContract(
        JSON.parse(await readFile(path, 'utf8')),
      ),
    })),
  );
}

// Test names come from the runner's own listing, as
// "<file> › <describe> › <test name>".
async function listTestNames(files: string[]) {
  const directory = await mkdtemp(join(tmpdir(), 'fit-check-test-list-'));
  const output = join(directory, 'tests.json');
  try {
    await promisify(execFile)(
      resolve(projectRoot, 'node_modules/.bin/vitest'),
      ['list', `--json=${output}`, ...files],
      { cwd: projectRoot },
    );
    const tests = JSON.parse(await readFile(output, 'utf8')) as {
      name: string;
      file: string;
    }[];
    return new Set(
      tests.map(({ file, name }) =>
        [
          relative(projectRoot, file).split(sep).join('/'),
          ...name.split(' > '),
        ].join(' › '),
      ),
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('contract claims meet only existing requirement IDs', async () => {
  for (const { source, contract } of await loadContracts()) {
    for (const claim of contract.a11y) {
      for (const id of claim.meets) {
        expect(
          requirementsById.has(id),
          `${source} claim "${claim.id}" meets unknown requirement ${id}`,
        ).toBe(true);
      }
    }
  }
});

test('contracts address every cited accessibility rule in a claim', async () => {
  for (const { source, contract } of await loadContracts()) {
    const met = new Set(contract.a11y.flatMap((claim) => claim.meets));
    const unaddressed = (contract.requirements ?? []).filter(
      (id) => id.startsWith('A11Y-') && !met.has(id),
    );
    expect(unaddressed, `${source} cites rules no claim meets`).toEqual([]);
  }
});

test('contract claims declare how they are verified', async () => {
  for (const { source, contract } of await loadContracts()) {
    for (const claim of contract.a11y) {
      expect(
        ['test', 'manual', 'unverified'],
        `${source} claim "${claim.id}" needs verifiedBy`,
      ).toContain(claim.verifiedBy?.type);
    }
  }
});

// Claims show on the docs page, where another component's name, such as a part
// this one is built with, reads as a copy and paste mistake.
test('contract claims describe the component without naming others', async () => {
  // Advice on which component to use, not a part of this one.
  const advice: Record<string, readonly string[]> = { Icon: ['Button Icon'] };
  const contracts = await loadContracts();
  const names = contracts.map(({ contract }) => contract.name);
  const problems = contracts.flatMap(({ source, contract }) =>
    contract.a11y.flatMap(({ id, claim }) => {
      const text = (advice[contract.name] ?? []).reduce(
        (rest, name) => rest.replaceAll(name, ''),
        claim,
      );
      return names
        .filter((name) => !contract.name.includes(name))
        .filter((name) => new RegExp(`\\b${name}\\b`).test(text))
        .map((name) => `${source} claim "${id}" names ${name}`);
    }),
  );
  expect(problems).toEqual([]);
});

test('contracts that need an accessible name require their label or legend', async () => {
  // These take their name from other content: text, a person's name, or a heading.
  const namedByContent = ['Avatar', 'Button', 'Dialog', 'Drawer', 'Link'];

  for (const { source, contract } of await loadContracts()) {
    if (!contract.requirements?.includes('A11Y-02')) continue;
    if (namedByContent.includes(contract.name)) continue;

    const names = [
      ...contract.props.map(({ name, required, default: fallback }) => ({
        name,
        guaranteed: required === true || Boolean(fallback),
      })),
      ...contract.slots.map(({ name, required }) => ({
        name,
        guaranteed: required === true,
      })),
    ].filter(({ name }) => name === 'label' || name === 'legend');

    expect(names, `${source} has no label or legend`).not.toEqual([]);
    for (const { name, guaranteed } of names) {
      expect(guaranteed, `${source} must require its ${name}`).toBe(true);
    }
  }
});

test('requirements name a test unless they are checked only manually', () => {
  for (const { id, checkedBy, tests } of requirementsById.values()) {
    if (tests.length) continue;
    expect(
      checkedBy,
      `${id} names an automated check but has no Tests line`,
    ).toMatch(/^(Manual|not yet audited)\b/i);
  }
});

test('contract and requirement test refs name real tests', async () => {
  const refs = [
    ...(await loadContracts()).flatMap(({ source, contract }) =>
      contract.a11y.flatMap((claim) =>
        claim.verifiedBy.type === 'test'
          ? [
              {
                owner: `${source} claim "${claim.id}"`,
                ref: claim.verifiedBy.ref,
              },
            ]
          : [],
      ),
    ),
    ...[...requirementsById.values()].flatMap(({ id, tests }) =>
      tests.map((ref) => ({ owner: `requirement ${id}`, ref })),
    ),
  ];
  const files = [...new Set(refs.map(({ ref }) => ref.split(' › ')[0]))];
  const existingFiles = files.filter((file) =>
    existsSync(resolve(projectRoot, file)),
  );
  const tests = existingFiles.length
    ? await listTestNames(existingFiles)
    : new Set<string>();

  for (const { owner, ref } of refs) {
    expect(tests.has(ref), `${owner} refers to a missing test: ${ref}`).toBe(
      true,
    );
  }
}, 30_000);

test('committed generated guidance matches current contracts and requirements', async () => {
  const outputs = await renderGuidance(projectRoot);
  for (const output of outputs) {
    await expect(readFile(output.path, 'utf8')).resolves.toBe(output.content);
  }
});

test('guidance includes contract and authored requirement data reproducibly', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fit-check-guidance-'));
  try {
    const componentDir = join(root, 'src/components/card');
    const requirementsDir = join(root, 'requirements/accessibility');
    await mkdir(componentDir, { recursive: true });
    await mkdir(requirementsDir, { recursive: true });
    await writeFile(join(root, 'AGENTS.md'), '# Root policy\n');
    await writeFile(
      join(requirementsDir, 'labels.md'),
      '# Authored label requirement\n\nVisible controls must have labels.\n',
    );
    await writeFile(
      join(componentDir, 'Card.contract.json'),
      JSON.stringify({
        schemaVersion: 2,
        name: 'Card',
        purpose: 'Groups related information.',
        useInstead: [],
        variants: [],
        slots: [
          {
            name: 'title',
            description: 'Visible card title.',
            required: true,
            contentType: 'text',
          },
        ],
        propsCoverage: 'selected',
        props: [
          {
            name: 'layout',
            description: 'Selects layout.',
            required: false,
            type: { enum: ['vertical', 'horizontal'] },
            default: 'vertical',
          },
          {
            name: 'columns',
            description: 'Sets the column count.',
            required: false,
            type: { number: { integer: true, minimum: 1, maximum: 4 } },
          },
        ],
        states: [],
        behaviour: ['Renders related content together.'],
        layout: [],
        a11y: [
          {
            id: 'heading-order',
            label: 'Heading Order',
            claim: 'Keeps headings in semantic order.',
            meets: ['A11Y-15'],
            verifiedBy: { type: 'manual' },
          },
        ],
        tokens: [],
        composition: [],
        rules: ['Use a link if the whole card navigates.'],
      }),
    );

    const outputs = await generateGuidance(root);
    const first = await Promise.all(
      outputs.map((path) => readFile(join(root, path), 'utf8')),
    );

    expect(first[0]).toContain('Generated by `npm run generate`');
    expect(first[0]).toContain('Groups related information.');
    expect(first[0]).toContain(
      '`layout` (enum: vertical | horizontal; optional; default: "vertical")',
    );
    expect(first[0]).toContain(
      '`columns` (number (integer; range 1–4); optional) — Sets the column count.',
    );
    expect(first[0]).toContain('`title` (required; text; multiple)');
    expect(first[0]).toContain(
      '- Heading Order: Keeps headings in semantic order. Meets `A11Y-15`; verified by manual check.',
    );
    expect(first[1]).toContain('Visible controls must have labels.');
    expect(first[1]).toContain('src/components/card/Card.contract.json');

    await generateGuidance(root);
    const second = await Promise.all(
      outputs.map((path) => readFile(join(root, path), 'utf8')),
    );
    expect(second).toEqual(first);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
