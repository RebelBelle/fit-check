/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import breadcrumbContractData from './Breadcrumb.contract.json';
import { Breadcrumb, type BreadcrumbItem, type BreadcrumbProps } from './index';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const breadcrumbContract = validateComponentContract(breadcrumbContractData);

// Parent links point at this page, so following one stays in these docs.
const items: BreadcrumbItem[] = [
  { label: 'Projects', href: '#breadcrumb' },
  { label: 'Fit Check', href: '#breadcrumb' },
  { label: 'Project Settings' },
];

const playground: ContractPlaygroundOptions = {
  values: { items },
  exclude: {
    label:
      'Names the landmark for assistive technology; it does not change the preview.',
  },
};

function BreadcrumbExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={breadcrumbContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => <Breadcrumb {...(props as BreadcrumbProps)} />}
    />
  );
}

const breadcrumbExample: ExampleModule = {
  title: breadcrumbContract.name,
  description: breadcrumbContract.purpose,
  stateCoverage: contractStateCoverage(breadcrumbContract, playground),
  Example: BreadcrumbExample,
};

export default breadcrumbExample;
