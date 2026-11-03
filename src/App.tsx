import { useEffect, useState } from 'react';
import avatarContractData from './components/avatar/Avatar.contract.json';
import buttonContractData from './components/button/Button.contract.json';
import checkboxContractData from './components/checkbox/Checkbox.contract.json';
import cardContractData from './components/card/Card.contract.json';
import checkboxGroupContractData from './components/checkbox-group/CheckboxGroup.contract.json';
import dropdownContractData from './components/dropdown/Dropdown.contract.json';
import dialogContractData from './components/dialog/Dialog.contract.json';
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
import { PlaygroundResetContext } from './docs/Playground';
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
const inputContract = validateComponentContract(inputContractData);
const buttonIconContract = validateComponentContract(buttonIconContractData);
const radioGroupContract = validateComponentContract(radioGroupContractData);
const selectContract = validateComponentContract(selectContractData);
const switchContract = validateComponentContract(switchContractData);
const tabsContract = validateComponentContract(tabsContractData);
const textareaContract = validateComponentContract(textareaContractData);
const tooltipContract = validateComponentContract(tooltipContractData);
const buttonContractJson = JSON.stringify(buttonContractData, null, 2);
const checkboxContractJson = JSON.stringify(checkboxContractData, null, 2);
const avatarContractJson = JSON.stringify(avatarContractData, null, 2);
const cardContractJson = JSON.stringify(cardContractData, null, 2);
const checkboxGroupContractJson = JSON.stringify(
  checkboxGroupContractData,
  null,
  2,
);
const dialogContractJson = JSON.stringify(dialogContractData, null, 2);
const dropdownContractJson = JSON.stringify(dropdownContractData, null, 2);
const inputContractJson = JSON.stringify(inputContractData, null, 2);
const buttonIconContractJson = JSON.stringify(buttonIconContractData, null, 2);
const radioGroupContractJson = JSON.stringify(radioGroupContractData, null, 2);
const selectContractJson = JSON.stringify(selectContractData, null, 2);
const switchContractJson = JSON.stringify(switchContractData, null, 2);
const tabsContractJson = JSON.stringify(tabsContractData, null, 2);
const textareaContractJson = JSON.stringify(textareaContractData, null, 2);
const tooltipContractJson = JSON.stringify(tooltipContractData, null, 2);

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
  const [contractPanelOpen, setContractPanelOpen] = useState(false);
  const [contractPanelMounted, setContractPanelMounted] = useState(false);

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
  const isButton = active.slug === 'button';
  const isAvatar = active.slug === 'avatar';
  const isCard = active.slug === 'card';
  const isCheckbox = active.slug === 'checkbox';
  const isCheckboxGroup = active.slug === 'checkboxgroup';
  const isDialog = active.slug === 'dialog';
  const isDropdown = active.slug === 'dropdown';
  const isInput = active.slug === 'input';
  const isButtonIcon = active.slug === 'buttonicon';
  const isRadioGroup = active.slug === 'radio';
  const isSelect = active.slug === 'select';
  const isSwitch = active.slug === 'switch';
  const isTabs = active.slug === 'tabs';
  const isTextarea = active.slug === 'textarea';
  const isTooltip = active.slug === 'tooltip';
  const isContractPage =
    isButton ||
    isAvatar ||
    isCard ||
    isCheckbox ||
    isCheckboxGroup ||
    isDialog ||
    isDropdown ||
    isInput ||
    isRadioGroup ||
    isSelect ||
    isSwitch ||
    isTabs ||
    isTextarea ||
    isTooltip ||
    isButtonIcon;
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
  const activeContractJson = isButton
    ? buttonContractJson
    : isAvatar
      ? avatarContractJson
      : isCard
        ? cardContractJson
        : isCheckbox
          ? checkboxContractJson
          : isCheckboxGroup
            ? checkboxGroupContractJson
            : isDialog
              ? dialogContractJson
              : isDropdown
                ? dropdownContractJson
                : isInput
                  ? inputContractJson
                  : isRadioGroup
                    ? radioGroupContractJson
                    : isSelect
                      ? selectContractJson
                      : isSwitch
                        ? switchContractJson
                        : isTabs
                          ? tabsContractJson
                          : isTextarea
                            ? textareaContractJson
                            : isTooltip
                              ? tooltipContractJson
                              : buttonIconContractJson;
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
  const renderNavLink = ({
    example,
    number,
  }: (typeof navigation)[number]['examples'][number]) => (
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

      <div className={workbenchClassName}>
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
                <div className="page-intro" id={active.slug}>
                  <div className="breadcrumbs">
                    Components <span aria-hidden="true">/</span> {active.title}
                  </div>
                  <section className="page-heading">
                    <div>
                      <h1>{active.title}</h1>
                      <p className="component-purpose">{active.description}</p>
                    </div>
                    {isContractPage && (
                      <button
                        aria-controls="component-contract-panel"
                        aria-expanded={contractPanelOpen}
                        className="contract-toggle"
                        onClick={() => {
                          if (contractPanelOpen) {
                            setContractPanelOpen(false);
                          } else {
                            setContractPanelMounted(true);
                            setContractPanelOpen(true);
                          }
                        }}
                        type="button">
                        {contractPanelOpen ? 'Hide JSON' : 'Show JSON'}
                      </button>
                    )}
                  </section>
                </div>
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
        {activeContract && contractPanelMounted && (
          <aside
            aria-labelledby="component-contract-heading"
            aria-hidden={!contractPanelOpen}
            className={`code-panel contract-panel ${contractPanelOpen ? 'animate-expand' : 'animate-expand animate-expand-reverse'}`}
            id="component-contract-panel"
            inert={!contractPanelOpen}
            onAnimationEnd={(event) => {
              if (
                !contractPanelOpen &&
                event.animationName === 'soft-expand' &&
                event.currentTarget.classList.contains('animate-expand-reverse')
              ) {
                setContractPanelMounted(false);
              }
            }}>
            <div
              aria-level={2}
              className="code-heading"
              id="component-contract-heading"
              role="heading">
              <span>
                <span className="code-mark" aria-hidden="true">
                  ⌘
                </span>
                <span>Contract</span>
              </span>
              <span className="code-language">JSON</span>
            </div>
            <pre>
              <code>
                {activeContractJson.split('\n').map((line, index, lines) => (
                  <span key={index}>
                    {highlightJsonLine(line)}
                    {index < lines.length - 1 ? '\n' : ''}
                  </span>
                ))}
              </code>
            </pre>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
