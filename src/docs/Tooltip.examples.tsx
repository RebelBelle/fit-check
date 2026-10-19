/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '../components/Button';
import { Tooltip, type TooltipPlacement } from '../components/Tooltip';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

function TooltipExample({ theme }: { theme: ProductTheme }) {
  const label = 'Edit';
  const [placement, setPlacement] = useState<TooltipPlacement>('auto');
  const [open, setOpen] = useState(false);
  const propsText = [
    `content="${label}"`,
    ...(placement === 'auto' ? [] : [`placement="${placement}"`]),
    'open={open}',
    'onOpenChange={setOpen}',
  ].join(' ');

  return (
    <Playground
      label="Interactive Tooltip example"
      theme={theme}
      preview={
        <Tooltip
          content={label}
          placement={placement}
          open={open}
          onOpenChange={setOpen}>
          <Button
            aria-label={label}
            className="tooltip-example-trigger"
            variant="secondary">
            <Pencil aria-hidden="true" />
          </Button>
        </Tooltip>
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
      code={{
        component: 'Tooltip',
        props: propsText,
        children: `<Button aria-label="${label}"><Pencil aria-hidden="true" /></Button>`,
      }}
    />
  );
}

const tooltipExample: ExampleModule = {
  title: 'Tooltip',
  description:
    'A small text label that explains a control\'s purpose, especially for icon-only buttons, on hover or keyboard focus.',
  accessibility:
    'Tooltip content is associated with its trigger for screen readers and appears on keyboard focus as well as pointer hover. Reduced-motion preferences disable its entrance animation.',
  Example: TooltipExample,
};

export default tooltipExample;
