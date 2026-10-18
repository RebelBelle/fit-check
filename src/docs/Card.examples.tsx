/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Card } from '../components/Card';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type CardActions = 'no' | 'yes';
const actionsOptions: CardActions[] = ['no', 'yes'];
const noop = () => {};

function CardExample({ theme }: { theme: ProductTheme }) {
  const [actions, setActions] = useState<CardActions>('no');
  const propsText =
    actions === 'yes' ? 'onCancel={handleCancel} onSave={handleSave}' : '';
  const body = 'Your card content goes here.';

  return (
    <Playground
      label="Interactive Card example"
      theme={theme}
      preview={
        <Card
          onCancel={actions === 'yes' ? noop : undefined}
          onSave={actions === 'yes' ? noop : undefined}>
          {body}
        </Card>
      }
      inspector={
        <SegmentedControl legend="Actions" options={actionsOptions}
      value={actions} onChange={setActions} />
      }
      code={{
        component: 'Card',
        props: propsText,
        children: body,
      }}
    />
  );
}

const cardExample: ExampleModule = {
  title: 'Card',
  description: 'A container for grouping related content and controls.',
  accessibility: 'Cards should be clearly labeled and provide a logical structure for screen reader users.',
  Example: CardExample,
};

export default cardExample;
