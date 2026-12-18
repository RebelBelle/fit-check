import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus, Search, X } from 'lucide-react';
import type { ProductTheme } from '../theming/types';
import { exampleCategories, type ExampleModule } from './types';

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

  return exampleCategories.map(({ category, label }) => {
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
  // On small screens the list collapses behind a toggle so content comes first.
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = query.trim().toLowerCase();
  // A page matches on its own title or its group's name, so "button" also finds Button (icon-only).
  const sections = buildNavigationSections(
    normalizedQuery
      ? examples.filter((example) =>
          [example.title, example.group ?? ''].some((name) =>
            name.toLowerCase().includes(normalizedQuery),
          ),
        )
      : examples,
  ).filter((section) => section.count > 0 || !normalizedQuery);

  // "/" jumps to search from anywhere except another text field.
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        target.isContentEditable ||
        target.closest('input, textarea, select')
      )
        return;
      event.preventDefault();
      setMenuOpen(true);
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);
  const activeTitle =
    activeSlug === 'new-component'
      ? 'New Component'
      : (examples.find((example) => example.slug === activeSlug)?.title ??
        'Overview');
  const renderNavLink = (example: RegisteredExample) => (
    <a
      key={example.slug}
      className={
        example.slug === activeSlug ? 'nav-link nav-link-active' : 'nav-link'
      }
      href={`#${example.slug}`}
      aria-current={example.slug === activeSlug ? 'page' : undefined}>
      {example.title}
      <span className="nav-symbol" aria-hidden="true" />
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
        className="btn sidebar-menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        type="button">
        Browse <span className="sidebar-menu-current">{activeTitle}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div className="sidebar-search" role="search">
        <Search aria-hidden="true" className="sidebar-search-icon" />
        <input
          ref={searchRef}
          aria-label="Search Navigation"
          autoComplete="off"
          className="sidebar-search-input"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setQuery('');
          }}
          placeholder="Search"
          spellCheck={false}
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="Clear Search"
            className="btn btn-icon btn-sm sidebar-search-clear"
            onClick={() => {
              setQuery('');
              searchRef.current?.focus();
            }}
            type="button">
            <X aria-hidden="true" strokeWidth={1.5} />
          </button>
        ) : (
          <kbd aria-hidden="true" className="sidebar-search-shortcut">
            /
          </kbd>
        )}
      </div>
      {import.meta.env.DEV && (
        <a
          aria-current={activeSlug === 'new-component' ? 'page' : undefined}
          className="btn sidebar-new-component"
          href="#new-component">
          <Plus aria-hidden="true" />
          New Component
        </a>
      )}
      <div className="sidebar-links">
        {normalizedQuery ? null : (
          <a
            className={`nav-link${activeSlug === '' ? ' nav-link-active' : ''}`}
            href="#"
            aria-current={activeSlug === '' ? 'page' : undefined}>
            Overview
            <span className="nav-symbol" aria-hidden="true" />
          </a>
        )}
        {normalizedQuery && sections.length === 0 ? (
          <p className="sidebar-search-empty" role="status">
            No matches for “{query.trim()}”
          </p>
        ) : null}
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
                            <span className="nav-item">{entry.label}</span>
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
      </div>
    </aside>
  );
}
