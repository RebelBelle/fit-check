import type { ReactNode } from 'react';
import { componentContractsByExampleSlug } from './componentContracts';
import { JsonCode } from './JsonCode';
import {
  checkDraft,
  draftToContract,
  list,
  newProp,
  newSlot,
  sharedStates,
  type ComponentDraft,
  type DraftContentType,
  type DraftProp,
  type DraftPropType,
  type DraftSlot,
} from './newComponentDraft';

// What the design system already has, offered as picks so people choose
// rather than invent.
const contracts = Object.values(componentContractsByExampleSlug);
const knownStates = sharedStates(contracts);
const knownComponents = [...new Set(contracts.map(({ name }) => name))].sort();

// focusVisible → Focus Visible
const titleCase = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (first) => first.toUpperCase());

// A labelled set of on/off chips for picking several options.
function ChipPicker({
  id,
  label,
  hint,
  options,
  selected,
  format = (option) => option,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  options: readonly string[];
  selected: readonly string[];
  format?: (option: string) => string;
  onChange: (selected: string[]) => void;
}) {
  return (
    <div className="new-component-field">
      <span className="new-component-label" id={id}>
        {label}
      </span>
      <div
        aria-describedby={`${id}-hint`}
        aria-labelledby={id}
        className="new-component-chips"
        role="group">
        {options.map((option) => {
          const on = selected.includes(option);
          return (
            <button
              aria-pressed={on}
              className="app-chip"
              key={option}
              onClick={() =>
                onChange(
                  on
                    ? selected.filter((item) => item !== option)
                    : [...selected, option],
                )
              }
              type="button">
              <span className="app-chip-face">{format(option)}</span>
            </button>
          );
        })}
      </div>
      <p className="new-component-hint" id={`${id}-hint`}>
        {hint}
      </p>
    </div>
  );
}

