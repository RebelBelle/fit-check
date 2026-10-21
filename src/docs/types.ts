import type { ProductTheme } from '../theming/types';

export type ExampleModule = {
  title: string;
  group?: string;
  parent?: string;
  description: string;
  accessibility: string;
  Example: (props: { theme: ProductTheme }) => React.JSX.Element;
};
