import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { validateComponentContract } from '../src/components/contracts.types.ts';
import { createComponent } from './create-component.mjs';

const contract = {
  schemaVersion: 2,
  name: 'Status Badge',
  purpose: 'Shows a short status.',
  useInstead: [],
  variants: [],
  slots: [],
  propsCoverage: 'complete',
  props: [],
  states: [],
  behaviour: [],
  layout: [],
  a11y: [],
  tokens: [],
  composition: [],
  rules: [],
};

let root = '';
afterEach(() => rm(root, { recursive: true, force: true }));

const create = async (data: unknown) => {
  root = await mkdtemp(join(tmpdir(), 'fit-check-create-'));
  await mkdir(join(root, 'src/components/badge'), { recursive: true });
  await writeFile(
    join(root, 'src/components/badge/Badge.contract.json'),
    JSON.stringify({ ...contract, name: 'Badge' }),
  );
  const scaffold = vi.fn();
  const result = await createComponent({
    contract: data,
    root,
    validate: validateComponentContract,
    scaffold,
  });
  return { result, scaffold };
};

test('writes the contract to its own folder, then scaffolds it', async () => {
  const { result, scaffold } = await create(contract);
  const path = join(
    root,
    'src/components/status-badge/StatusBadge.contract.json',
  );
  expect(result).toEqual({
    status: 201,
    body: {
      path: 'src/components/status-badge/StatusBadge.contract.json',
      slug: 'statusbadge',
    },
  });
  expect(JSON.parse(await readFile(path, 'utf8'))).toEqual(contract);
  expect(scaffold).toHaveBeenCalledWith(path);
});

test('refuses a name a component already uses', async () => {
  const { result, scaffold } = await create({ ...contract, name: 'Badge' });
  expect(result).toEqual({
    status: 409,
    body: { error: 'A component named Badge already exists' },
  });
  expect(scaffold).not.toHaveBeenCalled();
});

test('refuses an invalid contract', async () => {
  const { result, scaffold } = await create({ ...contract, purpose: 1 });
  expect(result.status).toBe(400);
  expect(scaffold).not.toHaveBeenCalled();
});
