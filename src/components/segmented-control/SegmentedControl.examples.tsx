/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import segmentedControlContractData from './SegmentedControl.contract.json';
import { SegmentedControl, type SegmentedControlProps } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const segmentedControlContract = validateComponentContract(
  segmentedControlContractData,
);

const playground: ContractPlaygroundOptions = {
  values: {
    legend: 'Calendar View',
    items: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
    ],
  },
  exclude: {
    name: 'Only matters when a form is submitted.',
    value: 'The preview manages its own selection; click a segment.',
    defaultValue: 'The preview starts on the first option.',
  },
  states: {
    invalid: {
      props: { error: 'Calendar is not available in this view' },
      comment: 'Invalid preview',
    },
  },
};

function SegmentedControlExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={segmentedControlContract}
      theme={theme}
      {...playground}
      render={(props) => (
        <SegmentedControl {...(props as SegmentedControlProps)} />
      )}
    />
  );
}

const segmentedControlExample: ExampleModule = {
  title: segmentedControlContract.name,
  description: segmentedControlContract.purpose,
  stateCoverage: contractStateCoverage(segmentedControlContract, playground),
  Example: SegmentedControlExample,
};

export default segmentedControlExample;
