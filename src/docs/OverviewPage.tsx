import { Grid } from '../components/grid';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { RegisteredExample } from './DocumentationNavigation';
import { componentGroups } from './types';

// Foundations, then one section per component group, in navigation order.
const overviewSections = (examples: RegisteredExample[]) => [
  {
    id: 'foundation',
    label: 'Foundations',
    pages: examples.filter((example) => example.category === 'foundation'),
  },
  ...componentGroups.map((group) => ({
    id: group.label.toLowerCase().replaceAll(' ', '-'),
    label: group.label,
    pages: examples.filter((example) => group.titles.includes(example.title)),
  })),
];

export function OverviewPage({
  examples,
  theme,
}: {
  examples: RegisteredExample[];
  theme: ProductTheme;
}) {
  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          Fit Check <span aria-hidden="true">/</span> Overview
        </div>
      </div>
      <section className="page-heading">
        <h1>Overview</h1>
        <p className="page-description">
          Explore the foundations, layout, and UI components used across the
          system.
        </p>
      </section>
      <div className="page-content">
        {overviewSections(examples).map(({ id, label, pages }) => (
          <section
            className="page-section"
            aria-labelledby={`overview-${id}`}
            key={id}>
            <h2 className="section-kicker" id={`overview-${id}`}>
              {label}
            </h2>
            <ProductThemeScope className="overview-panel" theme={theme}>
              <Grid columns={{ base: 1, tablet: 2, desktop: 3 }} gap="md">
                {pages.map((example) => (
                  <a
                    className="overview-component-link"
                    href={`#${example.slug}`}
                    key={example.slug}>
                    <strong>{example.title}</strong>
                    <span>{example.description}</span>
                  </a>
                ))}
              </Grid>
            </ProductThemeScope>
          </section>
        ))}
      </div>
    </>
  );
}
