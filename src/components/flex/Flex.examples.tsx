/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { validateComponentContract } from '../contracts.types';
import flexContractData from './Flex.contract.json';
import { Flex, type FlexDirection } from './index';
import { Switch } from '../switch';
import './Flex.examples.scss';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const flexContract = validateComponentContract(flexContractData);
const directionOptions = getContractVariantOptions<FlexDirection>(
  flexContract,
  'direction',
);
const gapOptions = getContractVariantOptions<'sm' | 'md' | 'lg'>(
  flexContract,
  'gap',
);

function FlexExample({ theme }: { theme: ProductTheme }) {
  const [direction, setDirection] = useState<FlexDirection>('row');
  const [gap, setGap] = useState<'sm' | 'md' | 'lg'>('md');
  const alignItems = direction === 'row' ? 'center' : 'start';
  const justifyContent = direction === 'row' ? 'between' : 'start';

  const propsText = `direction="${direction}" gap="${gap}" alignItems="${alignItems}" justifyContent="${justifyContent}"`;

  return (
    <Playground
      label="One-dimensional Flex layout example"
      theme={theme}
      preview={
        <Flex
          direction={direction}
          gap={gap}
          alignItems={alignItems}
          justifyContent={justifyContent}>
          <Flex className="flex-example-copy" direction="column" gap="sm">
            <strong>Weekly summary</strong>
            <p>Receive a concise overview of product activity</p>
          </Flex>
          <Switch label="Email updates" />
        </Flex>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Direction"
            options={directionOptions}
            value={direction}
            onChange={setDirection}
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
        'Flex',
        propsText,
        undefined,
        '<Flex direction="column" gap="sm">\n  <strong>Weekly summary</strong>\n  <p>Receive a concise overview of product activity</p>\n</Flex>\n<Switch label="Email updates" />',
      )}
    />
  );
}

const flexExample: ExampleModule = {
  category: 'primitive',
  title: flexContract.name,
  description: flexContract.purpose,
  accessibility: flexContract.a11y.join(' '),
  Example: FlexExample,
};

export default flexExample;
