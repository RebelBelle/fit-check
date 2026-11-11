/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Flex } from './index';
import flexContractData from './Flex.contract.json';
import { Switch } from '../switch';
import { validateComponentContract } from '../contracts.types';
import { ContractPlayground } from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';
import './Flex.examples.scss';

const flexContract = validateComponentContract(flexContractData);

const childrenCode =
  '<Flex direction="column" gap="sm">\n    <strong>Weekly Summary</strong>\n    <p>Receive a concise overview of product activity</p>\n  </Flex>\n  <Switch label="Email updates" />';

function FlexExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={flexContract}
      // A settings row: copy and switch spread apart and centered.
      initial={{ alignItems: 'center', justifyContent: 'between' }}
      theme={theme}
      render={(props) => (
        <Flex {...props} className="flex-example">
          <Flex className="flex-example-copy" direction="column" gap="sm">
            <strong>Weekly Summary</strong>
            <p>Receive a concise overview of product activity</p>
          </Flex>
          <Switch className="flex-example-switch" label="Email updates" />
        </Flex>
      )}>
      {childrenCode}
    </ContractPlayground>
  );
}

const flexExample: ExampleModule = {
  category: 'layout',
  title: flexContract.name,
  description: flexContract.purpose,
  Example: FlexExample,
};

export default flexExample;
