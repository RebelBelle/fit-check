// Builds one CSS file per theme from tokens/. Semantic and component tokens
// are emitted; foundation values resolve into them. A theme file may also
// override any emitted token by using the same path.
import StyleDictionary from 'style-dictionary';
import { fileHeader } from 'style-dictionary/utils';
import { globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const themes = globSync('tokens/themes/*.json')
  .map((file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length))
  .sort();

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const tokenPaths = (tree, path = []) =>
  Object.entries(tree).flatMap(([key, value]) => {
    if (key.startsWith('$') || typeof value !== 'object') return [];
    return '$value' in value
      ? [[...path, key].join('.')]
      : tokenPaths(value, [...path, key]);
  });

const baseFiles = [
  'tokens/semantic.json',
  ...globSync('tokens/components/*.json').sort(),
];
const emitted = new Set(
  baseFiles
    .flatMap((file) => tokenPaths(readJson(file)))
    // Breakpoints build as Sass only, below, so a theme can't change them
    .filter((path) => !path.startsWith('breakpoint.')),
);
// Everything else in a theme file is a foundation value. An override that
// matches no token would be silently ignored, so it fails the build.
const foundationGroups = [
  'color',
  'border-radius',
  'border-width',
  'space',
  'font-size',
  'font-family',
];
const checkOverrides = (theme) => {
  const unknown = tokenPaths(readJson(`tokens/themes/${theme}.json`)).filter(
    (path) =>
      !foundationGroups.includes(path.split('.')[0]) && !emitted.has(path),
  );
  if (unknown.length) {
    throw new Error(`${theme} overrides unknown tokens: ${unknown.join(', ')}`);
  }
};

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
    return `${value.value}${value.unit}`;
  },
});

// Each theme file defines one seed per color scale. The build expands every
// seed into the same even lightness steps, so themes never hand-tune a step.
// Chroma peaks at the seed's lightness and tapers to zero at black and white.
// A theme without an accent seed, its second color, uses the brand seed.
const scaleSteps = {
  0: 1,
  50: 0.97,
  100: 0.94,
  200: 0.88,
  300: 0.8,
  400: 0.72,
  500: 0.66,
  600: 0.58,
  700: 0.5,
  800: 0.42,
  900: 0.34,
  950: 0.26,
};
// Shadows are the darkest neutral step at these alphas (percent), so they
// follow each theme's neutral seed instead of a fixed tint.
const shadowStep = 950;
const shadowAlphas = [8, 10, 14, 16];

// Like Bootstrap's $spacer, each theme sets a few base sizes and the build
// multiplies them into named steps. Change a base to rescale everything that
// uses it. Control heights step by 8px at the default unit.
const dimensionScales = [
  {
    base: 'space.unit',
    target: 'space',
    steps: { xs: 1, sm: 2, md: 3, lg: 4, xl: 6 },
  },
  {
    base: 'space.unit',
    target: 'size.control',
    steps: { sm: 8, md: 10, lg: 12 },
  },
  {
    base: 'space.unit',
    target: 'size.indicator',
    steps: { sm: 4, md: 4.5, lg: 5.5 },
  },
  {
    base: 'font-size.base',
    target: 'font-size',
    steps: { xs: 0.75, sm: 0.875, md: 1, lg: 1.25, xl: 1.5 },
  },
];

// A theme sets its primary and status colors exactly. The build never changes
// them; it warns when one is below its WCAG AA contrast with white, and lists
// the same colors in contrast.json for the docs site.
const toLinearSrgb = ([lightness, chroma, hue]) => {
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};

const inSrgbGamut = (color) =>
  toLinearSrgb(color).every(
    (channel) => channel >= -1e-6 && channel <= 1 + 1e-6,
  );

