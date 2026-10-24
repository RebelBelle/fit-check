/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { IconButton } from '../components/Button';
import type { TooltipPlacement } from '../components/Tooltip';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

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
  title: 'Tooltip',
  description:
    "A small text label that explains a control's purpose, especially for icon-only buttons, on hover or keyboard focus.",
  accessibility:
    'Tooltip content is associated with its trigger for screen readers and appears on keyboard focus as well as pointer hover. Reduced-motion preferences disable its entrance animation.',
  Example: TooltipExample,
};

export default tooltipExample;
