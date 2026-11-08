/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Radio } from '../radio';
import { RadioGroup } from './index';
import radioGroupContractData from './RadioGroup.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const radioGroupContract = validateComponentContract(radioGroupContractData);
const choices = [
  { value: 'personal', label: 'Personal' },
  { value: 'business', label: 'Business' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Radio value="${value}" label="${label}" />`)
  .join('\n  ');

const playground: ContractPlaygroundOptions = {
  values: { legend: 'Account Type', name: 'account-type' },
  exclude: {
    defaultValue:
      'Uncontrolled alternative to value, which the State control sets.',
  },
  states: {
    unchecked: { props: { value: '' } },
    checked: { props: { value: choices[0].value } },
    invalid: {
      props: { value: '', error: 'Choose an account type' },
      comment: 'Invalid preview',
    },
  },
  toggleStates: ['required'],
};

function RadioExample({ theme }: { theme: ProductTheme }) {
  const [selected, setSelected] = useState<string>();

  return (
    <ContractPlayground
      contract={radioGroupContract}
      theme={theme}
      {...playground}
      render={(props, { state, setState }) => (
        <RadioGroup
          {...props}
          // A choice made in the preview wins over the checked preset.
          value={
            state === 'checked'
              ? (selected ?? props.value)
              : (props.value ?? '')
          }
          onChange={(next) => {
            setSelected(next);
            setState('checked');
          }}>
          {choices.map((choice) => (
            <Radio key={choice.value} {...choice} />
          ))}
        </RadioGroup>
      )}>
      {childrenCode}
    </ContractPlayground>
  );
}

const radioExample: ExampleModule = {
  title: radioGroupContract.name,
  group: 'Form',
  description: radioGroupContract.purpose,
  accessibility: radioGroupContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(radioGroupContract, playground),
  Example: RadioExample,
};

export default radioExample;