const luminance = (color) => {
  const [r, g, b] = toLinearSrgb(color).map((channel) =>
    Math.min(1, Math.max(0, channel)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (first, second) => {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
};

// White text sits on the primary and danger colors (WCAG 4.5:1). The other
// status colors mark icons, dots, and edges on white (3:1), as does the focus
// color on a focused field's border.
const contrastTargets = {
  'action.primary.background': 4.5,
  'action.primary.background-end': 4.5,
  'action.primary.hover': 4.5,
  'action.primary.hover-end': 4.5,
  'action.danger.hover': 4.5,
  danger: 4.5,
  info: 3,
  success: 3,
  warning: 3,
  'control.focus': 3,
};

// Returns each low color's use and ratio, keyed by token path
const warnLowContrast = (theme, css) => {
  const color = (name) =>
    new RegExp(`--product-${name}: oklch\\(([^)]+)\\)`)
      .exec(css)[1]
      .split(' ')
      .map(Number);
  const white = color('action-primary-foreground');
  // Button and avatar colors a theme sets apart from the action colors
  const fillTargets = overrides
    .map(([path]) => path)
    .filter((path) =>
      /^(button|avatar)\.primary\.(background|hover|background-hover)(-middle|-end)?$/.test(
        path,
      ),
    )
    .map((path) => [path, 4.5]);
  const low = {};
  for (const [path, target] of [
    ...Object.entries(contrastTargets),
    ...fillTargets,
  ]) {
    const name = path.replaceAll('.', '-');
    const ratio = contrast(white, color(name));
    if (ratio < target) {
      low[path] = {
        use:
          target === 4.5 ? 'text' : path === 'control.focus' ? 'focus' : 'icon',
        ratio: Number(ratio.toFixed(2)),
      };
      console.warn(
        `Warning: ${theme} --product-${name} has ${ratio.toFixed(2)}:1 contrast with white, below ${target}:1`,
      );
    }
  }
  return low;
};

const scaleStep = ([seedLightness, seedChroma, hue], lightness) => {
  const factor =
    lightness >= seedLightness
      ? (1 - lightness) / (1 - seedLightness)
      : lightness / seedLightness;
  // Reduce chroma until the step fits sRGB, keeping lightness and hue.
  let low = 0;
  let high = seedChroma * factor;
  if (!inSrgbGamut([lightness, high, hue])) {
    for (let i = 0; i < 20; i += 1) {
      const mid = (low + high) / 2;
      if (inSrgbGamut([lightness, mid, hue])) low = mid;
      else high = mid;
    }
    high = low;
  }
  return [lightness, Number(high.toFixed(4)), hue];
};

const generatedFrom = (seedPath) => ({
  'fit-check': { generatedFrom: seedPath },
});

// A theme override replaces the whole default value. Merged key by key, a color
// without alpha would keep the alpha of a transparent default.
let overrides = [];
const tokenAt = (tokens, path) =>
  path.split('.').reduce((node, key) => node?.[key], tokens);
const resolved = (tokens, value) => {
  const whole = typeof value === 'string' && /^\{([^}]+)\}$/.exec(value);
  return whole ? resolved(tokens, tokenAt(tokens, whole[1]).$value) : value;
};

// A plain header or footer drops its padding on the body's side, which the body
// already spaces. One with a divider or a color of its own keeps it.
const bodySides = {
  header: 'padding-block-end',
  footer: 'padding-block-start',
};
const padEdgedParts = (tokens) => {
  for (const block of ['dialog', 'drawer']) {
    for (const [name, property] of Object.entries(bodySides)) {
      const part = tokens[block]?.[name];
      const path = `${block}.${name}.${property}`;
      if (!part || overrides.some(([override]) => override === path)) continue;
      const value = (key) => resolved(tokens, part[key].$value);
      const edged =
        value('divider-width').value !== 0 ||
        value('background').alpha !== 0 ||
        value('background-end').alpha !== 0;
      if (edged) part[property].$value = `{${block}.${name}.padding}`;
    }
  }
};

// The close button places itself until a theme gives it a length, which then
// needs the dimension type to build.
const typeCloseInsets = (tokens) => {
  for (const block of ['dialog', 'drawer']) {
    for (const side of ['inset-block-start', 'inset-inline-end']) {
      const token = tokens[block]?.close?.[side];
      if (token && resolved(tokens, token.$value).unit) {
        token.$type = 'dimension';
      }
    }
  }
};

// The midpoint of two oklch colors in oklab, where CSS blends gradients
const midpoint = (first, second) => {
  const [a, b] = [first, second].map(({ components: [l, c, h] }) => {
    const radians = (h * Math.PI) / 180;
    return [l, c * Math.cos(radians), c * Math.sin(radians)];
  });
  const [l, x, y] = a.map((value, i) => (value + b[i]) / 2);
  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return {
    colorSpace: 'oklch',
    components: [l, Math.hypot(x, y), hue].map((n) => Number(n.toFixed(4))),
  };
};

// A button or avatar gradient with no middle color of its own reads as two
// colors
const fillGradientMiddles = (tokens) => {
  for (const [component, middle, start, end] of [
    ['button', 'background-middle', 'background', 'background-end'],
    ['button', 'hover-middle', 'hover', 'hover-end'],
    ['avatar', 'background-middle', 'background', 'background-end'],
    [
      'avatar',
      'background-hover-middle',
      'background-hover',
      'background-hover-end',
    ],
  ]) {
    const primary = tokens[component]?.primary;
    const path = `${component}.primary.${middle}`;
    if (!primary || overrides.some(([override]) => override === path)) continue;
    primary[middle].$value = midpoint(
      resolved(tokens, primary[start].$value),
      resolved(tokens, primary[end].$value),
    );
  }
};

StyleDictionary.registerPreprocessor({
  name: 'theme/overrides',
  preprocessor: (tokens) => {
    for (const [path, value] of overrides) tokenAt(tokens, path).$value = value;
    padEdgedParts(tokens);
    fillGradientMiddles(tokens);
    typeCloseInsets(tokens);
    return tokens;
  },
});

StyleDictionary.registerPreprocessor({
  name: 'color-scales/from-seeds',
  preprocessor: (tokens) => {
    if (tokens.color?.brand) {
      const { brand, accent = {} } = tokens.color;
      const from = accent.seed ? 'accent' : 'brand';
      const source = accent.seed ?? brand.seed;
      const derived = ($type, $value) => ({
        $type,
        $value,
        filePath: source.filePath,
        isSource: true,
      });
      tokens.color.accent = {
        ...accent,
        main: {
          ...derived('color', source.$value),
          $extensions: generatedFrom(`color.${from}.seed`),
        },
        strength: derived('number', accent.seed ? 1 : 0),
      };
    }
    for (const [name, scale] of Object.entries(tokens.color ?? {})) {
      const from = name === 'accent' && !scale.seed ? 'brand' : name;
      const seed = tokens.color[from].seed;
      if (!seed?.$value) continue;
      const seedPath = `color.${from}.seed`;
      const steps = Object.entries(scaleSteps).map(([step, lightness]) => [
        step,
        scaleStep(seed.$value.components, lightness),
      ]);
      for (const [step, components] of steps) {
        scale[step] = {
          $type: 'color',
          $value: { colorSpace: 'oklch', components },
          $extensions: generatedFrom(seedPath),
          filePath: seed.filePath,
          isSource: true,
        };
      }
    }
    const neutralSeed = tokens.color?.neutral?.seed;
    if (neutralSeed) {
      const shadowColor = tokens.color.neutral[shadowStep].$value;
      tokens.color.shadow = Object.fromEntries(
        shadowAlphas.map((alpha) => [
          alpha,
          {
            $type: 'color',
            $value: { ...shadowColor, alpha: alpha / 100 },
            $extensions: generatedFrom(`color.neutral.${shadowStep}`),
            filePath: neutralSeed.filePath,
            isSource: true,
          },
        ]),
      );
    }
    for (const { base, target, steps } of dimensionScales) {
      const baseToken = base
        .split('.')
        .reduce((node, key) => node?.[key], tokens);
      if (!baseToken?.$value) continue;
      const parent = target
        .split('.')
        .reduce((node, key) => (node[key] ??= {}), tokens);
      for (const [step, multiplier] of Object.entries(steps)) {
        parent[step] = {
          $type: 'dimension',
          $value: {
            value: Number((baseToken.$value.value * multiplier).toFixed(4)),
            unit: baseToken.$value.unit,
          },
          $extensions: generatedFrom(base),
          filePath: baseToken.filePath,
          isSource: true,
        };
      }
    }
    return tokens;
  },
});

// Dark colors are calculated from the light ones: see CONTRIBUTING.md.
const darkSurfaceStep = 950;
// Brand and status colors, never made darker
const vividChroma = 0.08;
// Fills with text on them don't change
const fillTokens =
  /^(action\.primary|button\.(primary|danger)|avatar|gradient\.fill)\./;
const scrimTokens = /(backdrop|close-outside)/;
const shadowBoost = 2;
// Lightness added per raised level
const raiseStep = 0.04;
const statusColors = ['danger', 'success', 'warning', 'info'];
// What a status color must reach on a raised surface, if it did so in light
const statusContrast = 4.5;
const raisedTokens = [
  'card.background',
  'dialog.background',
  'drawer.background',
];
// Raised two levels, only where the theme gives them a shadow
const raisedByShadow = {
  'button.secondary.background': 'button.shadow',
  'segmented-control.selected.background': 'segmented-control.selected.shadow',
  'tooltip.background': 'tooltip.shadow',
};
// Raised parts that share a variable with flat ones
const raisedParts = {
  '.toast': { 'callout.background': 1 },
  '.dropdown-menu': { 'surface.default': 1, 'surface.hover': 2 },
  '.combobox-popup': { 'surface.default': 1, 'surface.hover': 2 },
};
// Also get a hairline edge, as shadows barely show on dark
const edgedTokens = /^(card|dialog|drawer|toast)\.shadow$/;

const parseColor = (value) => {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(
    value,
  );
  return match && { color: match.slice(1, 4).map(Number), alpha: match[4] };
};

// Gamut-safe color at a lightness, keeping as much chroma as fits
const atLightness = ([, chroma, hue], lightness) => {
  let low = 0;
  let high = chroma;
  if (!inSrgbGamut([lightness, high, hue])) {
    for (let i = 0; i < 20; i += 1) {
      const mid = (low + high) / 2;
      if (inSrgbGamut([lightness, mid, hue])) low = mid;
      else high = mid;
    }
    high = low;
  }
  return [lightness, high, hue];
};

const toCss = ([lightness, chroma, hue]) =>
  `oklch(${lightness.toFixed(4)} ${chroma.toFixed(4)} ${hue.toFixed(2)})`;

const shadowColor = /oklch\([^)/]*\/ ([\d.]+)\)/g;
const hasShadow = (value) =>
  [...value.matchAll(shadowColor)].some(([, alpha]) => Number(alpha) > 0);
const darkShadow = (value) =>
  value.replace(
    shadowColor,
    (_, alpha) =>
      `oklch(0% 0 0 / ${Number(Math.min(1, alpha * shadowBoost).toFixed(2))})`,
  );

// The dark values that differ from light, keyed by token path
const darkColors = (tokens, seed) => {
  const colors = new Map(
    tokens
      .filter((token) => (token.$type ?? token.type) === 'color')
      .map((token) => [token.path.join('.'), parseColor(token.$value)])
      .filter(([, parsed]) => parsed),
  );
  const values = new Map(
    tokens.map((token) => [token.path.join('.'), token.$value]),
  );
  const surface = colors.get('surface.default').color;
  const darkSurface = scaleStep(seed, scaleSteps[darkSurfaceStep]);
  const isVivid = (color) => color[1] >= vividChroma;

  // A theme's own brand fills, and the text on them, don't change
  const fills = new Set();
  for (const [path, { color, alpha }] of colors) {
    if (!path.endsWith('.background') || alpha !== undefined) continue;
    if (!isVivid(color) || contrast(color, surface) < 3) continue;
    const part = path.slice(0, -'background'.length);
    for (const other of colors.keys()) {
      if (other.startsWith(part)) fills.add(other);
    }
  }

  const relight = (color) => {
    const mirrored = Math.min(1, darkSurface[0] + surface[0] - color[0]);
    if (isVivid(color) && color[0] >= mirrored) return color;
    // Untinted colors take the neutral tint
    const tinted = color[1] < 0.001 ? darkSurface : color;
    return atLightness(tinted, mirrored);
  };

  const dark = new Map();
  for (const [path, { color, alpha }] of colors) {
    if (fills.has(path) || fillTokens.test(path) || scrimTokens.test(path))
      continue;
    if (alpha !== undefined) continue;
    const next = path === 'surface.default' ? darkSurface : relight(color);
    if (next !== color) dark.set(path, toCss(next));
  }

  const raised = (level) =>
    toCss(atLightness(darkSurface, darkSurface[0] + level * raiseStep));
  // A raised surface is lighter, so status colors are lightened until they
  // read on the highest one as well as in light
  const statuses = new Set(statusColors.map((name) => values.get(name)));
  const highest = atLightness(darkSurface, darkSurface[0] + 2 * raiseStep);
  for (const [path, { color }] of colors) {
    if (!statuses.has(values.get(path))) continue;
    if (fills.has(path) || fillTokens.test(path)) continue;
    if (path.endsWith('.background')) continue;
    const target = Math.min(statusContrast, contrast(color, surface));
    const start = parseColor(dark.get(path) ?? values.get(path)).color;
    let next = start;
    while (contrast(next, highest) < target && next[0] < 1) {
      next = atLightness(start, next[0] + 0.005);
    }
    if (next !== start) dark.set(path, toCss(next));
  }

  for (const path of raisedTokens) dark.set(path, raised(1));
  for (const [path, shadow] of Object.entries(raisedByShadow)) {
    const plain = colors.get(path)?.color[0] >= surface[0];
    if (plain && hasShadow(values.get(shadow))) dark.set(path, raised(2));
  }
  const parts = Object.entries(raisedParts).map(([part, levels]) => [
    part,
    Object.entries(levels).map(([path, level]) => [path, raised(level)]),
  ]);
  for (const token of tokens) {
    if ((token.$type ?? token.type) !== 'shadow') continue;
    if (hasShadow(token.$value)) {
      dark.set(token.path.join('.'), darkShadow(token.$value));
    }
  }
  for (const token of tokens) {
    const path = token.path.join('.');
    if (!edgedTokens.test(path)) continue;
    // A card with its own border needs no second hairline
    if (path === 'card.shadow' && values.get('card.border-width') !== '0px') {
      dark.set(path, darkShadow(token.$value));
      continue;
    }
    const edge = dark.get('border.default');
    dark.set(path, `0 0 0 1px ${edge}, ${darkShadow(token.$value)}`);
  }
  return { dark, parts };
};

const colorModeComponents = ['callout', 'toast'];
// The attribute works on a scope, inside it, or on any ancestor such as <html>
const darkSelectors = (scope, mode) => {
  const attr = `[data-color-mode='${mode}']`;
  return {
    scope: [`${scope}${attr}`, `${scope} ${attr}`, `${attr} ${scope}`],
    // Portaled parts carry the attribute themselves
    part: (part) => [
      `${scope}${attr} ${part}`,
      `${scope} ${attr} ${part}`,
      `${attr} ${scope} ${part}`,
      `${scope}${attr}${part}`,
      `${scope} ${part}${attr}`,
    ],
  };
};

// Components a theme makes dark everywhere
const alwaysDark = (tokens) =>
  colorModeComponents.filter((component) => {
    const mode = tokens.find(
      (token) => token.path.join('.') === `${component}.color-mode`,
    ).$value;
    if (mode !== 'light' && mode !== 'dark') {
      throw new Error(
        `${component}.color-mode must be light or dark, not "${mode}"`,
      );
    }
    return mode === 'dark';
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
      const seedPath = token.$extensions?.['fit-check']?.generatedFrom;
      if (seedPath) {
        const seed = byPath.get(seedPath);
        return `generated ${token.path.join(' › ')} from ${seed ? sourceChain(seed) : seedPath}`;
      }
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
    const seed = byPath.get('color.neutral.seed').original.$value.components;
    const { dark, parts } = darkColors(dictionary.allTokens, seed);
    const always = alwaysDark(dictionary.allTokens);
    const rule = (list, values) => {
      const declarations = values.map(
        ([path, value]) =>
          `  --product-${path.replaceAll('.', '-')}: ${value};`,
      );
      return `${list.join(',\n')} {\n${declarations.join('\n')}\n}\n`;
    };
    const darkRules = (mode, extra = []) => {
      const selectors = darkSelectors(options.selector, mode);
      return [
        rule(
          [
            ...selectors.scope,
            ...extra.map((component) => `${options.selector} .${component}`),
          ],
          [...dark],
        ),
        ...parts.map(([part, values]) =>
          rule(
            [
              ...selectors.part(part),
              ...(extra.includes(part.slice(1))
                ? [`${options.selector} ${part}`]
                : []),
            ],
            values,
          ),
        ),
      ];
    };
    const blocks = [
      `${options.selector} {\n${lines.join('\n')}\n}\n`,
      ...darkRules('dark', always),
      `@media (prefers-color-scheme: dark) {\n${darkRules('system').join('\n')}}\n`,
    ];
    return `${await fileHeader({ file })}${blocks.join('\n')}`;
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
    'cubicBezier/css',
    'fontFamily/css',
    'shadow/css/shorthand',
    'border/css/shorthand',
  ],
});

