/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import calloutContractData from './Callout.contract.json';
import { Callout, type CalloutProps, type CalloutVariant } from './index';
import { Link } from '../link';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const calloutContract = validateComponentContract(calloutContractData);

// Copy per variant, used by both the preview and the code sample. Each
// message ends with a Link, the usual way to point to a related page.
const copy: Record<
  CalloutVariant,
  { title: string; message: string; link: { href: string; text: string } }
> = {
  info: {
    title: 'Scheduled Maintenance',
    message: 'The service will be unavailable on Sunday from 2 to 4 AM.',
    link: { href: '/status', text: 'View Status Page' },
  },
  success: {
    title: 'Changes Saved',
    message: 'Your profile details are up to date.',
    link: { href: '/profile', text: 'View Profile' },
  },
  warning: {
    title: 'Storage Almost Full',
    message: 'Remove old files to keep uploading.',
    link: { href: '/storage', text: 'Manage Storage' },
  },
  error: {
    title: 'Payment Failed',
    message: 'Check your card details and try again',
    link: { href: '/billing', text: 'Update Payment Method' },
  },
};

const copyFor = (values: Readonly<Record<string, unknown>>) =>
  copy[(values.variant as CalloutVariant | undefined) ?? 'info'];

const playground: ContractPlaygroundOptions = {
  contentStates: {
    withTitle: {
      legend: 'Title',
      props: (values) => ({ title: copyFor(values).title }),
    },
  },
};

function CalloutExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={calloutContract}
      theme={theme}
      {...playground}
      render={(props) => {
        const { message, link } = copyFor(props);
        return (
          <Callout {...(props as Omit<CalloutProps, 'children'>)}>
            {message}{' '}
            {/* The preview stays on this page; the code sample shows the real href. */}
            <Link href={link.href} onClick={(event) => event.preventDefault()}>
              {link.text}
            </Link>
          </Callout>
        );
      }}>
      {(values) => {
        const { message, link } = copyFor(values);
        return `${message} <Link href="${link.href}">${link.text}</Link>`;
      }}
    </ContractPlayground>
  );
}

const calloutExample: ExampleModule = {
  title: calloutContract.name,
  description: calloutContract.purpose,
  stateCoverage: contractStateCoverage(calloutContract, playground),
  Example: CalloutExample,
};

export default calloutExample;
