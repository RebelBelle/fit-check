// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { NewComponentPage } from './NewComponent';
import { emptyDraft, newProp, type ComponentDraft } from './newComponentDraft';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function Editor({ initial }: { initial: ComponentDraft }) {
  const [draft, setDraft] = useState(initial);
  return (
    <NewComponentPage
      draft={draft}
      onChange={setDraft}
      sidePanelToggles={null}
    />
  );
}

const render = (draft: ComponentDraft = emptyDraft) => {
  const container = document.body.appendChild(document.createElement('div'));
  act(() => createRoot(container).render(<Editor initial={draft} />));
  return container;
};

const button = (container: HTMLElement, name: string) =>
  [...container.querySelectorAll('button')].find(
    (element) => element.textContent?.trim() === name,
  )!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('NewComponentPage', () => {
  it('marks the name complete only once it is a Title Case name', () => {
    const named = render({ ...emptyDraft, name: 'Status Badge' });
    expect(named.querySelector('h1 [role="img"]')?.ariaLabel).toBe('Complete');
    const unnamed = render();
    expect(unnamed.querySelector('h1 [role="img"]')?.ariaLabel).toBe(
      'Not complete',
    );
  });

  it('turns an enum prop into a control that sets its default', () => {
    const container = render({
      ...emptyDraft,
      name: 'Status Badge',
      props: [
        { ...newProp(), name: 'tone', type: 'enum', values: 'neutral, danger' },
      ],
    });
    const wireframe = container.querySelector('.draft-wireframe-pill');
    expect(wireframe?.textContent).toBe('Status Badge · Neutral');

    act(() => button(container, 'danger').click());
    expect(wireframe?.textContent).toBe('Status Badge · Danger');
  });

  it('formats a prop name as camelCase when you leave it', () => {
    const container = render({
      ...emptyDraft,
      props: [{ ...newProp(), name: 'Icon Position' }],
    });
    const input = container.querySelector<HTMLInputElement>('#prop-1-name')!;
    expect(input.getAttribute('aria-invalid')).toBeNull();

    act(() => {
      input.focus();
      input.blur();
    });
    expect(input.value).toBe('iconPosition');
  });

  it('explains a prop name that formatting cannot fix', () => {
    const container = render({
      ...emptyDraft,
      props: [{ ...newProp(), name: '2 columns' }],
    });
    const input = container.querySelector('#prop-1-name');
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(container.querySelector('#prop-1-name-error')?.textContent).toBe(
      'Start with a letter',
    );
  });

  it('opens one section at a time', () => {
    const container = render();
    const expanded = () =>
      [...container.querySelectorAll('[aria-expanded="true"]')].map(
        (element) =>
          element.querySelector('.editor-section-title')?.textContent,
      );
    expect(expanded()).toEqual(['Props']);

    act(() =>
      container
        .querySelector<HTMLButtonElement>('[aria-controls="editor-states"]')!
        .click(),
    );
    expect(expanded()).toEqual(['States']);
  });
});
