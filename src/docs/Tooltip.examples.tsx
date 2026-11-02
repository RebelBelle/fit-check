/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { IconButton } from '../components/Button';
import type { TooltipPlacement } from '../components/Tooltip';
import tooltipContractData from '../components/Tooltip.contract.json';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const tooltipContract = validateComponentContract(tooltipContractData);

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
      label="Interactive Tooltip example"
      theme={theme}
      preview={
        <IconButton
          label={label}
          tooltip={{ placement, open, onOpenChange: setOpen }}>
          <Pencil aria-hidden="true" />
        </IconButton>
      }
      inspector={
        <SegmentedControl
          legend="Placement"
          options={['auto', 'top', 'bottom', 'left', 'right'] as const}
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
        `<Pencil aria-hidden="true" />`,
      )}
    />
  );
}

const tooltipExample: ExampleModule = {
  title: tooltipContract.name,
  description: tooltipContract.purpose,
  accessibility: tooltipContract.a11y.join(' '),
  Example: TooltipExample,
};

export default tooltipExample;
