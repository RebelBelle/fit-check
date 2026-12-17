import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { Logo } from './core/Logo';
import { componentContractsByExampleSlug } from './docs/componentContracts';
import { DocumentationNavigation } from './docs/DocumentationNavigation';
import { JsonCode } from './docs/JsonCode';
import { ColorsPage, MotionPage, TypographyPage } from './docs/Foundations';
import { NewComponentForm, NewComponentPage } from './docs/NewComponent';
import { emptyDraft, newComponentSlug } from './docs/newComponentDraft';
import { OverviewPage } from './docs/OverviewPage';
import { requirementsById } from './docs/requirements';
import { RequirementsPanel } from './docs/RequirementsPanel';
import { exampleCategories, type ExampleModule } from './docs/types';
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

const foundationPages: (ExampleModule & { slug: string })[] = [
  {
    slug: 'colors',
    title: 'Colors',
    description: 'Semantic color roles in the selected theme, grouped by role.',
    category: 'foundation',
    Example: ColorsPage,
  },
  {
    slug: 'typography',
    title: 'Typography',
    description:
      'The font family, weights, and type sizes in the selected theme.',
    category: 'foundation',
    Example: TypographyPage,
  },
  {
    slug: 'motion',
    title: 'Motion',
    description: 'Durations, easing, and offsets in the selected theme.',
    category: 'foundation',
    Example: MotionPage,
  },
];

