import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Logo } from './core/Logo';
import { componentContractsByExampleSlug } from './docs/componentContracts';
import { DocumentationNavigation } from './docs/DocumentationNavigation';
import { OverviewPage } from './docs/OverviewPage';
import { requirementsById } from './docs/requirements';
import type { ExampleModule } from './docs/types';
import {
  PlaygroundResetContext,
  PlaygroundUsageTargetContext,
} from './docs/Playground';
import {
  getProductThemeLabel,
  productThemes,
  type ProductTheme,
} from './theming/types';
import './App.scss';

function highlightJsonLine(line: string) {
  const parts = line.split(
    /("(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b|[{}[\],:])/g,
  );

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('"')) {
      const isKey = parts.slice(index + 1).find((nextPart) => nextPart.trim());

      return (
        <span
          className={isKey === ':' ? 'code-attribute' : 'code-string'}
          key={index}>
          {part}
        </span>
      );
    }

    if (/^-?\d/.test(part)) {
      return (
        <span className="code-number" key={index}>
          {part}
        </span>
      );
    }

    if (/^(true|false|null)$/.test(part)) {
      return (
        <span className="code-component" key={index}>
          {part}
        </span>
      );
    }

    if (/^[{}[\],:]$/.test(part)) {
      return (
        <span className="code-muted" key={index}>
          {part}
        </span>
      );
    }

    return part;
  });
}

const examples = Object.entries(
  import.meta.glob<ExampleModule>('./components/**/*.examples.tsx', {
    eager: true,
    import: 'default',
  }),
)
  .map(([path, example]) => ({
    ...example,
    slug: path.split('/').pop()!.replace('.examples.tsx', '').toLowerCase(),
  }))
  .sort((a, b) => a.title.localeCompare(b.title));
const readHash = () => window.location.hash.slice(1);
const brandName = 'Fit Check';
type CodePanelTab = 'json' | 'usage';

type AppDropdownOption<Value extends string> = {
  label: string;
  value: Value;
};

function AppDropdown<Value extends string>({
  ariaLabel,
  onChange,
  options,
  value,
}: {
  ariaLabel: string;
  onChange: (value: Value) => void;
  options: readonly AppDropdownOption<Value>[];
  value: Value;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  );
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [open]);

  const openAtSelectedOption = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number | undefined;

    if (event.key === 'ArrowDown') {
      nextIndex = (activeIndex + 1) % options.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (activeIndex - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      className="app-dropdown"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      ref={rootRef}>
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${ariaLabel}: ${selectedOption?.label ?? ''}`}
        aria-controls={open ? 'theme-picker-options' : undefined}
        className="app-button app-dropdown-trigger"
        onClick={() => (open ? setOpen(false) : openAtSelectedOption())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            openAtSelectedOption();
          }
        }}
        ref={triggerRef}
        type="button">
        <span>{selectedOption?.label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div
          aria-label={`${ariaLabel} options`}
          className="app-dropdown-menu"
          id="theme-picker-options"
          onKeyDown={handleMenuKeyDown}
          role="menu">
          {options.map((option, index) => (
            <button
              aria-checked={option.value === value}
              className="app-dropdown-option"
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              role="menuitemradio"
              tabIndex={index === activeIndex ? 0 : -1}
              type="button">
              <span>{option.label}</span>
              {option.value === value && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Requirement text is Markdown; render its `code` spans as code.
const withInlineCode = (text: string) =>
  text
    .split('`')
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part));

