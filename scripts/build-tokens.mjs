// Builds one CSS file per theme from tokens/. Component, control, and layout
// presentation tokens are emitted; foundation values resolve into them.
import StyleDictionary from 'style-dictionary';
import { globSync, readFileSync, rmSync } from 'node:fs';

const themes = globSync('tokens/themes/*.json')
  .map((file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length))
  .sort();

for (const file of globSync('tokens/build/*.css')) rmSync(file);

StyleDictionary.registerTransform({
  name: 'name/product',
  type: 'name',
  transform: (token) => ['product', ...token.path].join('-'),
});

StyleDictionary.registerTransform({
  name: 'duration/css',
  type: 'value',
  transitive: true,
  filter: (token) => token.original.$type === 'duration',
  transform: (token) => {
    const value = token.value ?? token.original.$value;
    if (typeof value === 'string') return value;
    return `${value.value}${value.unit}`;
  },
});

StyleDictionary.registerTransformGroup({
  name: 'fit-check/css',
  transforms: [
    'attribute/cti',
    'name/product',
    'color/oklch',
    'size/rem',
    'duration/css',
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
              [
                'border',
                'control',
                'layout',
                'motion',
                'radius',
                'surface',
              ].includes(token.path[0]) ||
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
