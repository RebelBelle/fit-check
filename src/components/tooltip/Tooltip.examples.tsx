/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Icon } from '../icon';
import { IconButton } from '../button';
import type { TooltipPlacement } from './index';
import tooltipContractData from './Tooltip.contract.json';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const tooltipContract = validateComponentContract(tooltipContractData);
const tooltipPlacements = getContractVariantOptions<TooltipPlacement>(
  tooltipContract,
  'placement',
);

function TooltipExample({ theme }: { theme: ProductTheme }) {
  const label = 'Edit';
  const [placement, setPlacement] = useState<TooltipPlacement>('auto');
  const [open, setOpen] = useState(false);
  const tooltipProps = [
    ...(placement === 'auto' ? [] : [`placement: "${placement}"`]),
    'open',
    'onOpenChange: setOpen',
  ].join(', ');
  const propsText = `label="${label}" tooltip={{ ${tooltipProps} }}`;

  return (
    <Playground
      layout="centered"
      label="Interactive Tooltip Example"
      theme={theme}
      preview={
        <IconButton
          label={label}
          tooltip={{ placement, open, onOpenChange: setOpen }}>
          <Icon icon={Pencil} />
        </IconButton>
      }
      inspector={
        <SegmentedControl
          legend="Placement"
          options={tooltipPlacements}
          value={placement}
          onChange={(nextPlacement) => {
            setPlacement(nextPlacement);
            setOpen(true);
          }}
        />
      }
      code={createCodeSample(
        'IconButton',
        propsText,
        undefined,
        `<Icon icon={Pencil} />`,
      )}
    />
  );
}

const tooltipExample: ExampleModule = {
  title: tooltipContract.name,
  description: tooltipContract.purpose,
  accessibility: tooltipContract.a11y.join(' '),
  stateCoverage: { controls: [], interactionDrivenStates: ['closed', 'open'] },
  Example: TooltipExample,
};

export default tooltipExample;
