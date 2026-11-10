/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Copy, RotateCcw, Save, type LucideIcon } from 'lucide-react';
import { Flex } from '../flex';
import { Icon } from '../icon';
import { Input } from '../input';
import { IconButton } from './index';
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

// Every type previews as an inline field action, so each label and icon says
// what that type does to the field.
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

function IconButtonExample({ theme }: { theme: ProductTheme }) {
  // Tracks which type produced the message, so switching types clears it.
  const [status, setStatus] = useState<{ type: string; text: string }>();
  const report = (type: string, text: string) => setStatus({ type, text });

  return (
    <ContractPlayground
      contract={buttonIconContract}
      component="IconButton"
      theme={theme}
      layout="centered"
      {...playground}
      render={(props) => (
        <form
          onReset={() => report('reset', 'Name reset to its starting value')}
          onSubmit={(event) => {
            event.preventDefault();
            const name = new FormData(event.currentTarget).get('name');
            report('submit', `Saved “${String(name)}”`);
          }}>
          <Flex direction="column" gap="sm">
            <Flex alignItems="end" gap="sm">
              <Input
                defaultValue={startingName}
                label="Project Name"
                name="name"
              />
              <IconButton
                {...props}
                // A plain button acts without submitting or resetting the form.
                onClick={(event) => {
                  if (props.type !== 'button') return;
                  const name = new FormData(event.currentTarget.form!).get(
                    'name',
                  );
                  void navigator.clipboard?.writeText(String(name));
                  report('button', `Copied “${String(name)}”`);
                }}>
                <Icon icon={typeOf(props).icon} />
              </IconButton>
            </Flex>
            <div role="status">
              {status && status.type === props.type
                ? status.text
                : `Edit the name, then select ${props.label}`}
            </div>
          </Flex>
        </form>
      )}>
      {(values) => `<Icon icon={${typeOf(values).name}} />`}
    </ContractPlayground>
  );
}

const iconButtonExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  accessibility: buttonIconContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(buttonIconContract, playground),
  Example: IconButtonExample,
};

export default iconButtonExample;
