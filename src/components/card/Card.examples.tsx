/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { useState } from 'react';
import { Copy, FilePenLine, Trash2 } from 'lucide-react';
import { Icon } from '../icon';
import { Avatar } from '../avatar';
import cardContractData from './Card.contract.json';
import { Card, CardImage } from './index';
import { Dropdown, type DropdownItem } from '../dropdown';
import { validateComponentContract } from '../contracts.types';
import { getContractVariantOptions } from '../../docs/contractOptions';
import { createCodeSample, Playground } from '../../docs/Playground';
import { SegmentedControl } from '../../docs/SegmentedControl';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const cardContract = validateComponentContract(cardContractData);

type Toggle = 'no' | 'yes';
type CardLayout = 'vertical' | 'horizontal';
type HorizontalMedia = 'avatar' | 'image';
const cardLayouts = getContractVariantOptions<CardLayout>(
  cardContract,
  'layout',
);
const toggleOptions: Toggle[] = ['no', 'yes'];
const noop = () => {};
const titleText = 'Title';
const titleActionItems: DropdownItem[] = [
  {
    label: 'Edit',
    icon: <Icon icon={FilePenLine} size="sm" />,
    onSelect: noop,
  },
  { label: 'Duplicate', icon: <Icon icon={Copy} size="sm" />, onSelect: noop },
  {
    label: 'Delete',
    icon: <Icon icon={Trash2} size="sm" />,
    onSelect: noop,
    variant: 'danger',
  },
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
      label="Interactive Card Example"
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
            options={cardLayouts}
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
  title: cardContract.name,
  description: cardContract.purpose,
  stateCoverage: {
    controls: [
      { legend: 'Image', options: ['no', 'yes'], states: ['withMedia'] },
      { legend: 'Title', options: ['no', 'yes'], states: ['withTitle'] },
      {
        legend: 'Title Actions',
        options: ['no', 'yes'],
        states: ['titleActionsOnly'],
      },
      {
        legend: 'Footer Actions',
        options: ['no', 'yes'],
        states: ['withFooterActions'],
      },
    ],
  },
  Example: CardExample,
};

export default cardExample;