// Which components show a low color, and on which part: white text on a primary
// or danger fill, or a status icon or dot on white
const contrastParts = [
  [/^[\w-]+\.(primary|danger)\.(background|hover)/, 'text'],
  [/\.accent$/, 'icon'],
  [/\.dot$/, 'dot'],
];
const semanticPaths = new Set(tokenPaths(readJson('tokens/semantic.json')));
const defaults = new Map(
  baseFiles.flatMap((file) => {
    const tree = readJson(file);
    return tokenPaths(tree).map((path) => [path, tokenAt(tree, path).$value]);
  }),
);
const componentContrast = (low) => {
  const values = new Map([...defaults, ...overrides]);
  const found = {};
  for (const path of defaults.keys()) {
    const part = contrastParts.find(([pattern]) => pattern.test(path))?.[1];
    if (!part || semanticPaths.has(path)) continue;
    const [block, variant] = path.split('.');
    // Keyed like a docs page address, which has no hyphens
    const component = block.replaceAll('-', '');
    // Follow the token's references until one of them is a low color
    let next = path;
    while (next && !low[next]) {
      next = /^\{(.+)\}$/.exec(values.get(next))?.[1];
    }
    // A color fine for icons can still be too light for text, not the reverse
    if (!next || (low[next].use === 'text') !== (part === 'text')) continue;
    const notes = (found[component] ??= []);
    const note = notes.find((item) => item.variant === variant);
    if (note) note.ratio = Math.min(note.ratio, low[next].ratio);
    else notes.push({ variant, part, ratio: low[next].ratio });
  }
  return found;
};

