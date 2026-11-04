import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import gridContractData from './Grid.contract.json';
import { Grid, type GridColumns } from './Grid';
import { validateComponentContract } from '../contracts.types';

// @ts-expect-error The base breakpoint is required when columns are provided.
const missingBaseColumns: GridColumns = { tablet: 2 };
// @ts-expect-error Column counts are limited to integers from one to four.
const outOfRangeColumns: GridColumns = { base: 5 };
void missingBaseColumns;
void outOfRangeColumns;

describe('Grid', () => {
  it('renders responsive column values and its children', () => {
    const markup = renderToStaticMarkup(
      <Grid columns={{ base: 1, tablet: 2, desktop: 3 }} gap="sm" id="sample">
        <span>First</span>
        <span>Second</span>
      </Grid>,
    );

    expect(markup).toContain('class="layout-grid"');
    expect(markup).toContain('data-gap="sm"');
    expect(markup).toContain('--layout-grid-columns-base:1');
    expect(markup).toContain('--layout-grid-columns-tablet:2');
    expect(markup).toContain('--layout-grid-columns-desktop:3');
    expect(markup).toContain('id="sample"');
    expect(markup).toContain('<span>First</span><span>Second</span>');
  });

  it('uses the contract default of one column when columns are omitted', () => {
    const markup = renderToStaticMarkup(<Grid>Content</Grid>);

    expect(markup).toContain('--layout-grid-columns-base:1');
  });

  it('validates its contract and bounded integer column counts', () => {
    const contract = validateComponentContract(gridContractData);
    const columns = contract.props.find((prop) => prop.name === 'columns');

    expect(columns?.type).toEqual(gridContractData.props[0].type);
  });
});
