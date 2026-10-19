// Builds one CSS file per theme from tokens/. Component tokens and the shared
// control group are emitted; foundation and other semantic tokens resolve into them.
import StyleDictionary from 'style-dictionary';
import { readdirSync, readFileSync } from 'node:fs';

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
    'border/css/shorthand',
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
            filter: (token) =>
              token.path[0] === 'control' ||
              token.filePath.includes('/components/'),
            options: {
              outputReferences: false,
              selector: `.product-theme-scope[data-product-theme='${theme}']`,
            },
          },
        ],
      },
    },
    log: { verbosity: 'verbose' },
  });
  await sd.buildAllPlatforms();

  const bad = readFileSync(`tokens/build/${theme}.css`, 'utf8').match(
    /\[object Object\]|\bundefined\b|\bNaN\b|\{[\w.-]+\}/,
  );

  if (bad) throw new Error(`${theme}.css contains "${bad[0]}"`);
}
console.log(`Built themes: ${themes.join(', ')}`);
