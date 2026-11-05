import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import flexContractData from './Flex.contract.json';
import { Flex, type FlexProps } from './Flex';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';

// @ts-expect-error Flex direction is limited to row or column.
const invalidDirection: FlexProps = { direction: 'diagonal' };
void invalidDirection;

describe('Flex', () => {
  it('renders direction, alignment, gap, distribution, and wrapping', () => {
    const markup = renderToStaticMarkup(
      <Flex
        direction="column"
        gap="lg"
        alignItems="start"
        justifyContent="between"
        wrap
        id="settings">
        <span>Label</span>
        <span>Control</span>
      </Flex>,
    );

    expect(markup).toContain('class="layout-flex"');
    expect(markup).toContain('data-direction="column"');
    expect(markup).toContain('data-gap="lg"');
    expect(markup).toContain('data-align-items="start"');
    expect(markup).toContain('data-justify-content="between"');
    expect(markup).toContain('data-wrap="true"');
    expect(markup).toContain('id="settings"');
    expect(markup).toContain('<span>Label</span><span>Control</span>');
  });

  it('validates its props against the contract', () => {
    const contract = validateComponentContract(flexContractData);

    expect(contract.props.map((prop) => prop.name)).toEqual([
      'direction',
      'gap',
      'alignItems',
      'justifyContent',
      'wrap',
      'className',
    ]);

    expect(getContractVariantOptions(contract, 'direction')).toEqual([
      'row',
      'column',
    ]);
    expect(getContractVariantOptions(contract, 'gap')).toEqual([
      'sm',
      'md',
      'lg',
    ]);
  });
});