// Field ids stay unique across repeated rows, e.g. prop-2-name.
function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="new-component-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && (
        <p className="new-component-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function NewComponentForm({
  draft,
  onChange,
}: {
  draft: ComponentDraft;
  onChange: (draft: ComponentDraft) => void;
}) {
  const result = checkDraft(draft);
  const json = JSON.stringify(draftToContract(draft), null, 2);
  const set = (patch: Partial<ComponentDraft>) => {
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

  return (
    <div className="new-component-form">
      <header className="new-component-header">
        <h2 className="side-panel-title">New Component</h2>
        <p className="new-component-hint">
          Describe it here; the page fills in as you go.
        </p>
      </header>

      <Field id="component-name" label="Name">
        <input
          id="component-name"
          onChange={(event) => set({ name: event.target.value })}
          placeholder="Status Badge"
          value={draft.name}
        />
      </Field>
      <Field id="component-purpose" label="Purpose">
        <textarea
          id="component-purpose"
          onChange={(event) => set({ purpose: event.target.value })}
          placeholder="Shows a short status next to related content."
          rows={2}
          value={draft.purpose}
        />
      </Field>

      <section aria-labelledby="new-component-props">
        <h3 className="section-kicker" id="new-component-props">
          Props
        </h3>
        {draft.props.map((prop, index) => {
          const id = `prop-${index + 1}`;
          return (
            <fieldset className="new-component-row" key={index}>
              <legend>Prop {index + 1}</legend>
              <Field id={`${id}-name`} label="Name">
                <input
                  id={`${id}-name`}
                  onChange={(event) =>
                    setProp(index, { name: event.target.value })
                  }
                  placeholder="tone"
                  value={prop.name}
                />
              </Field>
              <Field id={`${id}-type`} label="Type">
                <select
                  id={`${id}-type`}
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
              </Field>
              {prop.type === 'enum' && (
                <Field
                  hint="Separate values with commas"
                  id={`${id}-values`}
                  label="Values">
                  <input
                    aria-describedby={`${id}-values-hint`}
                    id={`${id}-values`}
                    onChange={(event) =>
                      setProp(index, { values: event.target.value })
                    }
                    placeholder="neutral, danger"
                    value={prop.values}
                  />
                </Field>
              )}
              {prop.type === 'number' && (
                <div className="new-component-pair">
                  <Field id={`${id}-min`} label="Minimum">
                    <input
                      id={`${id}-min`}
                      inputMode="numeric"
                      onChange={(event) =>
                        setProp(index, { min: event.target.value })
                      }
                      value={prop.min}
                    />
                  </Field>
                  <Field id={`${id}-max`} label="Maximum">
                    <input
                      id={`${id}-max`}
                      inputMode="numeric"
                      onChange={(event) =>
                        setProp(index, { max: event.target.value })
                      }
                      value={prop.max}
                    />
                  </Field>
                </div>
              )}
              <Field id={`${id}-default`} label="Default">
                <input
                  id={`${id}-default`}
                  onChange={(event) =>
                    setProp(index, { default: event.target.value })
                  }
                  value={prop.default}
                />
              </Field>
              <Field id={`${id}-description`} label="Description">
                <input
                  id={`${id}-description`}
                  onChange={(event) =>
                    setProp(index, { description: event.target.value })
                  }
                  value={prop.description}
                />
              </Field>
              <label className="new-component-check">
                <input
                  checked={prop.required}
                  onChange={(event) =>
                    setProp(index, { required: event.target.checked })
                  }
                  type="checkbox"
                />
                Required
              </label>
              {prop.type === 'enum' && (
                <label className="new-component-check">
                  <input
                    checked={prop.variant}
                    onChange={(event) =>
                      setProp(index, { variant: event.target.checked })
                    }
                    type="checkbox"
                  />
                  Show as a visual variant
                </label>
              )}
              <button
                className="btn"
                onClick={() =>
                  set({ props: draft.props.filter((_, i) => i !== index) })
                }
                type="button">
                Remove Prop {index + 1}
              </button>
            </fieldset>
          );
        })}
        <button
          className="btn"
          onClick={() => set({ props: [...draft.props, newProp()] })}
          type="button">
          Add Prop
        </button>
      </section>

      <section aria-labelledby="new-component-slots">
        <h3 className="section-kicker" id="new-component-slots">
          Slots
        </h3>
        {draft.slots.map((slot, index) => {
          const id = `slot-${index + 1}`;
          return (
            <fieldset className="new-component-row" key={index}>
              <legend>Slot {index + 1}</legend>
              <Field id={`${id}-name`} label="Name">
                <input
                  id={`${id}-name`}
                  onChange={(event) =>
                    setSlot(index, { name: event.target.value })
                  }
                  placeholder="children"
                  value={slot.name}
                />
              </Field>
              <Field id={`${id}-content`} label="Content">
                <select
                  id={`${id}-content`}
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
              </Field>
              {slot.contentType !== 'text' && (
                <ChipPicker
                  hint="Existing components this slot is meant for"
                  id={`${id}-components`}
                  label="Can Hold"
                  onChange={(components) => setSlot(index, { components })}
                  options={knownComponents}
                  selected={slot.components}
                />
              )}
              <Field id={`${id}-description`} label="Description">
                <input
                  id={`${id}-description`}
                  onChange={(event) =>
                    setSlot(index, { description: event.target.value })
                  }
                  value={slot.description}
                />
              </Field>
              <label className="new-component-check">
                <input
                  checked={slot.required}
                  onChange={(event) =>
                    setSlot(index, { required: event.target.checked })
                  }
                  type="checkbox"
                />
                Required
              </label>
              <button
                className="btn"
                onClick={() =>
                  set({ slots: draft.slots.filter((_, i) => i !== index) })
                }
                type="button">
                Remove Slot {index + 1}
              </button>
            </fieldset>
          );
        })}
        <button
          className="btn"
          onClick={() => set({ slots: [...draft.slots, newSlot()] })}
          type="button">
          Add Slot
        </button>
      </section>

      <section aria-labelledby="new-component-states">
        <h3 className="section-kicker" id="new-component-states">
          States
        </h3>
        <ChipPicker
          format={titleCase}
          hint="How it can look or behave, shared with other components"
          id="component-states"
          label="Shared States"
          onChange={(states) => set({ states })}
          options={knownStates}
          selected={draft.states}
        />
        <Field
          hint="Only for states the design system does not have yet, separated by commas"
          id="component-new-states"
          label="New States">
          <input
            aria-describedby="component-new-states-hint"
            id="component-new-states"
            onChange={(event) => set({ newStates: event.target.value })}
            value={draft.newStates}
          />
        </Field>
      </section>

      <section aria-labelledby="new-component-json">
        <h3 className="section-kicker" id="new-component-json">
          JSON
        </h3>
        <p className="new-component-hint" role="status">
          {'contract' in result
            ? 'Ready to create; copy the JSON from the corner icon'
            : result.problem}
        </p>
        <JsonCode
          copyable
          copyDisabled={!('contract' in result)}
          json={json}
          title="Component"
        />
      </section>
    </div>
  );
}

// The draft's page: headings follow the form; content areas wait for creation.
export function NewComponentPage({ draft }: { draft: ComponentDraft }) {
  const props = draft.props.length;
  const states = new Set([...draft.states, ...list(draft.newStates)]).size;
  const counts = [
    `${props} ${props === 1 ? 'prop' : 'props'}`,
    `${states} ${states === 1 ? 'state' : 'states'}`,
  ].join(' and ');

  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          Components <span aria-hidden="true">/</span> New Component
        </div>
      </div>
      <section className="page-heading">
        <h1>{draft.name.trim() || 'New Component'}</h1>
        <p className="component-purpose">
          {draft.purpose.trim() || 'Describe what it is for in the form.'}
        </p>
      </section>
      <div className="page-content">
        {[
          ['Preview', 'The preview appears once the component is created.'],
          [
            'Playground',
            `Controls appear for each prop and state; ${counts} so far.`,
          ],
          [
            'Accessibility',
            'Accessibility claims are added once the component exists.',
          ],
        ].map(([title, message]) => (
          <section
            aria-labelledby={`draft-${title.toLowerCase()}`}
            className="page-section"
            key={title}>
            <div className="section-kicker" id={`draft-${title.toLowerCase()}`}>
              {title}
            </div>
            <p className="draft-empty">{message}</p>
          </section>
        ))}
      </div>
    </>
  );
}
