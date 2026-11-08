// Builds one CSS file per theme from tokens/. Component, control, and layout
// presentation tokens are emitted; foundation values resolve into them.
import StyleDictionary from 'style-dictionary';
import { fileHeader } from 'style-dictionary/utils';
import { globSync, readFileSync, rmSync } from 'node:fs';

const themes = globSync('tokens/themes/*.json')
  .map((file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length))
  .sort();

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

// Each variable carries its source chain, so a person can search the exact
// variable name and follow file › key path hops to the value they can edit.
const sourceOf = (token) => `${token.filePath} › ${token.path.join(' › ')}`;
const referencePattern = /^\{([^}]+)\}$/;

StyleDictionary.registerFormat({
  name: 'css/variables-with-sources',
  format: async ({ dictionary, file, options }) => {
    const byPath = new Map(
      dictionary.unfilteredAllTokens.map((token) => [
        token.path.join('.'),
        token,
      ]),
    );
    const sourceChain = (token) => {
      const value = token.original.$value ?? token.original.value;
      const whole = typeof value === 'string' && referencePattern.exec(value);
      if (whole) {
        const next = byPath.get(whole[1]);
        return next
          ? `${sourceOf(token)} → ${sourceChain(next)}`
          : sourceOf(token);
      }
      // Compound values (such as shadows) can reference tokens inside them.
      const embedded = [...JSON.stringify(value).matchAll(/\{([^}"]+)\}/g)]
        .map((match) => byPath.get(match[1]))
        .filter(Boolean);
      return embedded.length
        ? `${sourceOf(token)} (uses ${embedded.map(sourceChain).join('; ')})`
        : sourceOf(token);
    };
    const lines = dictionary.allTokens.map(
      (token) =>
        `  --${token.name}: ${token.$value ?? token.value}; /* ${sourceChain(token)} */`,
    );
    return `${await fileHeader({ file })}${options.selector} {\n${lines.join('\n')}\n}\n`;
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
            format: 'css/variables-with-sources',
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
// Remove output for deleted themes only after every theme built, so a token
// typo leaves the previous CSS in place instead of an unstyled page.
for (const file of globSync('tokens/build/*.css')) {
  const theme = file.slice(file.lastIndexOf('/') + 1, -'.css'.length);
  if (!themes.includes(theme)) rmSync(file);
}
console.log(`Built themes: ${themes.join(', ')}`);
