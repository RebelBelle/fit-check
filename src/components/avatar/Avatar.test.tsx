import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvatarGroup } from './Avatar';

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
