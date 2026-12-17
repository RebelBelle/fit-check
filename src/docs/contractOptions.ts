import type { ComponentContract } from '../components/contracts.types';

export function getContractVariantOptions<T extends string>(
  contract: ComponentContract,
  prop: string,
): readonly T[] {
  const variant = contract.variants.find((item) => item.prop === prop);
  if (!variant) {
    throw new TypeError(
      `Contract "${contract.name}" does not declare variant "${prop}".`,
    );
  }
  return variant.values as readonly T[];
}

export function getContractStateOptions(
  contract: ComponentContract,
  configuredStates: readonly string[],
): readonly string[] {
  const undeclared = configuredStates.filter(
    (state) => !contract.states.includes(state),
  );
  if (undeclared.length) {
    throw new TypeError(
      `Example for "${contract.name}" configures undeclared state(s): ${undeclared.join(', ')}.`,
    );
  }
  return contract.states.filter((state) => configuredStates.includes(state));
}

/** An option's visible label: camelCase values split into words, so focusVisible reads as Focus Visible once CSS capitalizes it. */
export function segmentLabel(option: string) {
  return option.replace(/([a-z])([A-Z])/g, '$1 $2');
}
