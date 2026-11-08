/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Textarea } from './index';
import textareaContractData from './Textarea.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const textareaContract = validateComponentContract(textareaContractData);

const playground: ContractPlaygroundOptions = {
  values: {
    label: 'Project Summary',
    placeholder: 'Describe the project',
    rows: 4,
    hint: 'A short overview is enough',
  },
  states: {
    invalid: {
      props: { error: 'Add a project summary' },
      comment: 'Invalid preview',
    },
  },
  toggleStates: ['required'],
};

function TextareaExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={textareaContract}
      theme={theme}
      {...playground}
      render={(props) => <Textarea {...props} />}
    />
  );
}

const textareaExample: ExampleModule = {
  title: textareaContract.name,
  group: 'Form',
  description: textareaContract.purpose,
  accessibility: textareaContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(textareaContract, playground),
  Example: TextareaExample,
};

export default textareaExample;
