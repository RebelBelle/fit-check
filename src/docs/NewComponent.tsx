import { useState, type ReactNode } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { componentContractsByExampleSlug } from './componentContracts';
import {
  camelCaseName,
  toCamelCase,
  toCamelCaseList,
  toTitleCaseName,
  canBeRequired,
  checkDraft,
  list,
  newProp,
  newSlot,
  sharedStates,
  titleCaseName,
  type ComponentDraft,
  type DraftContentType,
  type DraftProp,
  type DraftPropType,
  type DraftSlot,
} from './newComponentDraft';
import { SegmentedControl, ToggleControl } from './SegmentedControl';

// What the design system already has, offered as picks so people choose
// rather than invent.
const contracts = Object.values(componentContractsByExampleSlug);
// Names compared the way they become file names: Button Icon is ButtonIcon.
const fileName = (name: string) => name.replace(/\s+/g, '').toLowerCase();
const takenNames = new Set(contracts.map(({ name }) => fileName(name)));
const knownStates = sharedStates(contracts);

// focusVisible → Focus Visible
const titleCase = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (first) => first.toUpperCase());

const plural = (count: number, noun: string) =>
  `${count} ${count === 1 ? noun : `${noun}s`}`;

// An enum prop's current value: its default, else its first value.
const enumValues = (prop: DraftProp) => [...new Set(list(prop.values))];
const enumValue = (prop: DraftProp) => {
  const values = enumValues(prop);
  return values.includes(prop.default.trim()) ? prop.default.trim() : values[0];
};

// What is wrong with a prop or slot name once it is formatted as camelCase
// on blur, so the error shows only what formatting cannot fix.
const nameError = (name: string, allNames: readonly string[]) => {
  const formatted = toCamelCase(name);
  if (!name.trim()) return undefined;
  if (!camelCaseName.test(formatted)) return 'Start with a letter';
  if (allNames.filter((other) => toCamelCase(other) === formatted).length > 1)
    return 'Another prop or slot has this name';
  return undefined;
};

