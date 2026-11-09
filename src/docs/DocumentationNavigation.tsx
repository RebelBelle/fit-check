import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ProductTheme } from '../theming/types';
import type { ExampleModule } from './types';

export type RegisteredExample = ExampleModule & { slug: string };

type NavigationSection = {
  label: string;
  count: number;
  entries: {
    label: string;
    grouped: boolean;
    examples: RegisteredExample[];
  }[];
};

function buildNavigationSections(
  examples: RegisteredExample[],
): NavigationSection[] {
  const navigationEntries = examples
    .reduce<NavigationSection['entries']>((entries, example) => {
      const grouped = Boolean(example.group);
      const label = example.group ?? example.title;
      const existing = entries.find(
        (entry) => entry.label === label && entry.grouped === grouped,
      );

      if (existing) existing.examples.push(example);
      else entries.push({ label, grouped, examples: [example] });
      return entries;
    }, [])
    .map((entry) => ({
      ...entry,
      examples: entry.examples.toSorted((a, b) =>
        a.title.localeCompare(b.title),
      ),
    }))
    .toSorted((a, b) => a.label.localeCompare(b.label));

  return (
    [
      { category: 'foundation', label: 'Foundations' },
      { category: 'primitive', label: 'Primitives' },
      { category: 'component', label: 'Components' },
    ] as const
  ).map(({ category, label }) => {
    const entries = navigationEntries.filter(
      (entry) => (entry.examples[0]?.category ?? 'component') === category,
    );

    return {
      label,
      count: entries.reduce((total, entry) => total + entry.examples.length, 0),
      entries,
    };
  });
}

export function DocumentationNavigation({
  examples,
  activeSlug,
}: {
  examples: RegisteredExample[];
  activeSlug: string;
  theme: ProductTheme;
}) {
  const sections = buildNavigationSections(examples);
  // On small screens the list collapses behind a toggle so content comes first.
  const [menuOpen, setMenuOpen] = useState(false);
  const activeTitle =
    examples.find((example) => example.slug === activeSlug)?.title ??
    'Overview';
  const renderNavLink = (example: RegisteredExample) => (
    <a
      key={example.slug}
      className={
        example.slug === activeSlug ? 'nav-link nav-link-active' : 'nav-link'
      }
      href={`#${example.slug}`}
      aria-current={example.slug === activeSlug ? 'page' : undefined}>
      <span className="nav-symbol" aria-hidden="true" />
      {example.title}
    </a>
  );

  return (
    <aside
      className={menuOpen ? 'sidebar sidebar-open' : 'sidebar'}
      aria-label="Documentation Navigation"
      onClick={(event) => {
        if ((event.target as Element).closest('a')) setMenuOpen(false);
      }}>
      <button
        aria-expanded={menuOpen}
        className="app-button sidebar-menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        type="button">
        Browse <span className="sidebar-menu-current">{activeTitle}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <a
        className={`nav-link${activeSlug === '' ? ' nav-link-active' : ''}`}
        href="#"
        aria-current={activeSlug === '' ? 'page' : undefined}>
        Overview
      </a>
      {sections.map((section) => (
        <div className="sidebar-nav-group" key={section.label}>
          <div className="nav-item sidebar-topline">
            {section.label}
            <span className="nav-count">
              {String(section.count).padStart(2, '0')}
            </span>
          </div>
          <nav className="side-nav" aria-label={section.label}>
            <ul className="side-nav-list">
              {section.entries.map((entry) => {
                // A grouped example titled like its group becomes the group's own link.
                const groupExample = entry.grouped
                  ? entry.examples.find(
                      (example) => example.title === entry.label,
                    )
                  : undefined;

                return (
                  <li
                    key={`${entry.grouped ? 'group' : 'component'}-${entry.label}`}>
                    {entry.grouped ? (
                      <>
                        {groupExample ? (
                          renderNavLink(groupExample)
                        ) : (
                          <span className="nav-item">
                            <span className="nav-symbol" aria-hidden="true" />
                            {entry.label}
                          </span>
                        )}
                        <ul className="nav-sublist">
                          {entry.examples
                            .filter((example) => example !== groupExample)
                            .map((example) => (
                              <li key={example.slug}>
                                {renderNavLink(example)}
                              </li>
                            ))}
                        </ul>
                      </>
                    ) : (
                      renderNavLink(entry.examples[0])
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ))}
    </aside>
  );
}
