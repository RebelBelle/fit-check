/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Copy, FilePenLine, Trash2 } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { Card, CardImage } from '../components/Card';
import { Dropdown, type DropdownItem } from '../components/Dropdown';
import { createCodeSample, Playground } from './Playground';
import { SegmentedControl } from './SegmentedControl';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

type Toggle = 'no' | 'yes';
type CardLayout = 'vertical' | 'horizontal';
type HorizontalMedia = 'avatar' | 'image';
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
const profileName = 'Darth Vader';
const profileEmail = 'blackturtleneck.boss@sith.org';
const profileEmailContent = `<p className="card-email">${profileEmail}</p>`;

function CardExample({ theme }: { theme: ProductTheme }) {
  const [layout, setLayout] = useState<CardLayout>('vertical');
  const [horizontalMedia, setHorizontalMedia] =
    useState<HorizontalMedia>('avatar');
  const [image, setImage] = useState<Toggle>('yes');
  const [title, setTitle] = useState<Toggle>('yes');
  const [titleActions, setTitleActions] = useState<Toggle>('yes');
  const [footerActions, setFooterActions] = useState<Toggle>('yes');

  const isHorizontal = layout === 'horizontal';
  const propsText = [
    isHorizontal && 'layout="horizontal"',
    isHorizontal
      ? horizontalMedia === 'avatar'
        ? `image={<Avatar name="${profileName}" size="md" />}`
        : 'image={<CardImage />}'
      : image === 'yes' && 'image={<CardImage />}',
    isHorizontal
      ? `title="${profileName}"`
      : title === 'yes' && `title="${titleText}"`,
    titleActions === 'yes' &&
      'titleActions={<Dropdown items={titleActionItems} trigger="icon" />}',
    !isHorizontal &&
      footerActions === 'yes' &&
      'onCancel={handleCancel} onSave={handleSave}',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Playground
      label="Interactive Card example"
      theme={theme}
      preview={
        <Card
          layout={layout}
          image={
            isHorizontal ? (
              horizontalMedia === 'avatar' ? (
                <Avatar name={profileName} size="lg" />
              ) : (
                <CardImage />
              )
            ) : image === 'yes' ? (
              <CardImage />
            ) : undefined
          }
          title={
            isHorizontal ? profileName : title === 'yes' ? titleText : undefined
          }
          titleActions={
            titleActions === 'yes' ? (
              <Dropdown trigger="icon" items={titleActionItems} />
            ) : undefined
          }
          onCancel={!isHorizontal && footerActions === 'yes' ? noop : undefined}
          onSave={!isHorizontal && footerActions === 'yes' ? noop : undefined}>
          {isHorizontal ? <p className="card-email">{profileEmail}</p> : body}
        </Card>
      }
      inspector={
        <>
          <SegmentedControl
            legend="Layout"
            options={['vertical', 'horizontal'] as const}
            value={layout}
            onChange={setLayout}
          />
          {!isHorizontal && (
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
            </>
          )}
          {isHorizontal && (
            <SegmentedControl
              legend="Media"
              options={['avatar', 'image'] as const}
              value={horizontalMedia}
              onChange={setHorizontalMedia}
            />
          )}
          <SegmentedControl
            legend="Title Actions"
            options={toggleOptions}
            value={titleActions}
            onChange={setTitleActions}
          />
          {!isHorizontal && (
            <SegmentedControl
              legend="Footer Actions"
              options={toggleOptions}
              value={footerActions}
              onChange={setFooterActions}
            />
          )}
        </>
      }
      code={createCodeSample(
        'Card',
        propsText,
        undefined,
        isHorizontal ? profileEmailContent : body,
      )}
    />
  );
}

const cardExample: ExampleModule = {
  title: 'Card',
  description:
    'A content container with vertical and horizontal layouts, optional media and title actions, and a footer for form actions.',
  accessibility:
    'Cards should be clearly labeled and provide a logical structure for screen reader users. The default image is decorative and hidden from assistive tech; when you pass a src, alt is required.',
  Example: CardExample,
};

export default cardExample;
