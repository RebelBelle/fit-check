import { Grid } from '../components/grid';
import type { ProductTheme } from '../theming/types';
import { ProductThemeScope } from '../theming/ProductThemeScope';
import type { RegisteredExample } from './DocumentationNavigation';

export function OverviewPage({
  examples,
  theme,
}: {
  examples: RegisteredExample[];
  theme: ProductTheme;
}) {
  return (
    <ProductThemeScope className="overview-theme-scope" theme={theme}>
      <div className="overview-page">
        <header className="overview-header">
          <div className="breadcrumbs">
            Fit Check <span aria-hidden="true">/</span> Overview
          </div>
          <h1>Overview</h1>
          <p>
            Explore the components and layout primitives used across the system.
          </p>
        </header>

        <section aria-labelledby="overview-components-heading">
          <div className="overview-section-heading">
            <h2 id="overview-components-heading">Components</h2>
            <span>{examples.length} examples</span>
          </div>
          <Grid
            className="overview-component-grid"
            columns={{ base: 1, tablet: 2, desktop: 3 }}
            gap="md">
            {examples.map((example) => (
              <a
                className="overview-component-link"
                href={`#${example.slug}`}
                key={example.slug}>
                <strong>{example.title}</strong>
                <span>{example.description}</span>
              </a>
            ))}
          </Grid>
        </section>
      </div>
    </ProductThemeScope>
  );
}
