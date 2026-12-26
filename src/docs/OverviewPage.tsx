import { AvatarGroup, Avatar } from '../components/avatar';
import { Button } from '../components/button';
import { Callout } from '../components/callout';
import { Card, CardImage } from '../components/card';
import { Checkbox } from '../components/checkbox';
import { Flex } from '../components/flex';
import { Grid } from '../components/grid';
import { Input } from '../components/input';
import { StatusIndicator } from '../components/status-indicator';
import { Switch } from '../components/switch';
import { Tabs } from '../components/tabs';
import { LogoTag } from '../core/Logo';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { RegisteredExample } from './DocumentationNavigation';
import { DriftingColumns } from './DriftingColumns';
import { componentGroups } from './types';

type OverviewLink = { label: string; slug: string };

const previewColumns = [
  <>
    <Flex gap="sm" wrap>
      <Button>Save Details</Button>
      <Button variant="outline">Preview</Button>
    </Flex>
    <Card image={<CardImage />} title="Project Summary">
      Three components updated this week.
    </Card>
    <Switch label="Email me weekly updates" />
    <Callout title="Contract Passed" variant="success">
      Props match the component.
    </Callout>
  </>,
  <>
    <Input label="Project Name" />
    <Flex wrap>
      <StatusIndicator variant="success">Passing</StatusIndicator>
      <StatusIndicator variant="warning">In review</StatusIndicator>
    </Flex>
    <Tabs
      items={['Design', 'Code', 'Rules'].map((label) => ({
        value: label,
        label,
        content: null,
      }))}
      label="Project Views"
    />
    <Flex alignItems="center">
      <AvatarGroup
        avatars={['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Kim Lee'].map(
          (name) => ({ name }),
        )}
        maxVisible={3}
      />
    </Flex>
    <Checkbox defaultChecked label="Keyboard works" />
    <Checkbox defaultChecked label="Focus is visible" />
    <Flex alignItems="center" gap="sm" wrap>
      <Button variant="secondary">Cancel</Button>
      <Button variant="danger">Remove</Button>
      <Avatar name="Fit Check" />
    </Flex>
  </>,
];

function OverviewSection({
  title,
  description,
  links,
}: {
  title: string;
  description: string;
  links: OverviewLink[];
}) {
  const headingId = `overview-${title.toLowerCase()}`;

  return (
    <section className="app-accent-block" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <p>{description}</p>
      <ul>
        {links.map(({ label, slug }) => (
          <li key={slug}>
            <a href={`#${slug}`}>{label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OverviewPage({
  examples,
  theme,
}: {
  examples: RegisteredExample[];
  theme: ProductTheme;
}) {
  const foundationLinks = examples
    .filter((example) => example.category === 'foundation')
    .map((example) => ({ label: example.title, slug: example.slug }));
  // A group has no page of its own, so it opens its first page.
  const componentLinks = componentGroups.map((group) => ({
    label: group.label,
    slug: examples.find((example) => example.title === group.titles[0])!.slug,
  }));

  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          Fit Check <span aria-hidden="true">/</span> Overview
        </div>
      </div>
      <section className="page-heading">
        <h1>Overview</h1>
      </section>
      <div className="page-content">
        <ProductThemeScope className="overview-scope" theme={theme}>
          <Grid
            className="overview-columns"
            columns={{ base: 1, desktop: [1, 1] }}>
            <Flex className="overview-text" direction="column">
              <div className="overview-hero">
                <div className="overview-headline">
                  <h2>
                    A design system built for people and coding agents alike.
                  </h2>
                  <LogoTag className="overview-tag" />
                </div>
                <p>
                  Every component has a contract for what it can do, rules for
                  what it must do, and checks that catch what doesn’t fit.
                  People and agents work from the same source.
                </p>
              </div>
              <OverviewSection
                title="Foundations"
                description="The choices everything else inherits: color, type, and motion. Settle them once here, and no component has to make them up."
                links={foundationLinks}
              />
              <OverviewSection
                title="Components"
                description="The building blocks, grouped by job. Each one comes with a playground to try it and the rules it has to follow, so design and code can point at the same thing."
                links={componentLinks}
              />
            </Flex>
            <DriftingColumns columns={previewColumns} />
          </Grid>
        </ProductThemeScope>
      </div>
    </>
  );
}
