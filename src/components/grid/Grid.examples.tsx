/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { validateComponentContract } from '../contracts.types';
import gridContractData from './Grid.contract.json';
import { Grid, type GridGap } from './index';
import './Grid.examples.scss';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const gridContract = validateComponentContract(gridContractData);
const columnOptions = ['2', '3'] as const;
const layoutOptions = ['equal', 'sidebar'] as const;
const gapOptions = ['sm', 'md', 'lg'] as const;

function GridExample({ theme }: { theme: ProductTheme }) {
  const [layout, setLayout] = useState<(typeof layoutOptions)[number]>('equal');
  const [columnCount, setColumnCount] =
    useState<(typeof columnOptions)[number]>('3');
  const [gap, setGap] = useState<GridGap>('md');
  const desktopColumns = Number(columnCount) as 2 | 3;
  const columns =
    layout === 'sidebar'
      ? ({ base: 1, tablet: [1, 2], desktop: [1, 3] } as const)
      : ({ base: 1, tablet: 2, desktop: desktopColumns } as const);
  const columnsText =
    layout === 'sidebar'
      ? 'columns={{ base: 1, tablet: [1, 2], desktop: [1, 3] }}'
      : `columns={{ base: 1, tablet: 2, desktop: ${desktopColumns} }}`;
  const propsText = `${columnsText} gap="${gap}"`;
  const childrenCode =
    layout === 'sidebar'
      ? '<aside>Sidebar</aside>\n<main>Main content</main>'
      : '<Card title="Avatar">Profile information</Card>\n<Card title="Button">Primary actions</Card>\n<Card title="Input">Form fields</Card>';

  return (
    <Playground
      label="Responsive Grid example"
      theme={theme}
      preview={
        <Grid className="grid-example" columns={columns} gap={gap}>
          <div aria-hidden="true" className="grid-example-cell" />
          <div aria-hidden="true" className="grid-example-cell" />
          {layout === 'equal' && (
            <div aria-hidden="true" className="grid-example-cell" />
          )}
        </Grid>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Layout"
            options={layoutOptions}
            value={layout}
            onChange={setLayout}
          />
          {layout === 'equal' && (
            <SegmentedControl
              legend="Desktop Columns"
              options={columnOptions}
              value={columnCount}
              onChange={setColumnCount}
            />
          )}
          <SegmentedControl
            legend="Gap"
            options={gapOptions}
            value={gap}
            onChange={setGap}
          />
        </>
      }
      code={createCodeSample(
        'Grid',
        propsText,
        'Tablet and desktop values apply at 48rem and 64rem; omitted values inherit. Track weights set relative widths.',
        childrenCode,
      )}
    />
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
