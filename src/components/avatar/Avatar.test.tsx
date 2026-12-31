// @vitest-environment jsdom
/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Avatar, AvatarGroup } from './Avatar';

const render = (element: ReactElement) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(element);
  return host.firstElementChild as HTMLElement;
};

const imageAvatar = <Avatar name="Jordan Lee" src="/jordan.png" />;
const initialsAvatar = <Avatar name="Jordan Lee" />;
const placeholderAvatar = <Avatar />;

// Relative luminance of an `oklch(L C H)` token value, clamped to sRGB.
const luminance = (oklch: string) => {
  const [lightness, chroma, hue] = oklch.split(/\s+/).map(Number);
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [red, green, blue] = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

describe('Avatar accessibility', () => {
  it("exposes the person's name as the accessible name, or 'Unknown person' when name is missing or blank", () => {
    expect(render(initialsAvatar).getAttribute('aria-label')).toBe(
      'Jordan Lee',
    );
    expect(render(placeholderAvatar).getAttribute('aria-label')).toBe(
      'Unknown person',
    );
    expect(render(<Avatar name="   " />).getAttribute('aria-label')).toBe(
      'Unknown person',
    );
  });

  it('treats the nested profile image and placeholder icon as decorative', () => {
    expect(render(imageAvatar).querySelector('img')?.getAttribute('alt')).toBe(
      '',
    );
    expect(
      render(placeholderAvatar)
        .querySelector('svg')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('uses a span with role img as the root for image, initials, and placeholder content', () => {
    for (const avatar of [imageAvatar, initialsAvatar, placeholderAvatar]) {
      const root = render(avatar);
      expect(root.tagName).toBe('SPAN');
      expect(root.getAttribute('role')).toBe('img');
    }
  });

  it('exposes no accessible description', () => {
    for (const avatar of [imageAvatar, initialsAvatar, placeholderAvatar]) {
      const root = render(avatar);
      for (const element of [root, ...root.querySelectorAll('*')]) {
        expect(element.hasAttribute('aria-describedby')).toBe(false);
        expect(element.hasAttribute('aria-description')).toBe(false);
        expect(element.hasAttribute('title')).toBe(false);
      }
    }
  });

  it('initials meet 4.5:1 on every background except the brand color', () => {
    // Initials show on the three name-based tones; the placeholder shows an icon.
    const tones = [
      'primary-background',
      'primary-background-middle',
      'primary-background-end',
      'primary-background-hover',
      'primary-background-hover-middle',
      'primary-background-hover-end',
      'accent-background',
      'accent-background-end',
    ];
    // Vitest blanks CSS imports, so the built theme files are read from disk.
    const buildDirectory = resolve(
      import.meta.dirname,
      '../../../tokens/build',
    );
    const themes = readdirSync(buildDirectory).filter((file) =>
      /^theme-.+\.css$/.test(file),
    );
    expect(themes.length).toBeGreaterThan(0);

    for (const theme of themes) {
      const css = readFileSync(resolve(buildDirectory, theme), 'utf8');
      const color = (name: string) => {
        const value = new RegExp(`--product-${name}: oklch\\(([^)]+)\\)`).exec(
          css,
        )?.[1];
        expect(value, `${theme} defines ${name}`).toBeDefined();
        return value!;
      };
      // Like buttons, a theme's own primary and button colors are kept as set:
      // the token build warns when white text on one is low contrast
      const brand = [
        'action-primary-background',
        'action-primary-background-end',
        'action-primary-hover',
        'action-primary-hover-end',
        'button-primary-background',
        'button-primary-background-middle',
        'button-primary-hover',
        'button-primary-hover-middle',
      ].map(color);
      const initials = color('avatar-foreground');
      const onBrand = initials === color('action-primary-foreground');
      const foreground = luminance(initials);
      for (const tone of tones) {
        const value = color(`avatar-${tone}`);
        if (onBrand && brand.includes(value)) continue;
        const background = luminance(value);
        const ratio =
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05);
        expect(ratio, `${theme} ${tone}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('AvatarGroup', () => {
  it('limits visible avatars and calculates the accessible overflow count', () => {
    const avatars = Array.from({ length: 50 }, (_, index) => ({
      name: `Person ${index + 1}`,
    }));
    const markup = renderToStaticMarkup(
      <AvatarGroup avatars={avatars} maxVisible={3} />,
    );

    expect(markup.match(/class="avatar-group-item"/g)).toHaveLength(3);
    expect(markup).toContain('>+47</span>');
    expect(markup).toContain('aria-label="47 more people"');
  });

  it.each([2, 3])(
    'omits the overflow badge when maxVisible is %s for two avatars',
    (maxVisible) => {
      const markup = renderToStaticMarkup(
        <AvatarGroup
          avatars={[{ name: 'Jordan Lee' }, { name: 'Morgan Shah' }]}
          maxVisible={maxVisible}
        />,
      );

      expect(markup).not.toContain('avatar-group-overflow');
      expect(markup).not.toContain('>+0</span>');
      expect(markup).not.toContain('>-1</span>');
    },
  );

  it('shows every avatar when maxVisible is omitted', () => {
    const markup = renderToStaticMarkup(
      <AvatarGroup
        avatars={[{ name: 'Jordan Lee' }, { name: 'Morgan Shah' }]}
      />,
    );

    expect(markup.match(/class="avatar-group-item"/g)).toHaveLength(2);
    expect(markup).not.toContain('avatar-group-overflow');
  });
});
