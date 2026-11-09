/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { validateComponentContract } from '../contracts.types';
import gridContractData from './Grid.contract.json';
import { Grid } from './index';
import './Grid.examples.scss';
import { ContractPlayground } from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const gridContract = validateComponentContract(gridContractData);

// Common responsive layouts; tablet and desktop values apply at 48rem and
// 64rem, and track weights like [1, 3] set relative column widths.
const columnLayouts = {
  'two columns': { base: 1, tablet: 2, desktop: 2 },
  'three columns': { base: 1, tablet: 2, desktop: 3 },
  sidebar: { base: 1, tablet: [1, 2], desktop: [1, 3] },
};

const cellCount = (columns: { desktop: number | number[] }) =>
  Array.isArray(columns.desktop) ? columns.desktop.length : columns.desktop;

function GridExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={gridContract}
      theme={theme}
      choices={{ columns: columnLayouts }}
      render={(props) => (
        <Grid {...props}>
          {Array.from({ length: cellCount(props.columns) }, (_, index) => (
            <div aria-hidden="true" className="grid-example-cell" key={index} />
          ))}
        </Grid>
      )}>
      {(values) =>
        Array.from(
          { length: cellCount(values.columns as { desktop: number }) },
          (_, index) => `<div>Item ${index + 1}</div>`,
        ).join('\n  ')
      }
    </ContractPlayground>
  );
}

const gridExample: ExampleModule = {
  category: 'primitive',
  title: gridContract.name,
  description: gridContract.purpose,
  accessibility: gridContract.a11y.join(' '),
  Example: GridExample,
};

export default gridExample;
