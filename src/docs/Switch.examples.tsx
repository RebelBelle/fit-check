/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Switch, type SwitchLabelPosition } from '../components/Switch';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import { useFormFieldControls } from './useFormFieldControls';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

const switchLabel = 'Email notifications';

function SwitchExample({ theme }: { theme: ProductTheme }) {
  const { size, state, sizeControl, stateControl, stateClass, stateComment } =
    useFormFieldControls();
  const [labelPosition, setLabelPosition] =
    useState<SwitchLabelPosition>('right');
  const disabled = state === 'disabled';
  const propsText = [
    'label={switchLabel}',
    `size="${size}"`,
    ...(labelPosition === 'left' ? ['labelPosition="left"'] : []),
    ...(disabled ? ['disabled'] : []),
  ].join(' ');

  return (
    <Playground
      label="Interactive Switch Example"
      theme={theme}
      preview={
        <Switch
          label={switchLabel}
          size={size}
          labelPosition={labelPosition}
          disabled={disabled}
          className={stateClass}
        />
      }
      inspector={
        <>
          <SegmentedControl
            legend="Label position"
            options={['right', 'left'] as const}
            value={labelPosition}
            onChange={setLabelPosition}
          />
          {sizeControl}
          {stateControl}
        </>
      }
      code={{
        component: 'Switch',
        props: propsText,
        comment: stateComment,
      }}
    />
  );
}

const switchExample: ExampleModule = {
  title: 'Switch',
  group: 'Form Fields',
  description:
    'A compact control for turning a setting on or off, with its label positioned beside the switch.',
  accessibility:
    'The switch uses a native checkbox with switch semantics and a visible label. It can be toggled with Space, and disabled switches remain unavailable to interaction.',
  Example: SwitchExample,
};

export default switchExample;