function App() {
  const [theme, setTheme] = useState<ProductTheme>(productThemes[0]);
  const [slug, setSlug] = useState(readHash);
  const [exampleReset, setExampleReset] = useState(0);
  const [contractPanelOpen, setContractPanelOpen] = useState(false);
  const [contractPanelMounted, setContractPanelMounted] = useState(false);
  const [contractPanelRendered, setContractPanelRendered] = useState(false);
  const [codePanelTab, setCodePanelTab] = useState<CodePanelTab>('json');
  const [usagePanelTarget, setUsagePanelTarget] =
    useState<HTMLDivElement | null>(null);
  const codeTabRefs = useRef<Record<CodePanelTab, HTMLButtonElement | null>>({
    json: null,
    usage: null,
  });

  useEffect(() => {
    document.title = `${brandName} · Component Workbench`;

    const onHashChange = () => {
      const next = readHash();
      if (next === '' || examples.some((example) => example.slug === next)) {
        setSlug(next);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const active =
    examples.find((example) => example.slug === slug) ?? examples[0];
  const activeNavigationSection =
    active.category === 'primitive' ? 'Primitives' : 'Components';
  const isOverview = slug === '';
  const activeContract = isOverview
    ? null
    : (componentContractsByExampleSlug[active.slug] ?? null);
  const activeContractJson = activeContract
    ? JSON.stringify(activeContract, null, 2)
    : '';
  const isContractPage = activeContract !== null;
  const workbenchClassName =
    isContractPage && contractPanelMounted
      ? contractPanelOpen
        ? 'workbench workbench-contract-open'
        : 'workbench workbench-contract-closing'
      : 'workbench';
  const accessibilityNotes = activeContract
    ? activeContract.a11y
    : active.accessibility
      ? [active.accessibility]
      : [];
  const handleCodeTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentTab: CodePanelTab,
  ) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    const nextTab = currentTab === 'json' ? 'usage' : 'json';
    setCodePanelTab(nextTab);
    codeTabRefs.current[nextTab]?.focus();
  };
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
          <div className="theme-control">
            <span className="theme-control-label">Theme Picker</span>
            <AppDropdown
              ariaLabel="Choose Product Theme"
              value={theme}
              onChange={setTheme}
              options={productThemes.map((productTheme) => ({
                value: productTheme,
                label: getProductThemeLabel(productTheme),
              }))}
            />
          </div>
        </div>
      </header>

      <div className={workbenchClassName}>
        <DocumentationNavigation
          activeSlug={isOverview ? '' : active.slug}
          examples={examples}
          theme={theme}
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          {isOverview ? (
            <OverviewPage examples={examples} theme={theme} />
          ) : (
            <>
              <div className="page-intro">
                <div className="breadcrumbs">
                  {activeNavigationSection} <span aria-hidden="true">/</span>{' '}
                  {active.title}
                </div>
                {isContractPage && (
                  <button
                    aria-controls="component-code-panel"
                    aria-expanded={contractPanelOpen}
                    className="app-button contract-toggle"
                    onClick={() => {
                      if (contractPanelOpen) {
                        setContractPanelOpen(false);
                      } else {
                        setCodePanelTab('json');
                        setContractPanelMounted(true);
                        setContractPanelRendered(true);
                        setContractPanelOpen(true);
                      }
                    }}
                    type="button">
                    {contractPanelOpen ? 'Hide Code' : 'Show Code'}
                  </button>
                )}
              </div>
              <section id={active.slug} className="page-heading">
                <h1>{active.title}</h1>
                <p className="component-purpose">{active.description}</p>
              </section>
              <div className="page-content">
                <PlaygroundUsageTargetContext value={usagePanelTarget}>
                  <PlaygroundResetContext
                    value={() => setExampleReset((value) => value + 1)}>
                    <section
                      className="page-section"
                      aria-label={`${active.title} example`}>
                      {active.Example ? (
                        <active.Example
                          key={`${active.slug}-${exampleReset}`}
                          theme={theme}
                        />
                      ) : (
                        <p className="missing-example">
                          Add a `*.examples.tsx` file to register a live
                          example.
                        </p>
                      )}
                    </section>
                  </PlaygroundResetContext>
                </PlaygroundUsageTargetContext>
                <section
                  className="page-section"
                  aria-labelledby={`${active.slug}-accessibility`}>
                  <div
                    id={`${active.slug}-accessibility`}
                    className="section-kicker">
                    Accessibility
                  </div>
                  <p>{accessibilityNotes.join(' ')}</p>
                  {activeContract?.requirements?.length ? (
                    <div className="requirements">
                      <h2
                        className="requirements-title"
                        id={`${active.slug}-requirements`}>
                        Requirements
                      </h2>
                      <ul
                        aria-labelledby={`${active.slug}-requirements`}
                        className="requirements-list">
                        {activeContract.requirements.map((id) => {
                          const rule = requirementsById.get(id);
                          return rule ? (
                            <li className="requirement" key={id}>
                              <span className="requirement-meta">
                                {rule.id} · {rule.level}
                              </span>
                              <strong>{rule.title}</strong>
                              <span>{withInlineCode(rule.statement)}</span>
                              <span className="requirement-check">
                                Checked by: {withInlineCode(rule.checkedBy)}
                              </span>
                            </li>
                          ) : null;
                        })}
                      </ul>
                    </div>
                  ) : null}
                </section>
              </div>
            </>
          )}
        </main>
        {activeContract && contractPanelRendered && (
          <aside
            aria-label="Component Code"
            aria-hidden={!contractPanelOpen}
            className={`contract-panel ${contractPanelOpen ? 'animate-expand' : 'animate-expand animate-expand-reverse'}`}
            id="component-code-panel"
            inert={!contractPanelOpen}
            onAnimationEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                !contractPanelOpen &&
                event.animationName === 'soft-collapse'
              ) {
                setContractPanelRendered(false);
              }
            }}>
            <div
              aria-label="Component Code Views"
              className="contract-tabs"
              role="tablist">
              <button
                aria-controls="component-json-panel"
                aria-selected={codePanelTab === 'json'}
                className={
                  codePanelTab === 'json'
                    ? 'contract-tab contract-tab-active'
                    : 'contract-tab'
                }
                id="component-json-tab"
                onClick={() => setCodePanelTab('json')}
                onKeyDown={(event) => handleCodeTabKeyDown(event, 'json')}
                ref={(element) => {
                  codeTabRefs.current.json = element;
                }}
                role="tab"
                tabIndex={codePanelTab === 'json' ? 0 : -1}
                type="button">
                JSON
              </button>
              <button
                aria-controls="component-usage-panel"
                aria-selected={codePanelTab === 'usage'}
                className={
                  codePanelTab === 'usage'
                    ? 'contract-tab contract-tab-active'
                    : 'contract-tab'
                }
                id="component-usage-tab"
                onClick={() => setCodePanelTab('usage')}
                onKeyDown={(event) => handleCodeTabKeyDown(event, 'usage')}
                ref={(element) => {
                  codeTabRefs.current.usage = element;
                }}
                role="tab"
                tabIndex={codePanelTab === 'usage' ? 0 : -1}
                type="button">
                Usage
              </button>
            </div>
            <div
              aria-labelledby="component-json-tab"
              className="contract-tab-panel"
              hidden={codePanelTab !== 'json'}
              id="component-json-panel"
              role="tabpanel"
              tabIndex={0}>
              <div className="code-panel contract-json-card">
                <div className="code-heading">
                  <span>
                    <span className="code-mark" aria-hidden="true">
                      ⌘
                    </span>{' '}
                    Contract
                  </span>
                  <span className="code-language">JSON</span>
                </div>
                <pre>
                  <code>
                    {activeContractJson
                      .split('\n')
                      .map((line, index, lines) => (
                        <span key={index}>
                          {highlightJsonLine(line)}
                          {index < lines.length - 1 ? '\n' : ''}
                        </span>
                      ))}
                  </code>
                </pre>
              </div>
            </div>
            <div
              aria-labelledby="component-usage-tab"
              className="contract-tab-panel"
              hidden={codePanelTab !== 'usage'}
              id="component-usage-panel"
              role="tabpanel"
              tabIndex={0}>
              <div
                className="contract-usage-target"
                ref={setUsagePanelTarget}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