// A name input with its hint and, once it is wrong, its error.
function NameInput({
  id,
  label,
  hintId,
  allNames,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hintId: string;
  allNames: readonly string[];
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const error = nameError(value, allNames);
  return (
    <>
      <input
        aria-describedby={error ? `${id}-error ${hintId}` : hintId}
        aria-invalid={error ? true : undefined}
        aria-label={`${label} Name`}
        id={id}
        onBlur={() => onChange(toCamelCase(value))}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        value={value}
      />
      {error && (
        <p className="app-field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </>
  );
}

const propIsDone = (prop: DraftProp) =>
  camelCaseName.test(prop.name.trim()) &&
  (prop.type !== 'enum' || enumValues(prop).length > 0);

// A filled check when a part is done, an empty ring when it is not.
function DoneMark({ done }: { done: boolean }) {
  return (
    <span
      aria-label={done ? 'Complete' : 'Not complete'}
      className="done-mark"
      data-done={done || undefined}
      role="img">
      {done && <Check aria-hidden="true" />}
    </span>
  );
}

type SectionId = 'props' | 'slots' | 'states';

// One collapsible part of the editor, opened from its heading.
function EditorSection({
  id,
  title,
  done,
  summary,
  open,
  onToggle,
  children,
}: {
  id: SectionId;
  title: string;
  done: boolean;
  summary: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section className="editor-section">
      <h3>
        <button
          aria-controls={`editor-${id}`}
          aria-expanded={open}
          className="editor-section-toggle"
          onClick={onToggle}
          type="button">
          <DoneMark done={done} />
          <span className="editor-section-title">{title}</span>
          <span className="editor-section-summary">{summary}</span>
          {open ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
        </button>
      </h3>
      <div className="editor-section-body" hidden={!open} id={`editor-${id}`}>
        {children}
      </div>
    </section>
  );
}

// Removes one repeated row, such as a prop.
function RemoveButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={`Remove ${label}`}
      className="btn btn-icon btn-sm"
      data-tooltip="Remove"
      onClick={onClick}
      type="button">
      <X aria-hidden="true" />
    </button>
  );
}

/**
 * The draft's page, edited in place: name and purpose are the heading, the
 * preview is a wireframe, and the playground holds the props, slots, and
 * states. The JSON lives in the standard Code side panel.
 */
export function NewComponentPage({
  draft,
  onChange,
  sidePanelToggles,
}: {
  draft: ComponentDraft;
  onChange: (draft: ComponentDraft) => void;
  sidePanelToggles: ReactNode;
}) {
  const [openSection, setOpenSection] = useState<SectionId | null>('props');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const result = checkDraft(draft);
  const contract = 'contract' in result ? result.contract : null;
  const problem =
    'problem' in result
      ? result.problem
      : takenNames.has(fileName(draft.name))
        ? `A component named ${draft.name.trim()} already exists`
        : createError;
  // Saves the contract and scaffolds it (dev server only), then opens the
  // new component's page.
  const create = async () => {
    setCreating(true);
    setCreateError(null);
    try {
      const response = await fetch('/__fit-check/components', {
        body: JSON.stringify(contract),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      const body = (await response.json()) as { error?: string; slug?: string };
      if (!response.ok) throw new Error(body.error ?? 'Could not create it');
      window.location.hash = body.slug!;
      window.location.reload();
    } catch (error) {
      setCreateError((error as Error).message);
      setCreating(false);
    }
  };
  // Any edit clears a refusal from the last Create Component.
  const set = (patch: Partial<ComponentDraft>) => {
    setCreateError(null);
    onChange({ ...draft, ...patch });
  };
  const setProp = (index: number, patch: Partial<DraftProp>) =>
    set({
      props: draft.props.map((prop, i) =>
        i === index ? { ...prop, ...patch } : prop,
      ),
    });
  const setSlot = (index: number, patch: Partial<DraftSlot>) =>
    set({
      slots: draft.slots.map((slot, i) =>
        i === index ? { ...slot, ...patch } : slot,
      ),
    });
  const toggleSection = (id: SectionId) =>
    setOpenSection((current) => (current === id ? null : id));

  // Live controls set each prop's default, which the wireframe shows.
  const controls = draft.props.flatMap((prop, index) => {
    const legend = titleCase(prop.name.trim() || `Prop ${index + 1}`);
    if (prop.type === 'boolean') {
      return [
        <ToggleControl
          key={index}
          legend={legend}
          onChange={(on) => setProp(index, { default: String(on) })}
          value={prop.default === 'true'}
        />,
      ];
    }
    if (prop.type === 'enum' && enumValues(prop).length > 0) {
      return [
        <SegmentedControl
          key={index}
          legend={legend}
          onChange={(value) => setProp(index, { default: value })}
          options={enumValues(prop)}
          value={enumValue(prop)}
        />,
      ];
    }
    return [];
  });
  const allNames = [...draft.props, ...draft.slots].map((item) =>
    item.name.trim(),
  );
  const stateCount = new Set([...draft.states, ...list(draft.newStates)]).size;
  const firstEnum = draft.props.find(
    (prop) => prop.type === 'enum' && enumValues(prop).length > 0,
  );
  const firstBoolean = draft.props.find((prop) => prop.type === 'boolean');
  const wireframe = [
    draft.name.trim() || 'New Component',
    firstEnum && titleCase(enumValue(firstEnum)),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          Components <span aria-hidden="true">/</span> New Component
          <span className="app-count-separator">· draft</span>
        </div>
        {sidePanelToggles}
      </div>
      <section className="page-heading new-component-heading">
        <h1>
          <input
            aria-label="Component Name"
            className="new-component-ghost"
            onBlur={() => set({ name: toTitleCaseName(draft.name) })}
            onChange={(event) => set({ name: event.target.value })}
            placeholder="Name Your Component"
            value={draft.name}
          />
          <DoneMark done={titleCaseName.test(draft.name.trim())} />
        </h1>
        <input
          aria-label="Purpose"
          className="page-description new-component-ghost"
          onChange={(event) => set({ purpose: event.target.value })}
          placeholder="Describe what it is for"
          value={draft.purpose}
        />
      </section>
      <div className="page-content">
        <section aria-label="New Component Editor" className="playground">
          <div className="playground-canvas new-component-preview">
            <div className="section-kicker">Preview</div>
            <div className="draft-wireframe">
              <span className="draft-wireframe-pill">
                {firstBoolean?.default === 'true' && (
                  <span className="draft-wireframe-dot" />
                )}
                {wireframe}
              </span>
            </div>
            <p className="app-field-hint">
              Wireframe. The real preview appears once it&apos;s created.
            </p>
          </div>

          <div className="playground-inspector new-component-inspector">
            <div className="inspector-heading">
              <div className="section-kicker">Playground</div>
              <span className="app-field-hint">
                {plural(controls.length, 'control')} ·{' '}
                {plural(stateCount, 'state')}
              </span>
            </div>
            {controls.length > 0 ? (
              <div className="new-component-controls">{controls}</div>
            ) : (
              <p className="app-field-hint">Add props below to get controls</p>
            )}

            <EditorSection
              done={draft.props.length > 0 && draft.props.every(propIsDone)}
              id="props"
              onToggle={() => toggleSection('props')}
              open={openSection === 'props'}
              summary={plural(draft.props.length, 'prop')}
              title="Props">
              <p className="app-field-hint" id="props-hint">
                Names become camelCase as you leave the field, such as
                iconPosition
              </p>
              {draft.props.map((prop, index) => {
                const label = `Prop ${index + 1}`;
                return (
                  <div className="editor-row" key={index}>
                    <div className="editor-row-main">
                      <NameInput
                        allNames={allNames}
                        hintId="props-hint"
                        id={`prop-${index + 1}-name`}
                        label={label}
                        onChange={(name) => setProp(index, { name })}
                        placeholder="tone"
                        value={prop.name}
                      />
                      <select
                        aria-label={`${label} Type`}
                        onChange={(event) =>
                          setProp(index, {
                            type: event.target.value as DraftPropType,
                          })
                        }
                        value={prop.type}>
                        <option value="string">Text</option>
                        <option value="boolean">On or Off</option>
                        <option value="enum">One of a List</option>
                        <option value="number">Number</option>
                      </select>
                      <RemoveButton
                        label={label}
                        onClick={() =>
                          set({
                            props: draft.props.filter((_, i) => i !== index),
                          })
                        }
                      />
                    </div>
                    {prop.type === 'enum' && (
                      <input
                        aria-label={`${label} Values`}
                        onChange={(event) =>
                          setProp(index, { values: event.target.value })
                        }
                        onBlur={() =>
                          setProp(index, {
                            values: toCamelCaseList(prop.values),
                          })
                        }
                        placeholder="Values, such as neutral, danger"
                        value={prop.values}
                      />
                    )}
                    {prop.type === 'number' && (
                      <div className="app-field-pair">
                        <input
                          aria-label={`${label} Minimum`}
                          inputMode="numeric"
                          onChange={(event) =>
                            setProp(index, { min: event.target.value })
                          }
                          placeholder="Minimum"
                          value={prop.min}
                        />
                        <input
                          aria-label={`${label} Maximum`}
                          inputMode="numeric"
                          onChange={(event) =>
                            setProp(index, { max: event.target.value })
                          }
                          placeholder="Maximum"
                          value={prop.max}
                        />
                      </div>
                    )}
                    {canBeRequired(prop) && (
                      <label className="app-check">
                        <input
                          checked={prop.required}
                          onChange={(event) =>
                            setProp(index, { required: event.target.checked })
                          }
                          type="checkbox"
                        />
                        Required
                      </label>
                    )}
                  </div>
                );
              })}
              <button
                className="btn btn-sm"
                onClick={() => set({ props: [...draft.props, newProp()] })}
                type="button">
                <Plus aria-hidden="true" />
                Add Prop
              </button>
            </EditorSection>

            <EditorSection
              done={
                draft.slots.length > 0 &&
                draft.slots.every((slot) =>
                  camelCaseName.test(slot.name.trim()),
                )
              }
              id="slots"
              onToggle={() => toggleSection('slots')}
              open={openSection === 'slots'}
              summary={plural(draft.slots.length, 'slot')}
              title="Slots">
              <p className="app-field-hint" id="slots-hint">
                Names become camelCase as you leave the field, such as
                mainContent
              </p>
              {draft.slots.map((slot, index) => {
                const label = `Slot ${index + 1}`;
                return (
                  <div className="editor-row" key={index}>
                    <div className="editor-row-main">
                      <NameInput
                        allNames={allNames}
                        hintId="slots-hint"
                        id={`slot-${index + 1}-name`}
                        label={label}
                        onChange={(name) => setSlot(index, { name })}
                        placeholder="children"
                        value={slot.name}
                      />
                      <select
                        aria-label={`${label} Content`}
                        onChange={(event) =>
                          setSlot(index, {
                            contentType: event.target.value as DraftContentType,
                          })
                        }
                        value={slot.contentType}>
                        <option value="text">Text</option>
                        <option value="component">Components</option>
                        <option value="mixed">Text and Components</option>
                      </select>
                      <RemoveButton
                        label={label}
                        onClick={() =>
                          set({
                            slots: draft.slots.filter((_, i) => i !== index),
                          })
                        }
                      />
                    </div>
                  </div>
                );
              })}
              <button
                className="btn btn-sm"
                onClick={() => set({ slots: [...draft.slots, newSlot()] })}
                type="button">
                <Plus aria-hidden="true" />
                Add Slot
              </button>
            </EditorSection>

            <EditorSection
              done={stateCount > 0}
              id="states"
              onToggle={() => toggleSection('states')}
              open={openSection === 'states'}
              summary={plural(stateCount, 'state')}
              title="States">
              <div
                aria-label="Shared States"
                className="app-chip-group"
                role="group">
                {knownStates.map((state) => {
                  const on = draft.states.includes(state);
                  return (
                    <button
                      aria-pressed={on}
                      className="app-chip"
                      key={state}
                      onClick={() =>
                        set({
                          states: on
                            ? draft.states.filter((item) => item !== state)
                            : [...draft.states, state],
                        })
                      }
                      type="button">
                      <span className="app-chip-face">
                        {titleCase(state)}
                        {on && <X aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="app-field">
                <label htmlFor="component-new-states">New States</label>
                <input
                  aria-describedby="component-new-states-hint"
                  id="component-new-states"
                  onBlur={() =>
                    set({ newStates: toCamelCaseList(draft.newStates) })
                  }
                  onChange={(event) => set({ newStates: event.target.value })}
                  value={draft.newStates}
                />
                <p className="app-field-hint" id="component-new-states-hint">
                  Only for states the design system does not have yet, separated
                  by commas
                </p>
              </div>
            </EditorSection>
          </div>
        </section>
      </div>
      <div className="new-component-status">
        <p role="status">
          <span
            aria-hidden="true"
            className="status-dot"
            data-ready={!problem || undefined}
          />
          {creating
            ? 'Creating the component…'
            : (problem ?? 'Ready to create')}
        </p>
        <button
          className="btn btn-primary"
          disabled={Boolean(problem) || creating}
          onClick={create}
          type="button">
          Create Component
        </button>
      </div>
    </>
  );
}
