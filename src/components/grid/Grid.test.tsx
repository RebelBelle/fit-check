// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import gridContractData from './Grid.contract.json';
import { Grid, type GridColumns } from './Grid';
import { validateComponentContract } from '../contracts.types';
import { Button } from '../button';
import { Card } from '../card';

// @ts-expect-error The base breakpoint is required when columns are provided.
const missingBaseColumns: GridColumns = { tablet: 2 };
// @ts-expect-error Column counts are limited to integers from one to four.
const outOfRangeColumns: GridColumns = { base: 5 };
// @ts-expect-error Track weights are limited to integers from one to four.
const outOfRangeWeight: GridColumns = { base: [1, 5] };
// @ts-expect-error Weighted tracks require two to four entries.
const tooFewWeights: GridColumns = { base: [1] };
void missingBaseColumns;
void outOfRangeColumns;
void outOfRangeWeight;
void tooFewWeights;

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
    expect(markup).toContain(
      '--layout-grid-template-base:repeat(1, minmax(0, 1fr))',
    );
    expect(markup).toContain(
      '--layout-grid-template-tablet:repeat(2, minmax(0, 1fr))',
    );
    expect(markup).toContain(
      '--layout-grid-template-desktop:repeat(3, minmax(0, 1fr))',
    );
    expect(markup).toContain('id="sample"');
    expect(markup).toContain('<span>First</span><span>Second</span>');
  });

  it('uses the contract default of one column when columns are omitted', () => {
    const markup = renderToStaticMarkup(<Grid>Content</Grid>);

    expect(markup).toContain(
      '--layout-grid-template-base:repeat(1, minmax(0, 1fr))',
    );
  });

  it('renders weighted tracks and inherits omitted breakpoint layouts', () => {
    const markup = renderToStaticMarkup(
      <Grid columns={{ base: 1, desktop: [1, 3] }}>
        <span>Sidebar</span>
        <span>Main</span>
      </Grid>,
    );

    expect(markup).toContain(
      '--layout-grid-template-base:repeat(1, minmax(0, 1fr))',
    );
    expect(markup).toContain(
      '--layout-grid-template-tablet:repeat(1, minmax(0, 1fr))',
    );
    expect(markup).toContain(
      '--layout-grid-template-desktop:minmax(0, 1fr) minmax(0, 3fr)',
    );
  });

  it('composes existing components as direct grid children', () => {
    const markup = renderToStaticMarkup(
      <Grid columns={{ base: 1, desktop: 2 }} gap="md">
        <Card title="Profile">Profile details</Card>
        <Button>Save</Button>
      </Grid>,
    );

    expect(markup).toContain('class="layout-grid"');
    expect(markup).toContain('class="card card-vertical"');
    expect(markup).toContain('Profile details');
    expect(markup).toContain('<button');
    expect(markup).toContain('Save</button>');
    expect(markup.indexOf('class="card card-vertical"')).toBeLessThan(
      markup.indexOf('<button'),
    );
  });

  it('validates its contract and bounded integer column counts', () => {
    const contract = validateComponentContract(gridContractData);
    const columns = contract.props.find((prop) => prop.name === 'columns');

    expect(columns?.type).toEqual(gridContractData.props[0].type);
  });

  it('rejects invalid array bounds in a component contract', () => {
    const invalidContract = {
      ...gridContractData,
      props: [
        {
          ...gridContractData.props[0],
          type: { array: 'number', minItems: 4, maxItems: 2 },
        },
        ...gridContractData.props.slice(1),
      ],
    };

    expect(() => validateComponentContract(invalidContract)).toThrow(
      'Invalid component contract.',
    );
  });
});

describe('Grid accessibility', () => {
  it('renders a neutral div with no role', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(
      <Grid columns={{ base: 2 }}>
        <span>One</span>
      </Grid>,
    );
    const root = host.firstElementChild!;
    expect(root.tagName).toBe('DIV');
    expect(root.hasAttribute('role')).toBe(false);
  });

  it('renders children in source order with no reordering options', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(
      <Grid columns={{ base: 2 }}>
        <span>One</span>
        <span>Two</span>
        <span>Three</span>
      </Grid>,
    );
    expect(
      [...host.querySelectorAll('span')].map((item) => item.textContent),
    ).toEqual(['One', 'Two', 'Three']);

    const contract = validateComponentContract(gridContractData);
    const names = contract.props.map((prop) => prop.name.toLowerCase());
    for (const reordering of ['order', 'reverse', 'area', 'placement']) {
      expect(
        names.some((name) => name.includes(reordering)),
        reordering,
      ).toBe(false);
    }
  });
});
