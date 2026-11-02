/* eslint-disable react-refresh/only-export-components -- Example modules export metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { IconButton } from '../components/Button';
import buttonIconContractData from '../components/ButtonIcon.contract.json';
import type { TooltipPlacement } from '../components/Tooltip';
import { validateComponentContract } from '../components/contracts.types';
import { createCodeSample, Playground } from './Playground';
import { ButtonStateControl, SegmentedControl } from './SegmentedControl';
import { getButtonStatePreview, type ButtonPlaygroundState } from './states';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const buttonIconContract = validateComponentContract(buttonIconContractData);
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
      label="Interactive Icon Button example"
      theme={theme}
      preview={
        <IconButton
          label={label}
          disabled={statePreview.disabled}
          loading={statePreview.loading}
          className={statePreview.className}
          tooltip={{ placement, open, onOpenChange: setOpen }}>
          <Pencil aria-hidden="true" />
        </IconButton>
      }
      inspector={
        <>
          <ButtonStateControl value={state} onChange={setState} />
          <SegmentedControl
            legend="Tooltip Placement"
            options={['auto', 'top', 'bottom', 'left', 'right'] as const}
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
        '<Pencil aria-hidden="true" />',
      )}
    />
  );
}

const iconButtonExample: ExampleModule = {
  title: buttonIconContract.name,
  description: buttonIconContract.purpose,
  accessibility: buttonIconContract.a11y.join(' '),
  Example: IconButtonExample,
};

export default iconButtonExample;
