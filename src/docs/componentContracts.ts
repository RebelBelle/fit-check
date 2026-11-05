import {
  validateComponentContract,
  type ComponentContract,
} from '../components/contracts.types';

type ContractModule = { path: string; contract: ComponentContract };

function getDirectory(path: string) {
  return path.slice(0, path.lastIndexOf('/'));
}

function getFileStem(path: string, suffix: string) {
  return path.slice(path.lastIndexOf('/') + 1).replace(suffix, '');
}

function getExampleSlug(path: string) {
  return getFileStem(path, '.examples.tsx').toLowerCase();
}

export function createComponentContractMap(
  contractModules: Record<string, unknown>,
  examplePaths: readonly string[],
): Readonly<Record<string, ComponentContract>> {
  const contractsByDirectory = new Map<string, ContractModule[]>();

  for (const [path, contractData] of Object.entries(contractModules)) {
    const directory = getDirectory(path);
    const contracts = contractsByDirectory.get(directory) ?? [];
    contracts.push({ path, contract: validateComponentContract(contractData) });
    contractsByDirectory.set(directory, contracts);
  }

  const contractsByExampleSlug: Record<string, ComponentContract> = {};
  const matchedContractPaths = new Set<string>();

  for (const examplePath of examplePaths) {
    const directoryContracts = contractsByDirectory.get(
      getDirectory(examplePath),
    );
    if (!directoryContracts) continue;

    const exampleStem = getFileStem(examplePath, '.examples.tsx').toLowerCase();
    const matchingContract =
      directoryContracts.find(
        ({ path }) =>
          getFileStem(path, '.contract.json').toLowerCase() === exampleStem,
      ) ??
      (directoryContracts.length === 1 ? directoryContracts[0] : undefined);

    if (!matchingContract) continue;

    const slug = getExampleSlug(examplePath);
    if (contractsByExampleSlug[slug]) {
      throw new Error(`More than one component example uses slug "${slug}".`);
    }

    contractsByExampleSlug[slug] = matchingContract.contract;
    matchedContractPaths.add(matchingContract.path);
  }

  const unmatchedContracts = Object.keys(contractModules).filter(
    (path) => !matchedContractPaths.has(path),
  );

  if (unmatchedContracts.length > 0) {
    throw new Error(
      `Component contracts do not match an example: ${unmatchedContracts.join(', ')}`,
    );
  }

  return contractsByExampleSlug;
}

const contractModules = import.meta.glob<unknown>(
  '../components/**/*.contract.json',
  { eager: true, import: 'default' },
);
const examplePaths = Object.keys(
  import.meta.glob('../components/**/*.examples.tsx'),
);

export const componentContractsByExampleSlug = createComponentContractMap(
  contractModules,
  examplePaths,
);
