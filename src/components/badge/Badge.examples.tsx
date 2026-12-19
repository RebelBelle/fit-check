/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import badgeContractData from './Badge.contract.json';
import { Badge, type BadgeProps, type BadgeVariant } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const badgeContract = validateComponentContract(badgeContractData);

// Label per variant, used by both the preview and the code sample.
const labels: Record<BadgeVariant, string> = {
  neutral: 'Draft',
  accent: 'New',
  info: 'In review',
  success: 'Active',
  warning: 'Expiring soon',
  error: 'Failed',
};

const labelFor = (values: Readonly<Record<string, unknown>>) =>
  labels[(values.variant as BadgeVariant | undefined) ?? 'neutral'];

const playground: ContractPlaygroundOptions = {};

function BadgeExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={badgeContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <Badge {...(props as Omit<BadgeProps, 'children'>)}>
          {labelFor(props)}
        </Badge>
      )}>
      {labelFor}
    </ContractPlayground>
  );
}

const badgeExample: ExampleModule = {
  title: badgeContract.name,
  description: badgeContract.purpose,
  stateCoverage: contractStateCoverage(badgeContract, playground),
  Example: BadgeExample,
};

export default badgeExample;
