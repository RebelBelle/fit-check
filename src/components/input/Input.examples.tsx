/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Input } from './index';
import inputContractData from './Input.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const inputContract = validateComponentContract(inputContractData);
const errorMessage = 'Enter a valid email address';

const playground: ContractPlaygroundOptions = {
  values: {
    label: 'Email Address',
    type: 'email',
    placeholder: 'name@example.com',
    hint: "We'll never share your email",
  },
  states: {
    invalid: { props: { error: errorMessage }, comment: 'Invalid preview' },
  },
  toggleStates: ['required'],
};

function InputExample({ theme }: { theme: ProductTheme }) {
  const [email, setEmail] = useState('');
  const [hasEdited, setHasEdited] = useState(false);

  return (
    <ContractPlayground
      contract={inputContract}
      theme={theme}
      {...playground}
      render={(props) => {
        // Typing validates live; the Invalid state forces the error instead.
        const liveError = !hasEdited
          ? undefined
          : props.required && !email.trim()
            ? 'Email is required'
            : email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
              ? errorMessage
              : undefined;
        return (
          <Input
            {...props}
            error={props.error ?? liveError}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setHasEdited(true);
            }}
          />
        );
      }}
    />
  );
}

const inputExample: ExampleModule = {
  title: inputContract.name,
  group: 'Form',
  description: inputContract.purpose,
  accessibility: inputContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(inputContract, playground),
  Example: InputExample,
};

export default inputExample;
