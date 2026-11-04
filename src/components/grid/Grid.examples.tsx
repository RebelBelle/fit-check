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
const gapOptions = ['sm', 'md', 'lg'] as const;

function GridExample({ theme }: { theme: ProductTheme }) {
  const [columnCount, setColumnCount] =
    useState<(typeof columnOptions)[number]>('3');
  const [gap, setGap] = useState<GridGap>('md');
  const desktopColumns = Number(columnCount) as 2 | 3;
  const columns = { base: 1, tablet: 2, desktop: desktopColumns } as const;
  const propsText = `columns={{ base: 1, tablet: 2, desktop: ${desktopColumns} }} gap="${gap}"`;

  return (
    <Playground
      label="Responsive Grid example"
      theme={theme}
      preview={
        <Grid className="grid-example" columns={columns} gap={gap}>
          <div aria-hidden="true" className="grid-example-cell" />
          <div aria-hidden="true" className="grid-example-cell" />
          <div aria-hidden="true" className="grid-example-cell" />
        </Grid>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Desktop Columns"
            options={columnOptions}
            value={columnCount}
            onChange={setColumnCount}
          />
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
        'Tablet and desktop values apply at 48rem and 64rem; omitted values inherit.',
        '<Card title="Avatar">Profile information</Card>\n<Card title="Button">Primary actions</Card>\n<Card title="Input">Form fields</Card>',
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
