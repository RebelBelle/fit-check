import { Grid } from '../components/grid';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { RegisteredExample } from './DocumentationNavigation';

const sections = [
  { category: 'primitive', label: 'Primitives' },
  { category: 'component', label: 'Components' },
] as const;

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
        <p className="component-purpose">
          Explore the components and layout primitives used across the system.
        </p>
      </section>
      <div className="page-content">
        {sections.map(({ category, label }) => (
          <section
            className="component-section"
            aria-labelledby={`overview-${category}`}
            key={category}>
            <h2 className="section-kicker" id={`overview-${category}`}>
              {label}
            </h2>
            <ProductThemeScope className="overview-panel" theme={theme}>
              <Grid columns={{ base: 1, tablet: 2, desktop: 3 }} gap="md">
                {examples
                  .filter(
                    (example) => (example.category ?? 'component') === category,
                  )
                  .map((example) => (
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
