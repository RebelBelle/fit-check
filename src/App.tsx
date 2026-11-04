import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import avatarContractData from './components/avatar/Avatar.contract.json';
import buttonContractData from './components/button/Button.contract.json';
import checkboxContractData from './components/checkbox/Checkbox.contract.json';
import cardContractData from './components/card/Card.contract.json';
import checkboxGroupContractData from './components/checkbox-group/CheckboxGroup.contract.json';
import dropdownContractData from './components/dropdown/Dropdown.contract.json';
import dialogContractData from './components/dialog/Dialog.contract.json';
import gridContractData from './components/grid/Grid.contract.json';
import inputContractData from './components/input/Input.contract.json';
import buttonIconContractData from './components/button/ButtonIcon.contract.json';
import radioGroupContractData from './components/radio-group/RadioGroup.contract.json';
import selectContractData from './components/select/Select.contract.json';
import switchContractData from './components/switch/Switch.contract.json';
import tabsContractData from './components/tabs/Tabs.contract.json';
import textareaContractData from './components/textarea/Textarea.contract.json';
import tooltipContractData from './components/tooltip/Tooltip.contract.json';
import { validateComponentContract } from './components/contracts.types';
import { Logo } from './core/Logo';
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

const buttonContract = validateComponentContract(buttonContractData);
const checkboxContract = validateComponentContract(checkboxContractData);
const avatarContract = validateComponentContract(avatarContractData);
const cardContract = validateComponentContract(cardContractData);
const checkboxGroupContract = validateComponentContract(
  checkboxGroupContractData,
);
const dialogContract = validateComponentContract(dialogContractData);
const dropdownContract = validateComponentContract(dropdownContractData);
const gridContract = validateComponentContract(gridContractData);
const inputContract = validateComponentContract(inputContractData);
const buttonIconContract = validateComponentContract(buttonIconContractData);
const radioGroupContract = validateComponentContract(radioGroupContractData);
const selectContract = validateComponentContract(selectContractData);
const switchContract = validateComponentContract(switchContractData);
const tabsContract = validateComponentContract(tabsContractData);
const textareaContract = validateComponentContract(textareaContractData);
const tooltipContract = validateComponentContract(tooltipContractData);
const contractJsonByContract = new Map(
  [
    buttonContract,
    checkboxContract,
    avatarContract,
    cardContract,
    checkboxGroupContract,
    dialogContract,
    dropdownContract,
    gridContract,
    inputContract,
    buttonIconContract,
    radioGroupContract,
    selectContract,
    switchContract,
    tabsContract,
    textareaContract,
    tooltipContract,
  ].map((contract) => [contract, JSON.stringify(contract, null, 2)] as const),
);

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
const navigationSections = (
  [
    { category: 'component', label: 'Components' },
    { category: 'primitive', label: 'Primitives' },
  ] as const
).map(({ category, label }) => ({
  label,
  entries: navigationEntries
    .filter(
      (entry) => (entry.examples[0]?.category ?? 'component') === category,
    )
    .map((entry) => ({
      ...entry,
      examples: entry.examples.map((example) => ({
        example,
        number: ++navigationCount,
      })),
    })),
}));
type NavigationLink =
  (typeof navigationSections)[number]['entries'][number]['examples'][number];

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
      if (examples.some((example) => example.slug === next)) {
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
  const isButton = active.slug === 'button';
  const isAvatar = active.slug === 'avatar';
  const isCard = active.slug === 'card';
  const isCheckbox = active.slug === 'checkbox';
  const isCheckboxGroup = active.slug === 'checkboxgroup';
  const isDialog = active.slug === 'dialog';
  const isDropdown = active.slug === 'dropdown';
  const isGrid = active.slug === 'grid';
  const isInput = active.slug === 'input';
  const isButtonIcon = active.slug === 'buttonicon';
  const isRadioGroup = active.slug === 'radio';
  const isSelect = active.slug === 'select';
  const isSwitch = active.slug === 'switch';
  const isTabs = active.slug === 'tabs';
  const isTextarea = active.slug === 'textarea';
  const isTooltip = active.slug === 'tooltip';
  const activeContract = isButton
    ? buttonContract
    : isAvatar
      ? avatarContract
      : isCard
        ? cardContract
        : isCheckbox
          ? checkboxContract
          : isCheckboxGroup
            ? checkboxGroupContract
            : isDialog
              ? dialogContract
              : isDropdown
                ? dropdownContract
                : isGrid
                  ? gridContract
                  : isInput
                    ? inputContract
                    : isRadioGroup
                      ? radioGroupContract
                      : isSelect
                        ? selectContract
                        : isSwitch
                          ? switchContract
                          : isTabs
                            ? tabsContract
                            : isTextarea
                              ? textareaContract
                              : isTooltip
                                ? tooltipContract
                                : isButtonIcon
                                  ? buttonIconContract
                                  : null;
  const activeContractJson = activeContract
    ? (contractJsonByContract.get(activeContract) ?? '')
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
  const renderNavLink = ({ example, number }: NavigationLink) => (
    <a
      key={example.slug}
      className={example === active ? 'nav-link nav-link-active' : 'nav-link'}
      href={`#${example.slug}`}
      onClick={() => {
        setSlug(example.slug);
      }}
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
          <div className="theme-control">
            <span className="theme-control-label">Theme Picker</span>
            <AppDropdown
              ariaLabel="Choose product theme"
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
        <aside className="sidebar" aria-label="Documentation navigation">
          <div className="sidebar-theme-indicator" aria-live="polite">
            <span className="sidebar-eyebrow">Theme</span>
            <strong>{getProductThemeLabel(theme)}</strong>
          </div>
          {navigationSections.map((section) => (
            <div className="sidebar-nav-group" key={section.label}>
              <div
                className={`sidebar-topline${
                  section.label === 'Primitives'
                    ? ' sidebar-topline-primitives'
                    : ''
                }`}>
                <span className="sidebar-eyebrow">{section.label}</span>
              </div>
              <nav className="side-nav" aria-label={section.label}>
                <ul className="side-nav-list">
                  {section.entries.map((entry) => (
                    <li
                      key={`${entry.grouped ? 'group' : 'component'}-${entry.label}`}>
                      {entry.grouped ? (
                        <>
                          <span className="nav-item">
                            <span
                              className="nav-symbol"
                              aria-hidden="true"></span>
                            {entry.label}
                          </span>
                          <ul className="nav-sublist">
                            {entry.examples.map((item) => (
                              <li key={item.example.slug}>
                                {renderNavLink(item)}
                              </li>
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
            </div>
          ))}
        </aside>

        <main id="main-content" className="main-content" tabIndex={-1}>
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
                    className="component-section"
                    aria-label={`${active.title} example`}>
                    {active.Example ? (
                      <active.Example
                        key={`${active.slug}-${exampleReset}`}
                        theme={theme}
                      />
                    ) : (
                      <p className="missing-example">
                        Add a `*.examples.tsx` file to register a live example.
                      </p>
                    )}
                  </section>
                </PlaygroundResetContext>
              </PlaygroundUsageTargetContext>
              <section
                className="component-section"
                aria-labelledby={`${active.slug}-accessibility`}>
                <div
                  id={`${active.slug}-accessibility`}
                  className="section-kicker">
                  Accessibility
                </div>
                <p>{accessibilityNotes.join(' ')}</p>
              </section>
            </div>
          </>
        </main>
        {activeContract && contractPanelRendered && (
          <aside
            aria-label="Component code"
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
              aria-label="Component code views"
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
