/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Button } from './index';
import buttonContractData from './Button.contract.json';
import { validateComponentContract } from '../contracts.types';
import { Flex } from '../flex';
import { Input } from '../input';
import {
  ContractPlayground,
  contractStateCoverage,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonContract = validateComponentContract(buttonContractData);

// Each type gets a label that says what it does.
const labels: Record<string, string> = {
  button: 'Edit',
  submit: 'Save',
  reset: 'Reset',
};
const startingName = 'Q4 Launch';

function ButtonExample({ theme }: { theme: ProductTheme }) {
  // Tracks which type produced the message, so switching types clears it.
  const [status, setStatus] = useState<{ type: string; text: string }>();

  return (
    <ContractPlayground
      contract={buttonContract}
      theme={theme}
      layout="centered"
      render={(props) =>
        // Submit and reset only act on a form, so those types preview inside
        // one and report what the button did.
        props.type === 'button' ? (
          <Button {...props} />
        ) : (
          <form
            onReset={() =>
              setStatus({
                type: 'reset',
                text: 'Form reset to its starting value',
              })
            }
            onSubmit={(event) => {
              event.preventDefault();
              const name = new FormData(event.currentTarget).get('name');
              setStatus({
                type: 'submit',
                text: `Submitted “${String(name)}”`,
              });
            }}>
            <Flex alignItems="start" direction="column" gap="md">
              <Input
                defaultValue={startingName}
                hint={
                  status && status.type === props.type
                    ? status.text
                    : `Edit the name, then select ${props.children}`
                }
                label="Project Name"
                name="name"
              />
              <Button {...props} />
            </Flex>
          </form>
        )
      }>
      {(values) => labels[String(values.type)]}
    </ContractPlayground>
  );
}

const buttonExample: ExampleModule = {
  title: buttonContract.name,
  description: buttonContract.purpose,
  stateCoverage: contractStateCoverage(buttonContract),
  Example: ButtonExample,
};

export default buttonExample;
