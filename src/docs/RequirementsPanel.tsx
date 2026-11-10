import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Requirement } from './requirements';

// Requirement text is Markdown; render its `code` spans as code.
const withInlineCode = (text: string) =>
  text
    .split('`')
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part));

const requirementLevels: Requirement['level'][] = ['MUST', 'SHOULD', 'COULD'];

// Lists a component's cited rules by level, with a multi-select level filter.
// Keyed by component, so the filter resets on every component.
export function RequirementsPanel({ rules }: { rules: Requirement[] }) {
  const [shownLevels, setShownLevels] = useState(
    () => new Set<Requirement['level']>(requirementLevels),
  );
  const rulesByLevel = requirementLevels.map(
    (level) => [level, rules.filter((rule) => rule.level === level)] as const,
  );
  const visibleGroups = rulesByLevel.filter(
    ([level, levelRules]) => shownLevels.has(level) && levelRules.length,
  );
  const toggleLevel = (level: Requirement['level']) =>
    setShownLevels((current) => {
      const next = new Set(current);
      if (!next.delete(level)) next.add(level);
      return next;
    });

  return (
    <div className="requirements-panel">
      <h2 className="requirements-title">Requirements</h2>
      <div
        aria-label="Filter by Level"
        className="requirements-filter"
        role="group">
        {rulesByLevel.map(([level, levelRules]) => {
          const pressed = levelRules.length > 0 && shownLevels.has(level);
          return (
            <button
              aria-pressed={pressed}
              className="btn filter-chip"
              disabled={levelRules.length === 0}
              key={level}
              onClick={() => toggleLevel(level)}
              // The name carries the count with its noun, e.g. "MUST 9 rules".
              aria-label={`${level} ${levelRules.length} ${levelRules.length === 1 ? 'rule' : 'rules'}`}
              type="button">
              {pressed && <Check aria-hidden="true" />}
              {level} {levelRules.length}
            </button>
          );
        })}
      </div>
      {visibleGroups.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No requirements found</p>
          <button
            className="btn"
            onClick={() => setShownLevels(new Set(requirementLevels))}
            type="button">
            Reset Filters
          </button>
        </div>
      ) : (
        visibleGroups.map(([level, levelRules]) => (
          <section aria-labelledby={`requirements-${level}`} key={level}>
            <h3 className="requirements-level" id={`requirements-${level}`}>
              <span>{level}</span>
              <span className="requirements-count">
                {String(levelRules.length).padStart(2, '0')}
              </span>
            </h3>
            <ul className="requirements-list">
              {levelRules.map((rule) => (
                <li className="requirement" key={rule.id}>
                  <div className="requirement-heading">
                    <strong>{rule.title}</strong>
                    <span className="requirement-id">{rule.id}</span>
                  </div>
                  <p className="requirement-statement">
                    {withInlineCode(rule.statement)}
                  </p>
                  <p className="requirement-check">
                    <span className="requirement-check-label">Checked by</span>
                    {withInlineCode(rule.checkedBy)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
