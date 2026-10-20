/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Copy, FilePenLine, Trash2 } from 'lucide-react';
import { Card, CardImage } from '../components/Card';
import { Dropdown, type DropdownItem } from '../components/Dropdown';
import { Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type Toggle = 'no' | 'yes';
const toggleOptions: Toggle[] = ['no', 'yes'];
const noop = () => {};
const titleText = 'Title';
const titleActionItems: DropdownItem[] = [
  { label: 'Edit', icon: <FilePenLine />, onSelect: noop },
  { label: 'Duplicate', icon: <Copy />, onSelect: noop },
  { label: 'Delete', icon: <Trash2 />, onSelect: noop, variant: 'danger' },
];
const body =
  'A card description is a concise overview of the functionality or context referenced in the title.';

function CardExample({ theme }: { theme: ProductTheme }) {
  const [image, setImage] = useState<Toggle>('yes');
  const [title, setTitle] = useState<Toggle>('yes');
  const [titleActions, setTitleActions] = useState<Toggle>('yes');
  const [footerActions, setFooterActions] = useState<Toggle>('yes');

  const propsText = [
    image === 'yes' && 'image={<CardImage />}',
    title === 'yes' && `title="${titleText}"`,
    titleActions === 'yes' &&
      'titleActions={<Dropdown items={titleActionItems} trigger="icon" />}',
    footerActions === 'yes' && 'onCancel={handleCancel} onSave={handleSave}',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Playground
      label="Interactive Card example"
      theme={theme}
      preview={
        <Card
          image={image === 'yes' ? <CardImage /> : undefined}
          title={title === 'yes' ? titleText : undefined}
          titleActions={
            titleActions === 'yes' ? (
              <Dropdown trigger="icon" items={titleActionItems} />
            ) : undefined
          }
          onCancel={footerActions === 'yes' ? noop : undefined}
          onSave={footerActions === 'yes' ? noop : undefined}>
          {body}
        </Card>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Image"
            options={toggleOptions}
            value={image}
            onChange={setImage}
          />
          <SegmentedControl
            legend="Title"
            options={toggleOptions}
            value={title}
            onChange={setTitle}
          />
          <SegmentedControl
            legend="Title actions"
            options={toggleOptions}
            value={titleActions}
            onChange={setTitleActions}
          />
          <SegmentedControl
            legend="Footer actions"
            options={toggleOptions}
            value={footerActions}
            onChange={setFooterActions}
          />
        </>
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
  description:
    'A container for grouping related content and controls, with optional image and title slots.',
  accessibility:
    'Cards should be clearly labeled and provide a logical structure for screen reader users. The default image is decorative and hidden from assistive tech; when you pass a src, alt is required.',
  Example: CardExample,
};

export default cardExample;
