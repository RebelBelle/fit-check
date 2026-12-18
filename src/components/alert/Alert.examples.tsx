/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import alertContractData from './Alert.contract.json';
import { Alert, type AlertProps, type AlertVariant } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const alertContract = validateComponentContract(alertContractData);

// Copy per variant, used by both the preview and the code sample.
const copy: Record<AlertVariant, { title: string; message: string }> = {
  info: {
    title: 'Scheduled Maintenance',
    message: 'The service will be unavailable on Sunday from 2 to 4 AM.',
  },
  success: {
    title: 'Changes Saved',
    message: 'Your profile details are up to date.',
  },
  warning: {
    title: 'Storage Almost Full',
    message: 'Remove old files to keep uploading.',
  },
  error: {
    title: 'Payment Failed',
    message: 'Check your card details and try again',
  },
};

const copyFor = (values: Readonly<Record<string, unknown>>) =>
  copy[(values.variant as AlertVariant | undefined) ?? 'info'];

const playground: ContractPlaygroundOptions = {
  contentStates: {
    withTitle: {
      legend: 'Title',
      props: (values) => ({ title: copyFor(values).title }),
    },
  },
};

function AlertExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={alertContract}
      theme={theme}
      {...playground}
      render={(props) => (
        <Alert {...(props as Omit<AlertProps, 'children'>)}>
          {copyFor(props).message}
        </Alert>
      )}>
      {(values) => copyFor(values).message}
    </ContractPlayground>
  );
}

const alertExample: ExampleModule = {
  title: alertContract.name,
  description: alertContract.purpose,
  stateCoverage: contractStateCoverage(alertContract, playground),
  Example: AlertExample,
};

export default alertExample;