const lowContrast = {};
for (const theme of themes) {
  checkOverrides(theme);
  const themeJson = readJson(`tokens/themes/${theme}.json`);
  overrides = tokenPaths(themeJson)
    .filter((path) => emitted.has(path))
    .map((path) => [path, tokenAt(themeJson, path).$value]);
  const sd = new StyleDictionary({
    usesDtcg: true,
    preprocessors: ['color-scales/from-seeds', 'theme/overrides'],
    // source wins over include, so theme overrides beat the shared defaults
    include: ['tokens/shared.json', ...baseFiles],
    source: [`tokens/themes/${theme}.json`],
    platforms: {
      css: {
        transformGroup: 'fit-check/css',
        buildPath: 'tokens/build/',
        files: [
          {
            destination: `${theme}.css`,
            format: 'css/variables-with-sources',
            filter: (token) => emitted.has(token.path.join('.')),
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

  const css = readFileSync(`tokens/build/${theme}.css`, 'utf8');
  const bad = css.match(/\[object Object\]|\bundefined\b|\bNaN\b|\{[\w.-]+\}/);

  if (bad) throw new Error(`${theme}.css contains "${bad[0]}"`);
  const colors = warnLowContrast(theme, css);
  lowContrast[theme] = { colors, components: componentContrast(colors) };
}
writeFileSync(
  'tokens/build/contrast.json',
  `${JSON.stringify(lowContrast, null, 2)}\n`,
);
// Remove output for deleted themes only after every theme built, so a token
// typo leaves the previous CSS in place instead of an unstyled page.
for (const file of globSync('tokens/build/*.css')) {
  const theme = file.slice(file.lastIndexOf('/') + 1, -'.css'.length);
  if (!themes.includes(theme)) rmSync(file);
}
// Media queries can't read CSS variables, so breakpoints also build as Sass
// variables. They must be literal values: a theme can't change a media query.
const breakpoints = Object.entries(readJson('tokens/semantic.json').breakpoint)
  .filter(([name]) => !name.startsWith('$'))
  .map(([name, token]) => {
    const { value, unit } = token.$value;
    if (typeof value !== 'number') {
      throw new Error(`breakpoint.${name} must be a literal dimension`);
    }
    return `$product-breakpoint-${name}: ${value}${unit};`;
  });
writeFileSync(
  'tokens/build/breakpoints.scss',
  `// Do not edit directly, this file was auto-generated.\n\n${breakpoints.join('\n')}\n`,
);
console.log(`Built themes: ${themes.join(', ')}`);