const examples = [
  ...foundationPages,
  ...Object.entries(
    import.meta.glob<ExampleModule>('./components/**/*.examples.tsx', {
      eager: true,
      import: 'default',
    }),
  ).map(([path, example]) => ({
    ...example,
    slug: path.split('/').pop()!.replace('.examples.tsx', '').toLowerCase(),
  })),
].sort((a, b) => a.title.localeCompare(b.title));
const readHash = () => window.location.hash.slice(1);
const brandName = 'Fit Check';
// Code panel tabs in display order; the first one opens selected.
const codePanelTabs = [
  { id: 'usage', label: 'Usage' },
  { id: 'json', label: 'JSON' },
] as const;
type CodePanelTab = (typeof codePanelTabs)[number]['id'];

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
        className="btn app-dropdown-trigger"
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
              {option.value === value && (
                <span aria-hidden="true" className="app-dropdown-check">
                  <Check strokeWidth={3} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type SidePanelView = 'code' | 'requirements';

const verificationTags = {
  test: 'Automated',
  manual: 'Manual',
  unverified: 'Unverified',
} as const;

function App() {
  const [theme, setTheme] = useState<ProductTheme>(productThemes[0]);
  const [slug, setSlug] = useState(readHash);
  const [draft, setDraft] = useState(emptyDraft);
  const [exampleReset, setExampleReset] = useState(0);
  const [contractPanelOpen, setContractPanelOpen] = useState(false);
  const [contractPanelMounted, setContractPanelMounted] = useState(false);
  const [contractPanelRendered, setContractPanelRendered] = useState(false);
  const [codePanelTab, setCodePanelTab] = useState<CodePanelTab>(
    codePanelTabs[0].id,
  );
  const [sidePanelView, setSidePanelView] = useState<SidePanelView>('code');
  const [requirementFocus, setRequirementFocus] = useState<{
    id: string;
  } | null>(null);
  const sidePanelToggleRefs = useRef<
    Record<SidePanelView, HTMLButtonElement | null>
  >({ code: null, requirements: null });
  const [usagePanelTarget, setUsagePanelTarget] =
    useState<HTMLDivElement | null>(null);
  const codeTabRefs = useRef<
    Partial<Record<CodePanelTab, HTMLButtonElement | null>>
  >({});

  useEffect(() => {
    document.title = `${brandName} · Component Workbench`;

    const onHashChange = () => {
      const next = readHash();
      if (
        next === '' ||
        (import.meta.env.DEV && next === newComponentSlug) ||
        examples.some((example) => example.slug === next)
      ) {
        setSlug(next);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const active =
    examples.find((example) => example.slug === slug) ?? examples[0];
  const activeNavigationSection = exampleCategories.find(
    ({ category }) => category === (active.category ?? 'component'),
  )!.label;
  const isOverview = slug === '';
  // The New Component editor drafts contracts, so it exists only in the dev server.
  const isDraft = import.meta.env.DEV && slug === newComponentSlug;
  const activeContract =
    isOverview || isDraft
      ? null
      : (componentContractsByExampleSlug[active.slug] ?? null);
  const activeContractJson = activeContract
    ? JSON.stringify(activeContract, null, 2)
    : '';
  const isContractPage = activeContract !== null;
  // The draft page always shows its form in the side panel.
  const workbenchClassName = isDraft
    ? 'workbench workbench-contract-open'
    : isContractPage && contractPanelMounted
      ? contractPanelOpen
        ? 'workbench workbench-contract-open'
        : 'workbench workbench-contract-closing'
      : 'workbench';
  const accessibilityClaims = activeContract?.a11y ?? [];
  const citedRequirements = (activeContract?.requirements ?? []).flatMap(
    (id) => requirementsById.get(id) ?? [],
  );
  // Leaving for a page that cites no rules closes the Requirements panel
  // during render, so it never paints empty there.
  if (
    contractPanelRendered &&
    sidePanelView === 'requirements' &&
    citedRequirements.length === 0
  ) {
    setContractPanelOpen(false);
    setContractPanelMounted(false);
    setContractPanelRendered(false);
  }
  const closeSidePanel = () => {
    setContractPanelOpen(false);
    sidePanelToggleRefs.current[sidePanelView]?.focus();
  };
  const toggleSidePanel = (view: SidePanelView) => {
    if (contractPanelOpen && sidePanelView === view) {
      setContractPanelOpen(false);
      return;
    }
    if (!contractPanelOpen && view === 'code')
      setCodePanelTab(codePanelTabs[0].id);
    setRequirementFocus(null);
    setSidePanelView(view);
    setContractPanelMounted(true);
    setContractPanelRendered(true);
    setContractPanelOpen(true);
  };
  // On phone the side panel stacks below the content, so bring it into view
  // when it opens or switches; otherwise the press looks like it did nothing.
  useEffect(() => {
    if (!contractPanelOpen || !window.matchMedia('(width <= 640px)').matches)
      return;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    document.getElementById('component-side-panel')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [contractPanelOpen, sidePanelView]);

  // Opens the Requirements panel and moves focus to one cited rule.
  const showRequirement = (id: string) => {
    if (!contractPanelOpen || sidePanelView !== 'requirements')
      toggleSidePanel('requirements');
    setRequirementFocus({ id });
  };
  const handleCodeTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentTab: CodePanelTab,
  ) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const index = codePanelTabs.findIndex((tab) => tab.id === currentTab);
    const nextTab =
      codePanelTabs[
        (index + step + codePanelTabs.length) % codePanelTabs.length
      ].id;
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
          {import.meta.env.DEV && (
            <a
              aria-current={isDraft ? 'page' : undefined}
              className="btn btn-primary"
              href={`#${newComponentSlug}`}>
              <Plus aria-hidden="true" />
              <span className="btn-text">New Component</span>
            </a>
          )}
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
          activeSlug={
            isOverview ? '' : isDraft ? newComponentSlug : active.slug
          }
          examples={examples}
          theme={theme}
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          {isOverview ? (
            <OverviewPage examples={examples} theme={theme} />
          ) : isDraft ? (
            <NewComponentPage draft={draft} />
          ) : (
            <>
              <div className="page-intro">
                <div className="breadcrumbs">
                  {activeNavigationSection} <span aria-hidden="true">/</span>{' '}
                  {active.title}
                </div>
                {isContractPage && (
                  <div
                    aria-label="Side Panels"
                    className="btn-group side-panel-toggles"
                    role="group">
                    {citedRequirements.length > 0 && (
                      <button
                        aria-controls="component-side-panel"
                        aria-expanded={
                          contractPanelOpen && sidePanelView === 'requirements'
                        }
                        className="btn"
                        onClick={() => toggleSidePanel('requirements')}
                        ref={(element) => {
                          sidePanelToggleRefs.current.requirements = element;
                        }}
                        type="button">
                        Requirements
                      </button>
                    )}
                    <button
                      aria-controls="component-side-panel"
                      aria-expanded={
                        contractPanelOpen && sidePanelView === 'code'
                      }
                      className="btn"
                      onClick={() => toggleSidePanel('code')}
                      ref={(element) => {
                        sidePanelToggleRefs.current.code = element;
                      }}
                      type="button">
                      Code
                    </button>
                  </div>
                )}
              </div>
              <section id={active.slug} className="page-heading">
                <h1>{active.title}</h1>
                <p className="page-description">{active.description}</p>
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
                {accessibilityClaims.length > 0 && (
                  <section
                    className="page-section"
                    aria-labelledby={`${active.slug}-accessibility`}>
                    <div
                      id={`${active.slug}-accessibility`}
                      className="section-kicker">
                      Accessibility
                    </div>
                    <p className="spec-intro">
                      How {activeContract?.name} meets each accessibility rule,
                      and how it is checked.
                    </p>
                    <dl className="spec-sheet">
                      {accessibilityClaims.map((claim) => (
                        <div className="spec-row" key={claim.id}>
                          <dt className="spec-label">{claim.label}</dt>
                          <dd className="spec-value">
                            <p>{claim.claim}</p>
                            <p className="spec-meta">
                              <span className="spec-tag">
                                {verificationTags[claim.verifiedBy.type]}
                              </span>
                              {claim.meets.map((id) =>
                                requirementsById.has(id) &&
                                activeContract?.requirements?.includes(id) ? (
                                  <button
                                    aria-label={`Show Requirement ${id}`}
                                    className="text-link"
                                    key={id}
                                    onClick={() => showRequirement(id)}
                                    type="button">
                                    {id}
                                  </button>
                                ) : (
                                  <span className="spec-id" key={id}>
                                    {id}
                                  </span>
                                ),
                              )}
                            </p>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
              </div>
            </>
          )}
        </main>
        {isDraft && (
          <aside aria-label="New Component Form" className="contract-panel">
            <NewComponentForm draft={draft} onChange={setDraft} />
          </aside>
        )}
        {activeContract && contractPanelRendered && (
          <aside
            aria-label={
              sidePanelView === 'code'
                ? 'Component Code'
                : 'Component Requirements'
            }
            aria-hidden={!contractPanelOpen}
            className={`contract-panel ${contractPanelOpen ? 'animate-expand' : 'animate-expand animate-expand-reverse'}`}
            id="component-side-panel"
            inert={!contractPanelOpen}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || event.defaultPrevented) return;
              event.preventDefault();
              closeSidePanel();
            }}
            onAnimationEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                !contractPanelOpen &&
                event.animationName === 'soft-collapse'
              ) {
                setContractPanelRendered(false);
              }
            }}>
            <button
              aria-label="Close"
              className="btn-close"
              onClick={closeSidePanel}
              type="button">
              <X aria-hidden="true" strokeWidth={1.5} />
              <span aria-hidden="true" className="side-panel-close-tip">
                Close
              </span>
            </button>
            {sidePanelView === 'requirements' ? (
              <RequirementsPanel
                focusRequest={requirementFocus}
                key={active.slug}
                rules={citedRequirements}
              />
            ) : (
              <>
                <h2 className="side-panel-title">Code</h2>
                <div
                  aria-label="Component Code Views"
                  className="contract-tabs"
                  role="tablist">
                  {codePanelTabs.map(({ id, label }) => (
                    <button
                      aria-controls={`component-${id}-panel`}
                      aria-selected={codePanelTab === id}
                      className={
                        codePanelTab === id
                          ? 'contract-tab contract-tab-active'
                          : 'contract-tab'
                      }
                      id={`component-${id}-tab`}
                      key={id}
                      onClick={() => setCodePanelTab(id)}
                      onKeyDown={(event) => handleCodeTabKeyDown(event, id)}
                      ref={(element) => {
                        codeTabRefs.current[id] = element;
                      }}
                      role="tab"
                      tabIndex={codePanelTab === id ? 0 : -1}
                      type="button">
                      {label}
                    </button>
                  ))}
                </div>
                {/* Contract Tab Content */}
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
                <div
                  aria-labelledby="component-json-tab"
                  className="contract-tab-panel"
                  hidden={codePanelTab !== 'json'}
                  id="component-json-panel"
                  role="tabpanel"
                  tabIndex={0}>
                  <JsonCode
                    className="contract-json-card"
                    json={activeContractJson}
                    title="Contract"
                  />
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
