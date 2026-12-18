import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { ProductTheme } from '../theming/types';
import {
  componentGroupOf,
  componentGroups,
  exampleCategories,
  type ExampleModule,
} from './types';

export type RegisteredExample = ExampleModule & { slug: string };

type NavigationSection = {
  label: string;
  count: number;
  // Foundations list pages directly; Components list them in groups.
  pages: RegisteredExample[];
  groups: { label: string; examples: RegisteredExample[] }[];
};

function buildNavigationSections(
  examples: RegisteredExample[],
): NavigationSection[] {
  return exampleCategories.map(({ category, label }) => {
    const pages = examples
      .filter((example) => (example.category ?? 'component') === category)
      .toSorted((a, b) => a.title.localeCompare(b.title));
    const groups =
      category === 'component'
        ? componentGroups
            .map((group) => ({
              label: group.label,
              examples: pages.filter((page) =>
                group.titles.includes(page.title),
              ),
            }))
            .filter((group) => group.examples.length > 0)
        : [];

    return {
      label,
      count: pages.length,
      pages: groups.length > 0 ? [] : pages,
      groups,
    };
  });
}

const formatCount = (count: number) => String(count).padStart(2, '0');
const collapsedGroupsKey = 'fit-check-nav-collapsed';

function readCollapsedGroups() {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(collapsedGroupsKey) ?? '[]',
    );
    return new Set(Array.isArray(stored) ? stored.map(String) : []);
  } catch {
    return new Set<string>();
  }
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
  // A page matches on its own title or its group's name, so "forms" finds every form control.
  const sections = buildNavigationSections(
    normalizedQuery
      ? examples.filter((example) =>
          [example.title, componentGroupOf(example.title)?.label ?? ''].some(
            (name) => name.toLowerCase().includes(normalizedQuery),
          ),
        )
      : examples,
  ).filter((section) => section.count > 0 || !normalizedQuery);
  const activeGroup = componentGroupOf(
    examples.find((example) => example.slug === activeSlug)?.title ?? '',
  )?.label;
  const [collapsedGroups, setCollapsedGroups] = useState(() => {
    const stored = readCollapsedGroups();
    if (activeGroup) stored.delete(activeGroup);
    return stored;
  });
  const saveCollapsedGroups = (next: Set<string>) => {
    setCollapsedGroups(next);
    localStorage.setItem(collapsedGroupsKey, JSON.stringify([...next]));
  };
  // Opening a page opens its group, even one the reader collapsed earlier.
  const [openedForSlug, setOpenedForSlug] = useState(activeSlug);
  if (openedForSlug !== activeSlug) {
    setOpenedForSlug(activeSlug);
    if (activeGroup && collapsedGroups.has(activeGroup)) {
      const next = new Set(collapsedGroups);
      next.delete(activeGroup);
      setCollapsedGroups(next);
    }
  }
  const toggleGroup = (label: string) => {
    const next = new Set(collapsedGroups);
    if (!next.delete(label)) next.add(label);
    saveCollapsedGroups(next);
  };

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
      <div className="sidebar-links">
        {normalizedQuery ? null : (
          <a
            className={`nav-link nav-link-parent${activeSlug === '' ? ' nav-link-active' : ''}`}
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
              <span className="nav-count">{formatCount(section.count)}</span>
            </div>
            <nav className="side-nav" aria-label={section.label}>
              <ul className="side-nav-list">
                {section.pages.map((example) => (
                  <li key={example.slug}>{renderNavLink(example)}</li>
                ))}
                {section.groups.map((group) => {
                  // Search shows every group with a match open.
                  const open =
                    Boolean(normalizedQuery) ||
                    !collapsedGroups.has(group.label);
                  const listId = `nav-group-${group.label.toLowerCase().replaceAll(' ', '-')}`;

                  return (
                    <li key={group.label}>
                      <button
                        aria-controls={listId}
                        aria-expanded={open}
                        className="nav-item nav-group-toggle"
                        onClick={() => toggleGroup(group.label)}
                        type="button">
                        {group.label}
                        <span className="nav-count">
                          {formatCount(group.examples.length)}
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className="nav-group-chevron"
                        />
                      </button>
                      <ul className="nav-sublist" hidden={!open} id={listId}>
                        {group.examples.map((example) => (
                          <li key={example.slug}>{renderNavLink(example)}</li>
                        ))}
                      </ul>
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
