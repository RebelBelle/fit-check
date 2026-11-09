/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Button } from '../button';
import { Tooltip } from './index';
import tooltipContractData from './Tooltip.contract.json';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const tooltipContract = validateComponentContract(tooltipContractData);
const triggerLabel = 'Edit';

const playground: ContractPlaygroundOptions = {
  values: { content: 'Edit project details' },
  states: { closed: { props: { open: false } } },
};

function TooltipExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={tooltipContract}
      theme={theme}
      layout="centered"
      {...playground}
      render={(props, { setState }) => (
        // Hovering or focusing the trigger also moves the State control.
        <Tooltip
          {...props}
          onOpenChange={(open) => setState(open ? 'open' : 'closed')}>
          <Button variant="secondary">{triggerLabel}</Button>
        </Tooltip>
      )}>
      {`<Button variant="secondary">${triggerLabel}</Button>`}
    </ContractPlayground>
  );
}

const tooltipExample: ExampleModule = {
  title: tooltipContract.name,
  description: tooltipContract.purpose,
  accessibility: tooltipContract.a11y.join(' '),
  stateCoverage: contractStateCoverage(tooltipContract, playground),
  Example: TooltipExample,
};

export default tooltipExample;
