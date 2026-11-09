/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Button } from '../button';
import { Dialog } from './index';
import dialogContractData from './Dialog.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const dialogContract = validateComponentContract(dialogContractData);
const noop = () => {};

// A confirm dialog asks one question with a single destructive action and no
// title; a default dialog has a title and a neutral action.
const isConfirm = (values: Readonly<Record<string, unknown>>) =>
  values.variant === 'confirm';

const playground: ContractPlaygroundOptions = {
  values: (values) => ({
    onClose: noop,
    ...(isConfirm(values) ? {} : { title: 'Dialog Preview' }),
    footer: (
      <Button onClick={noop}>{isConfirm(values) ? 'Delete' : 'Done'}</Button>
    ),
  }),
  states: { closed: { props: { open: false } } },
};

function DialogExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={dialogContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props, { setState }) => (
        <>
          <Button onClick={() => setState('open')}>Open Dialog</Button>
          <Dialog
            {...props}
            footer={
              <Button onClick={() => setState('closed')}>
                {isConfirm(props) ? 'Delete' : 'Done'}
              </Button>
            }
            onClose={() => setState('closed')}
          />
        </>
      )}>
      {(values) =>
        isConfirm(values)
          ? "Once you delete a project, it can't be recovered."
          : 'Dialog content goes here.'
      }
    </ContractPlayground>
  );
}

const dialogExample: ExampleModule = {
  title: dialogContract.name,
  description: dialogContract.purpose,
  accessibility: dialogContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(dialogContract, playground),
  Example: DialogExample,
};

export default dialogExample;
