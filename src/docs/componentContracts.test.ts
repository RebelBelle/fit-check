import { describe, expect, it } from 'vitest';
import { componentContractsByExampleSlug } from './componentContracts';

describe('component contract discovery', () => {
  it('automatically maps each contract to its example page', () => {
    const contractPaths = Object.keys(
      import.meta.glob('../components/**/*.contract.json'),
    );

    expect(Object.keys(componentContractsByExampleSlug)).toHaveLength(
      contractPaths.length,
    );
    expect(componentContractsByExampleSlug.flex.name).toBe('Flex');
    expect(componentContractsByExampleSlug.grid.name).toBe('Grid');
    expect(componentContractsByExampleSlug.radio.name).toBe('Radio Group');
  });
});
