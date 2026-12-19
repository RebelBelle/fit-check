/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Copy, RotateCcw, Save, type LucideIcon } from 'lucide-react';
import { Flex } from '../flex';
import { Icon } from '../icon';
import { Input } from '../input';
import { ButtonIcon } from './index';
import buttonIconContractData from './ButtonIcon.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonIconContract = validateComponentContract(buttonIconContractData);

// The tooltip composes Tooltip; each choice is one of its placements.
const tooltipPlacements = Object.fromEntries(
  ['auto', 'top', 'bottom', 'left', 'right'].map((placement) => [
    placement,
    { placement },
  ]),
);

// Each type gets an icon and label that say what it does.
const types: Record<string, { label: string; icon: LucideIcon; name: string }> =
  {
    button: { label: 'Copy', icon: Copy, name: 'Copy' },
    submit: { label: 'Save', icon: Save, name: 'Save' },
    reset: { label: 'Reset', icon: RotateCcw, name: 'RotateCcw' },
  };
const startingName = 'Q4 Launch';
// Control values are empty while the playground derives its controls.
const typeOf = (values: Readonly<Record<string, unknown>>) =>
  types[String(values.type)] ?? types.button;

const playground: ContractPlaygroundOptions = {
  values: (values) => ({ label: typeOf(values).label }),
  choices: { tooltip: tooltipPlacements },
  choiceLegends: { tooltip: 'Tooltip Placement' },
};

function ButtonIconExample({ theme }: { theme: ProductTheme }) {
  // Tracks which type produced the message, so switching types clears it.
  const [status, setStatus] = useState<{ type: string; text: string }>();

  return (
    <ContractPlayground
      contract={buttonIconContract}
      component="ButtonIcon"
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => {
        const button = (
          <ButtonIcon {...props}>
            <Icon icon={typeOf(props).icon} />
          </ButtonIcon>
        );
        // Submit and reset only act on a form, so those types preview inside
        // one and report what the button did.
        return props.type === 'button' ? (
          button
        ) : (
          <form
            onReset={() =>
              setStatus({
                type: 'reset',
                text: 'Name reset to its starting value',
              })
            }
            onSubmit={(event) => {
              event.preventDefault();
              const name = new FormData(event.currentTarget).get('name');
              setStatus({ type: 'submit', text: `Saved “${String(name)}”` });
            }}>
            <Flex alignItems="start" direction="column" gap="md">
              <Input
                defaultValue={startingName}
                hint={
                  status && status.type === props.type
                    ? status.text
                    : `Edit the name, then select ${props.label}`
                }
                label="Project Name"
                name="name"
              />
              {button}
            </Flex>
          </form>
        );
      }}>
      {(values) => `<Icon icon={${typeOf(values).name}} />`}
    </ContractPlayground>
  );
}

const buttonIconExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  stateCoverage: contractStateCoverage(buttonIconContract, playground),
  Example: ButtonIconExample,
};

export default buttonIconExample;
