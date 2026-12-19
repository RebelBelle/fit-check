/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import statusIndicatorContractData from './StatusIndicator.contract.json';
import {
  StatusIndicator,
  type StatusIndicatorProps,
  type StatusIndicatorVariant,
} from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const statusIndicatorContract = validateComponentContract(
  statusIndicatorContractData,
);

// Label per variant, used by both the preview and the code sample.
const labels: Record<StatusIndicatorVariant, string> = {
  info: 'In review',
  success: 'Active',
  warning: 'Expiring soon',
  error: 'Failed',
};

const labelFor = (values: Readonly<Record<string, unknown>>) =>
  labels[(values.variant as StatusIndicatorVariant | undefined) ?? 'info'];

const playground: ContractPlaygroundOptions = {};

function StatusIndicatorExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={statusIndicatorContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <StatusIndicator {...(props as Omit<StatusIndicatorProps, 'children'>)}>
          {labelFor(props)}
        </StatusIndicator>
      )}>
      {labelFor}
    </ContractPlayground>
  );
}

const statusIndicatorExample: ExampleModule = {
  title: statusIndicatorContract.name,
  description: statusIndicatorContract.purpose,
  stateCoverage: contractStateCoverage(statusIndicatorContract, playground),
  Example: StatusIndicatorExample,
};

export default statusIndicatorExample;
