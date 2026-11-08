/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Icon } from '../icon';
import { IconButton } from './index';
import buttonIconContractData from './ButtonIcon.contract.json';
import tooltipContractData from '../tooltip/Tooltip.contract.json';
import type { TooltipPlacement } from '../tooltip';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import {
  ButtonStateControl,
  SegmentedControl,
} from '../../docs/SegmentedControl';
import {
  getButtonStatePreview,
  type ButtonPlaygroundState,
} from '../../docs/states';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const buttonIconContract = validateComponentContract(buttonIconContractData);
const tooltipContract = validateComponentContract(tooltipContractData);
const tooltipPlacements = getContractVariantOptions<TooltipPlacement>(
  tooltipContract,
  'placement',
);
const label = 'Edit';

function IconButtonExample({ theme }: { theme: ProductTheme }) {
  const [state, setState] = useState<ButtonPlaygroundState>('default');
  const [placement, setPlacement] = useState<TooltipPlacement>('auto');
  const [open, setOpen] = useState(false);
  const statePreview = getButtonStatePreview(state);
  const propsText = [
    `label="${label}"`,
    ...(statePreview.className
      ? [`className="${statePreview.className}"`]
      : []),
    ...(statePreview.disabled ? ['disabled'] : []),
    ...(statePreview.loading ? ['loading'] : []),
    `tooltip={{ placement: "${placement}", open, onOpenChange: setOpen }}`,
  ].join(' ');

  return (
    <Playground
      layout="centered"
      label="Interactive Icon Button Example"
      theme={theme}
      preview={
        <IconButton
          label={label}
          disabled={statePreview.disabled}
          loading={statePreview.loading}
          className={statePreview.className}
          tooltip={{ placement, open, onOpenChange: setOpen }}>
          <Icon icon={Pencil} />
        </IconButton>
      }
      inspector={
        <>
          <ButtonStateControl
            contract={buttonIconContract}
            value={state}
            onChange={setState}
          />
          <SegmentedControl
            legend="Tooltip Placement"
            options={tooltipPlacements}
            value={placement}
            onChange={(nextPlacement) => {
              setPlacement(nextPlacement);
              setOpen(true);
            }}
          />
        </>
      }
      code={createCodeSample(
        'IconButton',
        propsText,
        statePreview.comment,
        '<Icon icon={Pencil} />',
      )}
    />
  );
}

const iconButtonExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  accessibility: buttonIconContract.a11y.join(' '),
  stateCoverage: {
    controls: [
      {
        legend: 'State',
        options: [
          'default',
          'hover',
          'focusVisible',
          'active',
          'disabled',
          'loading',
        ],
      },
    ],
  },
  Example: IconButtonExample,
};

export default iconButtonExample;
