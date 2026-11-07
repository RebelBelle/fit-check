import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Bell } from 'lucide-react';
import { Icon } from './Icon';

describe('Icon', () => {
  it('is decorative and medium by default', () => {
    const markup = renderToStaticMarkup(createElement(Icon, { icon: Bell }));

    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toMatch(/class="[^"]*\bicon icon-md\b/);
    expect(markup).not.toContain('role="img"');
  });

  it('exposes a labelled icon as an image with its label', () => {
    const markup = renderToStaticMarkup(
      createElement(Icon, { icon: Bell, label: 'Notifications', size: 'lg' }),
    );

    expect(markup).toContain('role="img"');
    expect(markup).toContain('aria-label="Notifications"');
    expect(markup).not.toContain('aria-hidden');
    expect(markup).toContain('icon-lg');
  });
});
