// Builds one CSS file per theme from tokens/. Only component tokens are emitted;
// foundation and semantic tiers are resolved into them.
import StyleDictionary from 'style-dictionary';
import { readdirSync } from 'node:fs';

const themes = readdirSync('tokens/themes')
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.replace('.json', ''));

StyleDictionary.registerTransform({
  name: 'name/product',
  type: 'name',
  transform: (token) => ['product', ...token.path].join('-'),
});

StyleDictionary.registerTransformGroup({
  name: 'fit-check/css',
  transforms: [
    'attribute/cti',
    'name/product',
    'color/oklch',
    'size/rem',
    'shadow/css/shorthand',
  ],
});

for (const theme of themes) {
  const sd = new StyleDictionary({
    usesDtcg: true,
    source: [
      `tokens/themes/${theme}.json`,
      'tokens/shared.json',
      'tokens/semantic.json',
      'tokens/components/*.json',
    ],
    platforms: {
      css: {
        transformGroup: 'fit-check/css',
        buildPath: 'tokens/build/',
        files: [
          {
            destination: `${theme}.css`,
            format: 'css/variables',
            filter: (token) => token.path[0] === 'button',
            options: {
              outputReferences: false,
              selector: `.product-theme-scope[data-product-theme='${theme}']`,
            },
          },
        ],
      },
    },
    log: { verbosity: 'silent' },
  });
  await sd.buildAllPlatforms();
}
console.log(`Built themes: ${themes.join(', ')}`);
