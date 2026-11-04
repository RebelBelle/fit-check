import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button loading state', () => {
  it('keeps the active variant and label while showing a busy spinner', () => {
    const markup = renderToStaticMarkup(
      <Button loading variant="secondary">
        Save changes
      </Button>,
    );

    expect(markup).toContain('button-secondary button-md is-loading');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain(
      '<span class="button-loading-content">Save changes</span>',
    );
    expect(markup).toContain('button-loading-icon"');
    expect(markup).not.toContain('disabled=""');
  });

  it('keeps an explicitly disabled button disabled', () => {
    const markup = renderToStaticMarkup(<Button disabled>Save changes</Button>);

    expect(markup).toContain('disabled=""');
    expect(markup).not.toContain('aria-busy="true"');
  });
});
