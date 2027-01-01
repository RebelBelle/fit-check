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
    /** The Yes/No control that turns the composition on. */
    legend: string;
    /** The control for the parent's states, shown only while it is on. */
    stateLegend: string;
  };
};

export type ExampleModule = {
  title: string;
  category?: ExampleCategory;
  description: string;
  stateCoverage?: StateCoverage;
  Example?: (props: { theme: ProductTheme }) => React.JSX.Element;
};

/** Docs page groups in navigation and Overview order; add a group here once. */
export const exampleCategories = [
  { category: 'foundation', label: 'Foundations' },
  { category: 'component', label: 'Components' },
] as const;

/**
 * Component page groups in navigation and Overview order, listed by page
 * title. Every component page belongs to exactly one group; `App.test.tsx`
 * enforces it.
 */
export const componentGroups: readonly {
  label: string;
  titles: readonly string[];
}[] = [
  { label: 'Layout', titles: ['Flex', 'Grid'] },
  { label: 'Actions', titles: ['Button', 'Button Icon', 'Dropdown', 'Link'] },
  {
    label: 'Forms',
    titles: [
      'Checkbox',
      'Checkbox Group',
      'Combobox',
      'Form',
      'Input',
      'Radio Group',
      'Segmented Control',
      'Select',
      'Switch',
      'Textarea',
    ],
  },
  {
    label: 'Feedback and Status',
    titles: [
      'Callout',
      'Dialog',
      'Drawer',
      'Spinner',
      'Status Indicator',
      'Toast',
      'Tooltip',
    ],
  },
  { label: 'Navigation', titles: ['Breadcrumb', 'Header', 'Tabs'] },
  {
    label: 'Data Display',
    titles: ['Avatar', 'Badge', 'Card', 'Icon', 'List'],
  },
];

export const componentGroupOf = (title: string) =>
  componentGroups.find((group) => group.titles.includes(title));

export type ExampleCategory = (typeof exampleCategories)[number]['category'];
