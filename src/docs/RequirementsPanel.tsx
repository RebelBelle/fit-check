import { useEffect, useRef, useState } from 'react';
import { ChevronDown, TriangleAlert } from 'lucide-react';
import type { ContrastIssue } from './contrast';
import type { Requirement } from './requirements';

// Requirement text is Markdown; render its `code` spans as code.
const withInlineCode = (text: string) =>
  text
    .split('`')
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part));

const requirementLevels: Requirement['level'][] = ['MUST', 'SHOULD', 'COULD'];
type LevelFilter = Requirement['level'] | 'ALL';

const titleCase = (level: string) =>
  level.charAt(0) + level.slice(1).toLowerCase();

// "Checked by" names automated checks, _Manual_ checks, or both.
const checkMethod = (checkedBy: string) => {
  if (/^not yet audited/i.test(checkedBy)) return 'Not yet audited';
  if (!/\bManual\b/.test(checkedBy)) return 'Automated';
  return /^Manual\b/.test(checkedBy) ? 'Manual' : 'Automated + manual';
};

// Lists a component's cited rules grouped by level, with a single-select
// level filter and one expanded rule at a time. Keyed by component, so the
// filter and open rule reset on every component. A focus request shows and
// opens that rule, then moves focus to it.
export function RequirementsPanel({
  rules,
  focusRequest,
  issues = [],
}: {
  rules: Requirement[];
  issues?: ContrastIssue[];
  focusRequest?: { id: string } | null;
}) {
  const [filter, setFilter] = useState<LevelFilter>('ALL');
  const rulesByLevel = requirementLevels
    .map(
      (level) => [level, rules.filter((rule) => rule.level === level)] as const,
    )
    .filter(([, levelRules]) => levelRules.length);
  const visibleGroups = rulesByLevel.filter(
    ([level]) => filter === 'ALL' || filter === level,
  );
  const [openId, setOpenId] = useState<string | null>(
    () => visibleGroups[0]?.[1][0]?.id ?? null,
  );
  // A new focus request shows and opens its rule during render, so the rule
  // is in the DOM when the effect moves focus to it.
  const [seenFocusRequest, setSeenFocusRequest] = useState(focusRequest);
  if (focusRequest !== seenFocusRequest) {
    setSeenFocusRequest(focusRequest);
    const level = rules.find((rule) => rule.id === focusRequest?.id)?.level;
    if (level) {
      if (filter !== 'ALL' && filter !== level) setFilter(level);
      setOpenId(focusRequest!.id);
    }
  }
  const handledFocusRequest = useRef<{ id: string } | null>(null);
  useEffect(() => {
    if (!focusRequest || handledFocusRequest.current === focusRequest) return;
    handledFocusRequest.current = focusRequest;
    document.getElementById(`requirement-${focusRequest.id}`)?.focus();
  }, [focusRequest]);

  const selectFilter = (next: LevelFilter) => {
    setFilter(next);
    const firstGroup = rulesByLevel.find(
      ([level]) => next === 'ALL' || next === level,
    );
    setOpenId(firstGroup?.[1][0]?.id ?? null);
  };
  const manualCount = rules.filter((rule) =>
    /manual/i.test(checkMethod(rule.checkedBy)),
  ).length;
  const chips: [LevelFilter, number][] = [
    ['ALL', rules.length],
    ...rulesByLevel.map(
      ([level, levelRules]) =>
        [level, levelRules.length] as [LevelFilter, number],
    ),
  ];

  return (
    <div className="requirements-panel">
      <header className="requirements-header">
        <h2 className="side-panel-title">Requirements</h2>
        <p className="requirements-summary">
          {rules.length} {rules.length === 1 ? 'rule' : 'rules'} · {manualCount}{' '}
          {manualCount === 1 ? 'includes' : 'include'} a manual check
        </p>
      </header>
      <div className="requirements-body">
        {issues.length > 0 && (
          <section aria-labelledby="requirements-issues">
            <h3 className="requirements-group-label" id="requirements-issues">
              Issues{' '}
              <span aria-hidden="true" className="app-count-separator">
                ·
              </span>{' '}
              <span className="app-count">{issues.length}</span>
            </h3>
            <ul className="requirements-issues">
              {issues.map(({ variant, message }) => (
                <li key={variant}>
                  <TriangleAlert aria-hidden="true" className="contrast-icon" />
                  <span className="requirement-title">
                    {titleCase(variant.toUpperCase())}
                  </span>
                  <span>{message}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div
          aria-label="Filter by level"
          className="requirements-filter"
          role="group">
          {chips.map(([level, count]) => (
            <button
              aria-pressed={filter === level}
              // The name carries the count with its noun, e.g. "Must 9 rules".
              aria-label={`${titleCase(level)} ${count} ${count === 1 ? 'rule' : 'rules'}`}
              className="app-chip"
              key={level}
              onClick={() => selectFilter(level)}
              type="button">
              <span className="app-chip-face">
                {titleCase(level)}{' '}
                <span aria-hidden="true" className="app-count-separator">
                  ·
                </span>{' '}
                <span className="app-count">{count}</span>
              </span>
            </button>
          ))}
        </div>
        {visibleGroups.map(([level, levelRules]) => (
          <section aria-labelledby={`requirements-${level}`} key={level}>
            <h3
              className="requirements-group-label"
              id={`requirements-${level}`}>
              {titleCase(level)}{' '}
              <span aria-hidden="true" className="app-count-separator">
                ·
              </span>{' '}
              <span className="app-count">{levelRules.length}</span>
            </h3>
            <ul className="requirements-list">
              {levelRules.map((rule) => {
                const open = openId === rule.id;
                return (
                  <li className="requirement" key={rule.id}>
                    <button
                      aria-controls={`requirement-${rule.id}-text`}
                      aria-expanded={open}
                      className="requirement-row"
                      id={`requirement-${rule.id}`}
                      onClick={() => setOpenId(open ? null : rule.id)}
                      type="button">
                      <span className="requirement-text">
                        <span className="requirement-title">{rule.title}</span>
                        <span className="requirement-method">
                          {checkMethod(rule.checkedBy)}
                        </span>
                      </span>
                      <span className="requirement-id requirements-mono">
                        {rule.id}
                      </span>
                      <ChevronDown aria-hidden="true" />
                    </button>
                    <div
                      className="requirement-body"
                      hidden={!open}
                      id={`requirement-${rule.id}-text`}>
                      <p>{withInlineCode(rule.statement)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
