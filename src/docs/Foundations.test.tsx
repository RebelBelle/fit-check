// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import contrastNotes from '../../tokens/build/contrast.json';
import { productThemes } from '../theming/types';
import { ColorsPage } from './Foundations';

const notes = contrastNotes as Record<string, { colors: object }>;

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe('ColorsPage contrast notes', () => {
  it.each(productThemes)('flags each low color in %s', (theme) => {
    const container = document.createElement('div');
    const root = createRoot(container);
    act(() => root.render(createElement(ColorsPage, { theme })));
    expect(container.querySelectorAll('.contrast-flag')).toHaveLength(
      Object.keys(notes[theme].colors).length,
    );
    act(() => root.unmount());
  });
});
