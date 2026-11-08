/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Icon } from './index';
import iconContractData from './Icon.contract.json';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const iconContract = validateComponentContract(iconContractData);

type IconSize = 'sm' | 'md' | 'lg';
type IconState = 'decorative' | 'labelled';
const iconSizes = getContractVariantOptions<IconSize>(iconContract, 'size');
const iconStates: IconState[] = ['decorative', 'labelled'];
const iconName = 'Bell';
const labelText = 'Notifications';

function IconExample({ theme }: { theme: ProductTheme }) {
  const [size, setSize] = useState<IconSize>('md');
  const [state, setState] = useState<IconState>('decorative');
  const label = state === 'labelled' ? labelText : undefined;

  const propsText = [
    `icon={${iconName}}`,
    size !== 'md' && `size="${size}"`,
    label && `label="${label}"`,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Playground
      layout="centered"
      label="Interactive Icon Example"
      theme={theme}
      preview={<Icon icon={Bell} size={size} label={label} />}
      inspector={
        <>
          <SegmentedControl
            legend="Size"
            options={iconSizes}
            value={size}
            onChange={setSize}
          />
          <SegmentedControl
            legend="State"
            options={iconStates}
            value={state}
            onChange={setState}
          />
        </>
      }
      code={createCodeSample('Icon', propsText)}
    />
  );
}

const iconExample: ExampleModule = {
  title: iconContract.name,
  description: iconContract.purpose,
  stateCoverage: {
    controls: [{ legend: 'State', options: ['decorative', 'labelled'] }],
  },
  Example: IconExample,
};

export default iconExample;
