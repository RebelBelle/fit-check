/* eslint-disable react-refresh/only-export-components -- Example modules export a component together with metadata for the Vite glob registry. */
import { Copy, FilePenLine, Trash2 } from 'lucide-react';
import { Icon } from '../icon';
import { Avatar } from '../avatar';
import { Badge } from '../badge';
import cardContractData from './Card.contract.json';
import { Card, CardImage } from './index';
import { Dropdown, type DropdownItem } from '../dropdown';
import { validateComponentContract } from '../contracts.types';
import {
  ContractPlayground,
  contractStateCoverage,
  type ContractPlaygroundOptions,
} from '../../docs/ContractPlayground';
import type { ProductTheme } from '../../theming/types';
import type { ExampleModule } from '../../docs/types';

const cardContract = validateComponentContract(cardContractData);

const noop = () => {};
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

// A horizontal card shows a profile: an avatar as media and a name as title.
const isHorizontal = (values: Readonly<Record<string, unknown>>) =>
  values.orientation === 'horizontal';

const playground: ContractPlaygroundOptions = {
  // The docs page heading is an h1, so the card title sits at h2.
  values: { headingLevel: 2 },
  choices: {
    eyebrow: {
      text: 'Category',
      badge: <Badge variant="accent">Featured</Badge>,
      none: undefined,
    },
  },
  contentStates: {
    withMedia: {
      legend: 'Image',
      props: (values) => ({
        image: isHorizontal(values) ? (
          <Avatar name={profileName} size="lg" />
        ) : (
          <CardImage />
        ),
      }),
    },
    withTitle: {
      legend: 'Title',
      props: (values) => ({
        title: isHorizontal(values) ? profileName : 'Title',
      }),
    },
    titleActionsOnly: {
      legend: 'Title Actions',
      // Naming the menu after the card keeps repeated cards distinguishable.
      props: (values) => ({
        titleActions: (
          <Dropdown
            items={titleActionItems}
            label={`${isHorizontal(values) ? profileName : 'Title'} Actions`}
            trigger="icon"
          />
        ),
      }),
    },
    withFooterActions: {
      legend: 'Footer Actions',
      props: { onCancel: noop, onSave: noop },
      when: (values) => !isHorizontal(values),
    },
  },
};

function CardExample({ theme }: { theme: ProductTheme }) {
  return (
    <ContractPlayground
      contract={cardContract}
      theme={theme}
      {...playground}
      render={(props) => (
        <Card {...props}>
          {isHorizontal(props) ? (
            <p className="card-email">{profileEmail}</p>
          ) : (
            body
          )}
        </Card>
      )}>
      {(values) =>
        isHorizontal(values)
          ? `<p className="card-email">${profileEmail}</p>`
          : body
      }
    </ContractPlayground>
  );
}

const cardExample: ExampleModule = {
  title: cardContract.name,
  description: cardContract.purpose,
  stateCoverage: contractStateCoverage(cardContract, playground),
  Example: CardExample,
};

export default cardExample;
