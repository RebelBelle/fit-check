// Fills a contract's folder with a component stub, styles, an example, and
// index.ts, then runs registration, token build, and guidance generation.
// Usage: npm run scaffold -- src/components/<folder>/<Name>.contract.json
// Existing files are never overwritten. CI fails until the stub's states and
// playground controls are finished, so a half-built component cannot merge.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import prettier from 'prettier';
import { camel, pascal, typeFor } from './generate-instances.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const kebab = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

// The stub's props type: contract props, then slots as ReactNode.
function propsType(contract) {
  const doc = (text) => (text ? `  /** ${text} */\n` : '');
  const props = contract.props.map(
    (prop) =>
      `${doc(prop.description)}  ${prop.name}${prop.required ? '' : '?'}: ${typeFor(prop.type, 'ReactNode')};`,
  );
  const slots = contract.slots.map(
    (slot) =>
      `${doc(slot.description)}  ${slot.name}${slot.required ? '' : '?'}: ReactNode;`,
  );
  return [...props, ...slots].join('\n');
}

export function renderComponent(contract) {
  const name = pascal(contract.name);
  const prefix = kebab(contract.name);
  // Defaults are destructured so the conformance test can match them.
  const defaulted = contract.props.filter((prop) => prop.default !== undefined);
  const slots = contract.slots.map((slot) => slot.name);
  const params = [
    ...defaulted.map(
      (prop) => `${prop.name} = ${JSON.stringify(prop.default)}`,
    ),
    ...slots,
  ];
  const variants = new Set(contract.variants.map(({ prop }) => prop));
  const dataAttributes = defaulted
    .filter((prop) => variants.has(prop.name))
    .map((prop) => `data-${kebab(prop.name)}={${prop.name}}`);
  const type = propsType(contract);
  // With nothing to destructure, the props stay unused until they are wired.
  const signature = params.length
    ? `{ ${params.join(', ')} }: ${name}Props`
    : `_props: ${name}Props`;
  return `${/\bReactNode\b/.test(type) ? "import type { ReactNode } from 'react';\n" : ''}import './${name}.scss';

export type ${name}Props = {
${type}
};

// Scaffolded from ${name}.contract.json: replace the placeholder markup with
// the native element the component needs, then wire the remaining props.
${params.length ? '' : '// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Remove once the props are wired.\n'}export function ${name}(${signature}) {
  return (
    <div className="${prefix}"${dataAttributes.length ? ` ${dataAttributes.join(' ')}` : ''}>
      ${slots.map((slot) => `{${slot}}`).join('\n      ')}
    </div>
  );
}
`;
}

export function renderStyles(contract) {
  return `// Scaffolded: style with --product-* tokens only, honor reduced motion, and
// use :focus-visible for focus.
.${kebab(contract.name)} {
  display: block;
}
`;
}

export function renderExample(contract, contractFile) {
  const name = pascal(contract.name);
  const key = camel(contract.name);
  // Required text slots get the contract name as placeholder content. The
  // playground fills children itself, so that slot goes in its children.
  const textSlots = contract.slots.filter(
    (slot) => slot.required && (slot.contentType ?? 'text') === 'text',
  );
  const placeholder = JSON.stringify(contract.name);
  const values = textSlots
    .filter((slot) => slot.name !== 'children')
    .map((slot) => `${slot.name}: ${placeholder}`);
  const children = textSlots.some((slot) => slot.name === 'children');
  return `/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import ${key}ContractData from './${contractFile}';
import { ${name} } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const ${key}Contract = validateComponentContract(${key}ContractData);

// Scaffolded: add previews for custom states and controls or exclusions for
// props the playground cannot generate; the tests list what is missing.
const playground: ContractPlaygroundOptions = {${values.length ? `\n  values: { ${values.join(', ')} },` : ''}
};

function ${name}Example({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={${key}Contract}
      theme={theme}
      {...playground}
      render={(props) => <${name} {...(props as ${name}Props)} />}${
        children
          ? `>
      {${placeholder}}
    </ContractPlayground>`
          : `
    />`
      }
  );
}

const ${key}Example: ExampleModule = {
  title: ${key}Contract.name,
  description: ${key}Contract.purpose,
  stateCoverage: contractStateCoverage(${key}Contract, playground),
  Example: ${name}Example,
};

export default ${key}Example;
`.replace(
    `import { ${name} } from './index';`,
    `import { ${name}, type ${name}Props } from './index';`,
  );
}

// Files to create for a contract, keyed by path, formatted like the project.
export async function renderScaffold(contractPath) {
  const contract = JSON.parse(await readFile(contractPath, 'utf8'));
  if (typeof contract.name !== 'string') {
    throw new TypeError(`${contractPath}: contract needs a name.`);
  }
  const folder = dirname(contractPath);
  const name = pascal(contract.name);
  const files = {
    [`${name}.tsx`]: renderComponent(contract),
    [`${name}.scss`]: renderStyles(contract),
    [`${name}.examples.tsx`]: renderExample(contract, basename(contractPath)),
    'index.ts': `export * from './${name}';\n`,
  };
  return Promise.all(
    Object.entries(files).map(async ([file, content]) => {
      const path = resolve(folder, file);
      return {
        path,
        content: await prettier.format(content, {
          ...(await prettier.resolveConfig(
            resolve(projectRoot, 'src/main.tsx'),
          )),
          filepath: path,
        }),
      };
    }),
  );
}

export async function scaffold(contractPath) {
  const created = [];
  const skipped = [];
  for (const file of await renderScaffold(contractPath)) {
    if (existsSync(file.path)) {
      skipped.push(file.path);
      continue;
    }
    await writeFile(file.path, file.content);
    created.push(file.path);
  }
  return { created, skipped };
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [contractPath] = process.argv.slice(2);
  if (!contractPath?.endsWith('.contract.json') || !existsSync(contractPath)) {
    console.error(
      'Usage: npm run scaffold -- src/components/<folder>/<Name>.contract.json',
    );
    process.exit(1);
  }
  const { created, skipped } = await scaffold(resolve(contractPath));
  const list = (paths) =>
    paths.map((path) => `  ${relative(projectRoot, path)}`).join('\n');
  if (created.length) console.log(`Created:\n${list(created)}`);
  if (skipped.length) console.log(`Kept existing:\n${list(skipped)}`);
  for (const script of ['generate', 'tokens:build']) {
    execFileSync('npm', ['run', '-s', script], {
      cwd: projectRoot,
      stdio: 'inherit',
    });
  }
  // Test files glob examples at transform time, so cached transforms would
  // miss the new example until the cache is cleared.
  execFileSync('npx', ['vitest', '--clearCache'], {
    cwd: projectRoot,
    stdio: 'ignore',
  });
  console.log(
    'Next: add a By Intent row to requirements/selection.md, run npm run generate, then npm run check; failing tests list what is left to finish.',
  );
}
