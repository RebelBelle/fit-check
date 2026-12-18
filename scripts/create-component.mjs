// Saves a New Component draft's contract and scaffolds it. Used by the dev
// server's create endpoint in vite.config.ts; never runs in a build.
import { mkdir, writeFile } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import prettier from 'prettier';
import { listContractFiles } from './generate-guidance.mjs';
import { pascal } from './generate-instances.mjs';

// Same folder naming as the scaffold: Status Badge → status-badge.
const kebab = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

/**
 * Writes src/components/<folder>/<Name>.contract.json and runs the scaffold.
 * Refuses a contract that is invalid or whose name a component already uses.
 * Returns an HTTP status and body for the endpoint.
 */
export async function createComponent({ contract, root, validate, scaffold }) {
  try {
    validate(contract);
  } catch (error) {
    return { status: 400, body: { error: error.message.replace(/\.$/, '') } };
  }
  const name = pascal(contract.name);
  const file = `${name}.contract.json`;
  const taken = (await listContractFiles(root)).some(
    (path) => basename(path).toLowerCase() === file.toLowerCase(),
  );
  const path = resolve(root, 'src/components', kebab(contract.name), file);
  if (taken) {
    return {
      status: 409,
      body: { error: `A component named ${contract.name} already exists` },
    };
  }
  await mkdir(resolve(path, '..'), { recursive: true });
  await writeFile(
    path,
    await prettier.format(JSON.stringify(contract), { filepath: path }),
  );
  await scaffold(path);
  // The docs app's slug is the example's filename stem, lowercased.
  return {
    status: 201,
    body: { path: relative(root, path), slug: name.toLowerCase() },
  };
}
