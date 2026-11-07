import type { ComponentContract } from '../components/contracts.types';
import type { ProductTheme } from '../theming/types';

/**
 * How an example demonstrates its contract's states. Every contract with
 * declared states must provide this; `contractOptions.test.ts` enforces it.
 */
export type StateCoverage = {
  /** Inspector controls; `states` defaults to `options` when they match. */
  controls: readonly {
    legend: string;
    options: readonly string[];
    states?: readonly string[];
  }[];
  /** States shown in, or reached by interacting with, the preview itself rather than a control. */
  interactionDrivenStates?: readonly string[];
  /** Parent or trigger states shown alongside the component's own states. */
  composition?: {
    contract: ComponentContract;
    states: readonly string[];
  };
};

export type ExampleModule = {
  title: string;
  category?: 'component' | 'primitive';
  group?: string;
  description: string;
  accessibility?: string;
  stateCoverage?: StateCoverage;
  Example?: (props: { theme: ProductTheme }) => React.JSX.Element;
};
