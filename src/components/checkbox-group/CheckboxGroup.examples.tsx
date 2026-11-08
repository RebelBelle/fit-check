/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Checkbox } from '../checkbox';
import { CheckboxGroup } from './index';
import checkboxGroupContractData from './CheckboxGroup.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const checkboxGroupContract = validateComponentContract(
  checkboxGroupContractData,
);
const choices = [
  { value: 'summary', label: 'Project summary' },
  { value: 'activity', label: 'Weekly activity' },
];
const childrenCode = choices
  .map(({ value, label }) => `<Checkbox value="${value}" label="${label}" />`)
  .join('\n  ');

const playground: ContractPlaygroundOptions = {
  values: { legend: 'Project Updates', name: 'project-updates' },
  states: {
    unchecked: {},
    checked: { comment: 'Checked preview' },
    invalid: {
      props: { error: 'Select at least one update' },
      comment: 'Invalid preview',
    },
  },
  exclude: {
    value: 'The State control and preview clicks set the selection.',
    defaultValue: 'Uncontrolled alternative to value.',
  },
  toggleStates: ['required'],
};

function CheckboxGroupExample({ theme }: { theme: ProductTheme }) {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <ContractPlayground
      contract={checkboxGroupContract}
      theme={theme}
      {...playground}
      render={(props, { state, setState }) => (
        <CheckboxGroup
          {...props}
          // Checked shows the reader's choices, or the first one by default.
          value={
            state === 'checked'
              ? selected.length
                ? selected
                : [choices[0].value]
              : []
          }
          onChange={(next) => {
            setSelected(next);
            setState(next.length ? 'checked' : 'unchecked');
          }}>
          {choices.map((choice) => (
            <Checkbox key={choice.value} {...choice} />
          ))}
        </CheckboxGroup>
      )}>
      {childrenCode}
    </ContractPlayground>
  );
}

const checkboxGroupExample: ExampleModule = {
  title: checkboxGroupContract.name,
  group: 'Form',
  description: checkboxGroupContract.purpose,
  stateCoverage: contractStateCoverage(checkboxGroupContract, playground),
  Example: CheckboxGroupExample,
};

export default checkboxGroupExample;
