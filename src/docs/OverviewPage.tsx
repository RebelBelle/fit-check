import { Grid } from '../components/grid';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { RegisteredExample } from './DocumentationNavigation';
import { componentGroups } from './types';

// Foundations, then one section per component group, in navigation order.
const componentSections = (examples: RegisteredExample[]) =>
  componentGroups.map((group) => ({
    id: group.label.toLowerCase().replaceAll(' ', '-'),
    label: group.label,
    pages: examples.filter((example) => group.titles.includes(example.title)),
  }));

function OverviewPanel({
  pages,
  theme,
}: {
  pages: RegisteredExample[];
  theme: ProductTheme;
}) {
  return (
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
  );
}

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
        <section
          className="page-section"
          aria-labelledby="overview-foundations">
          <div className="overview-intro">
            <h2 id="overview-foundations">Foundations</h2>
            <p>
              The choices everything else inherits: color, type, and motion.
              Settle them once here, and no component has to make them up.
            </p>
          </div>
          <OverviewPanel
            pages={examples.filter(
              (example) => example.category === 'foundation',
            )}
            theme={theme}
          />
        </section>
        <section
          className="overview-components"
          aria-labelledby="overview-components">
          <div className="overview-intro">
            <h2 id="overview-components">Components</h2>
            <p>
              The building blocks, grouped by the job they do. Each one comes
              with a playground to try it and the rules it has to follow, so
              design and code can point at the same thing.
            </p>
          </div>
          {componentSections(examples).map(({ id, label, pages }) => (
            <section
              className="page-section"
              aria-labelledby={`overview-${id}`}
              key={id}>
              <h3 className="section-kicker" id={`overview-${id}`}>
                {label}
              </h3>
              <OverviewPanel pages={pages} theme={theme} />
            </section>
          ))}
        </section>
      </div>
    </>
  );
}
