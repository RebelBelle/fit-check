import { useEffect, useState } from 'react';
import { Logo } from './core/Logo';
import { buttonContract } from './components/Button.contract';
import type { ExampleModule } from './docs/types';
import { PlaygroundResetContext } from './docs/Playground';
import {
  getProductThemeLabel,
  productThemes,
  type ProductTheme,
} from './theming/types';
import './App.scss';

const examples = Object.entries(
  import.meta.glob<ExampleModule>('./docs/*.examples.tsx', {
    eager: true,
    import: 'default',
  }),
)
  .map(([path, example]) => ({
    ...example,
    slug: path.split('/').pop()!.replace('.examples.tsx', '').toLowerCase(),
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

const navigationEntries = examples
  .reduce<{ label: string; grouped: boolean; examples: typeof examples }[]>(
    (entries, example) => {
      const grouped = Boolean(example.group);
      const label = example.group ?? example.title;
      const existing = entries.find(
        (entry) => entry.label === label && entry.grouped === grouped,
      );

      if (existing) {
        existing.examples.push(example);
      } else {
        entries.push({ label, grouped, examples: [example] });
      }
      return entries;
    },
    [],
  )
  .map((entry) => ({
    ...entry,
    examples: entry.examples.toSorted((a, b) => a.title.localeCompare(b.title)),
  }))
  .toSorted((a, b) => a.label.localeCompare(b.label));

let navigationCount = 0;
const navigation = navigationEntries.map((entry) => ({
  ...entry,
  examples: entry.examples.map((example) => ({
    example,
    number: ++navigationCount,
  })),
}));

const readHash = () => window.location.hash.slice(1);
const brandName = 'Fit Check';

function App() {
  const [theme, setTheme] = useState<ProductTheme>(productThemes[0]);
  const [slug, setSlug] = useState(readHash);
  const [exampleReset, setExampleReset] = useState(0);

  useEffect(() => {
    document.title = `${brandName} · Component Workbench`;

    const onHashChange = () => {
      const next = readHash();
      if (examples.some((example) => example.slug === next)) {
        setSlug(next);
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const active =
    examples.find((example) => example.slug === slug) ?? examples[0];
  const accessibilityNotes =
    active.slug === 'button'
      ? buttonContract.a11y
      : active.accessibility
        ? [active.accessibility]
        : [];
  const renderNavLink = ({
    example,
    number,
  }: (typeof navigation)[number]['examples'][number]) => (
    <a
      key={example.slug}
      className={example === active ? 'nav-link nav-link-active' : 'nav-link'}
      href={`#${example.slug}`}
      aria-current={example === active ? 'page' : undefined}>
      <span className="nav-symbol" aria-hidden="true"></span>
      {example.title}
      <span className="nav-count">{String(number).padStart(2, '0')}</span>
    </a>
  );

  return (
    <div className="app-shell" id="top">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="topbar">
        <a className="brand-logo" href="#top" aria-label={`${brandName} home`}>
          <Logo title={brandName} />
        </a>
        <div className="topbar-actions">
          <label className="theme-control">
            <span className="theme-control-label">Theme Picker</span>
            <select
              aria-label="Choose product theme"
              value={theme}
              onChange={(event) =>
                setTheme(event.currentTarget.value as ProductTheme)
              }>
              {productThemes.map((productTheme) => (
                <option key={productTheme} value={productTheme}>
                  {getProductThemeLabel(productTheme)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="workbench">
        <aside className="sidebar" aria-label="Documentation navigation">
          <div className="sidebar-theme-indicator" aria-live="polite">
            <span className="sidebar-eyebrow">Theme</span>
            <strong>{getProductThemeLabel(theme)}</strong>
          </div>
          <div className="sidebar-topline">
            <span className="sidebar-eyebrow">Components</span>
          </div>
          <nav className="side-nav" aria-label="Components">
            <ul className="side-nav-list">
              {navigation.map((entry) => (
                <li
                  key={`${entry.grouped ? 'group' : 'component'}-${entry.label}`}>
                  {entry.grouped ? (
                    <>
                      <span className="nav-item">
                        <span className="nav-symbol" aria-hidden="true"></span>
                        {entry.label}
                      </span>
                      <ul className="nav-sublist">
                        {entry.examples.map((item) => (
                          <li key={item.example.slug}>{renderNavLink(item)}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    renderNavLink(entry.examples[0])
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main id="main-content" className="main-content" tabIndex={-1}>
          <div className="page-container">
            {active ? (
              <>
                <div className="breadcrumbs">
                  Components <span aria-hidden="true">/</span> {active.title}
                </div>
                <section id={active.slug} className="page-heading">
                  <div>
                    <h1>{active.title}</h1>
                    <p className="component-purpose">{active.description}</p>
                  </div>
                </section>
                <PlaygroundResetContext
                  value={() => setExampleReset((value) => value + 1)}>
                  <section
                    className="component-section"
                    aria-labelledby={`${active.slug}-section`}>
                    <active.Example
                      key={`${active.slug}-${exampleReset}`}
                      theme={theme}
                    />
                  </section>
                </PlaygroundResetContext>
                <section
                  className="accessibility-note"
                  aria-labelledby={`${active.slug}-accessibility`}>
                  <div>
                    <h2 id={`${active.slug}-accessibility`}>Accessibility</h2>
                  </div>
                  <p>{accessibilityNotes.join(' ')}</p>
                </section>
              </>
            ) : (
              <p className="missing-example">
                Add a `*.examples.tsx` file to register a live example.
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
