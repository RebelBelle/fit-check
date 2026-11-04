import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Playground } from './Playground';

describe('Playground', () => {
  it('provides a shell sizing boundary without forcing intrinsic content wide', () => {
    const markup = renderToStaticMarkup(
      <Playground
        theme="theme-1"
        preview={<button type="button">Preview action</button>}
        inspector={<div>Controls</div>}
        code={{ component: 'Button', props: '' }}
      />,
    );

    expect(markup).toContain('class="preview-stage"');
    expect(markup).not.toContain('layout-grid preview-stage');
    expect(markup).toContain('<button type="button">Preview action</button>');
  });
});
