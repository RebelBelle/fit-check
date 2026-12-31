import { execFileSync } from 'node:child_process';
import {
  cpSync,
  globSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { expect, test } from 'vitest';

const projectRoot = resolve(import.meta.dirname, '..');
const read = (file: string) => readFileSync(resolve(projectRoot, file), 'utf8');

test('every --product-* variable used in src is defined by every theme', () => {
  const themes = globSync('tokens/build/*.css', { cwd: projectRoot });
  expect(themes.length).toBeGreaterThan(0);

  const used = new Set(
    globSync('src/**/*.{scss,ts,tsx}', { cwd: projectRoot }).flatMap((file) =>
      [...read(file).matchAll(/var\((--product-[\w-]+)/g)].map(
        ([, name]) => `${name} (${file})`,
      ),
    ),
  );

  for (const theme of themes) {
    const css = read(theme);
    const undefinedVariables = [...used].filter(
      (entry) => !css.includes(`  ${entry.split(' ')[0]}:`),
    );
    expect(undefinedVariables, theme).toEqual([]);
  }
});

// A contract's tokens list names every --product-* token the component's
// styles read, so the list never drifts from the stylesheets.
test('contract token lists match the tokens component styles read', () => {
  const css = read('tokens/build/theme-1.css');
  const tokenVariable = (token: string) => token.replaceAll('.', '-');
  const readTokens = (scss: string) =>
    new Set(
      [...scss.matchAll(/var\(\s*--product-([\w-]+)/g)].map(([, name]) => name),
    );
  const problems: string[] = [];

  for (const folder of globSync('src/components/*', {
    cwd: projectRoot,
  }).filter((path) => !path.includes('.'))) {
    const contracts = globSync(`${folder}/*.contract.json`, {
      cwd: projectRoot,
    });
    if (!contracts.length) continue;
    // Example stylesheets style the docs demo, not the component.
    const ownStyles = globSync(`${folder}/*.scss`, { cwd: projectRoot })
      .filter((path) => !path.endsWith('.examples.scss'))
      .map(read)
      .join('\n');
    // Shared stylesheets a component imports, such as form styles in Input.scss.
    const importedStyles = globSync(`${folder}/*.tsx`, { cwd: projectRoot })
      .flatMap((file) =>
        [...read(file).matchAll(/import '(\.\.\/[^']+\.scss)'/g)].map(
          ([, path]) => resolve(projectRoot, folder, path),
        ),
      )
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    const readHere = readTokens(ownStyles);
    const readAnywhere = readTokens(`${ownStyles}\n${importedStyles}`);
    const listed = new Set<string>();

    for (const file of contracts) {
      for (const token of JSON.parse(read(file)).tokens as string[]) {
        const variable = tokenVariable(token);
        listed.add(variable);
        if (!css.includes(`  --product-${variable}:`)) {
          problems.push(`${file} lists undefined token ${token}`);
        } else if (!readAnywhere.has(variable)) {
          problems.push(`${file} lists ${token}, which its styles never read`);
        }
      }
    }
    for (const variable of readHere) {
      if (!listed.has(variable)) {
        problems.push(
          `${folder} reads --product-${variable}, which no contract lists`,
        );
      }
    }
  }
  expect(problems).toEqual([]);
});

type TokenTree = { [key: string]: TokenTree | string | number | boolean };
const tokenLeaves = (
  tree: TokenTree,
  path: string[] = [],
): [string, unknown][] =>
  Object.entries(tree).flatMap(([key, value]) => {
    if (key.startsWith('$')) return [];
    if (value && typeof value === 'object' && '$value' in value) {
      return [[[...path, key].join('.'), (value as TokenTree).$value]];
    }
    return value && typeof value === 'object'
      ? tokenLeaves(value as TokenTree, [...path, key])
      : [];
  });
const referencesIn = (value: unknown) =>
  [...JSON.stringify(value).matchAll(/\{([\w.-]+)\}/g)].map(([, path]) => path);
const readTokens = (file: string) => tokenLeaves(JSON.parse(read(file)));

// Token sources follow the DTCG 2025.10 format: names never start with $ or
// contain {, }, or ., every token has a known type, and literal values use
// the spec's object shapes (for example, a duration is { value, unit }).
test('token sources use DTCG 2025.10 names and value shapes', () => {
  const files = globSync(
    'tokens/{themes/*,shared,semantic,components/*}.json',
    {
      cwd: projectRoot,
    },
  );
  const isUnit = (value: unknown, units: string[]) =>
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { value?: unknown }).value === 'number' &&
    units.includes((value as { unit: string }).unit);
  const shapes: Record<string, (value: unknown) => boolean> = {
    color: (value) =>
      typeof value === 'object' && value !== null && 'colorSpace' in value,
    dimension: (value) => isUnit(value, ['px', 'rem']),
    duration: (value) => isUnit(value, ['ms', 's']),
    fontFamily: (value) =>
      typeof value === 'string' ||
      (Array.isArray(value) && value.every((part) => typeof part === 'string')),
    fontWeight: (value) =>
      typeof value === 'number' && value >= 1 && value <= 1000,
    number: (value) => typeof value === 'number',
    // Not a DTCG type: it has none for CSS keywords such as alignment or text case.
    keyword: (value) =>
      [
        'start',
        'center',
        'end',
        'none',
        'uppercase',
        'initial',
        'light',
        'dark',
      ].includes(value as string),
    cubicBezier: (value) =>
      Array.isArray(value) &&
      value.length === 4 &&
      value.every((part) => typeof part === 'number') &&
      [value[0], value[2]].every((x) => x >= 0 && x <= 1),
    shadow: (value) => Array.isArray(value) || typeof value === 'object',
  };
  const problems: string[] = [];
  const walk = (
    file: string,
    node: TokenTree,
    path: string[],
    groupType?: string,
  ) => {
    const type = (node.$type as string | undefined) ?? groupType;
    if ('$value' in node) {
      const value = node.$value;
      const isReference =
        typeof value === 'string' && /^\{[^}]+\}$/.test(value);
      if (!type || !(type in shapes)) {
        problems.push(`${file} › ${path.join('.')} has type ${type}`);
      } else if (!isReference && !shapes[type](value)) {
        problems.push(
          `${file} › ${path.join('.')} is not a DTCG ${type}: ${JSON.stringify(value)}`,
        );
      }
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      if (/[{}.]/.test(key))
        problems.push(`${file} › ${key} is not a valid name`);
      walk(file, child as TokenTree, [...path, key], type);
    }
  };
  for (const file of files) walk(file, JSON.parse(read(file)), []);
  expect(files.length).toBeGreaterThan(4);
  expect(problems).toEqual([]);
});

// Foundation values, semantic roles, then component decisions: each tier may
// only reference the tier below it, or its own component (root AGENTS.md, Tokens).
test('token tiers reference only the tier below and themes share one shape', () => {
  const problems: string[] = [];
  const themeFiles = globSync('tokens/themes/*.json', { cwd: projectRoot });
  // Foundation keys match across themes; overrides are each theme's choice
  const foundation = (path: string) =>
    /^(color|border-radius|border-width|space|font-size|font-family)\./.test(
      path,
    );
  const themeShapes = themeFiles.map((file) =>
    readTokens(file)
      .map(([path]) => path)
      // The accent seed, a second color, is optional
      .filter((path) => foundation(path) && path !== 'color.accent.seed')
      .sort()
      .join('\n'),
  );
  if (new Set(themeShapes).size > 1) {
    problems.push('theme files do not define the same keys');
  }
  for (const file of [...themeFiles, 'tokens/shared.json']) {
    for (const [path, value] of readTokens(file)) {
      const isOverride = file !== 'tokens/shared.json' && !foundation(path);
      if (!isOverride && referencesIn(value).length) {
        problems.push(
          `${file} › ${path} references another token; foundation holds values only`,
        );
      }
    }
  }
  const semantic = new Set(
    readTokens('tokens/semantic.json').map(([path]) => path),
  );
  const componentFiles = globSync('tokens/components/*.json', {
    cwd: projectRoot,
  });
  const componentPaths = new Set(
    componentFiles.flatMap((file) => readTokens(file).map(([path]) => path)),
  );
  for (const [path, value] of readTokens('tokens/semantic.json')) {
    for (const reference of referencesIn(value)) {
      if (componentPaths.has(reference)) {
        problems.push(
          `semantic › ${path} references component token ${reference}`,
        );
      }
    }
  }
  // A component built from another one's parts inherits its settings
  const builtFrom: Record<string, string> = {
    drawer: 'dialog',
    dropdown: 'list',
  };
  for (const file of componentFiles) {
    for (const [path, value] of readTokens(file)) {
      const component = path.split('.')[0];
      for (const reference of referencesIn(value)) {
        const owner = reference.split('.')[0];
        const allowed =
          (owner === component || owner === builtFrom[component]) &&
          componentPaths.has(reference);
        if (!semantic.has(reference) && !allowed) {
          problems.push(
            `${file} › ${path} references ${reference}, which is not a semantic token`,
          );
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

// Builds a temporary copy of tokens/ and returns each theme's variables.
const copyTokens = () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'fit-check-tokens-'));
  cpSync(resolve(projectRoot, 'tokens'), resolve(dir, 'tokens'), {
    recursive: true,
    filter: (source) => !source.includes('/tokens/build'),
  });
  return dir;
};
const buildIn = (dir: string) => {
  execFileSync('node', [resolve(projectRoot, 'scripts/build-tokens.mjs')], {
    cwd: dir,
    stdio: 'pipe',
  });
  return Object.fromEntries(
    globSync('tokens/build/*.css', { cwd: dir }).map((file) => [
      file,
      new Map(
        [
          ...readFileSync(resolve(dir, file), 'utf8').matchAll(
            /^ {2}(--[\w-]+): (.*?); \/\* (.*) \*\/$/gm,
          ),
        ].map(([, name, value, source]) => [name, { value, source }]),
      ),
    ]),
  );
};

// Rebuild a copy of tokens/ with one foundation value changed. Exactly the
// variables whose source chain names that value must change, in that theme
// only, through semantic and component tiers alike.
test('foundation changes propagate to every dependent variable and nothing else', () => {
  const mutations = [
    { path: ['space', 'unit', '$value', 'value'], value: 0.3 },
    {
      path: ['color', 'brand', 'seed', '$value', 'components'],
      value: [0.58, 0.24, 150],
    },
  ];

  for (const { path, value } of mutations) {
    const dir = copyTokens();
    try {
      const before = buildIn(dir);
      const themeFile = resolve(dir, 'tokens/themes/theme-1.json');
      const theme = JSON.parse(readFileSync(themeFile, 'utf8'));
      const parent = path.slice(0, -1).reduce((node, key) => node[key], theme);
      parent[path.at(-1)!] = value;
      writeFileSync(themeFile, JSON.stringify(theme));
      const after = buildIn(dir);

      const marker = `tokens/themes/theme-1.json › ${path.slice(0, -2).join(' › ')}`;
      const changed = [...after['tokens/build/theme-1.css']]
        .filter(
          ([name, { value }]) =>
            before['tokens/build/theme-1.css'].get(name)?.value !== value,
        )
        .map(([name]) => name);
      const dependent = [...after['tokens/build/theme-1.css']]
        .filter(([, { source }]) => source.includes(marker))
        .map(([name]) => name);

      expect(
        dependent.some((name) => /^--product-(button|form)-/.test(name)),
        marker,
      ).toBe(true);
      expect(changed, marker).toEqual(dependent);
      expect(after['tokens/build/theme-2.css'], marker).toEqual(
        before['tokens/build/theme-2.css'],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
}, 60_000);

// A new theme is one values file: it builds to the same variables under its
// own scope selector, and no component names a theme, so switching the scope's
// data-product-theme restyles every component with no component changes.
test('a new theme file builds every variable without component changes', () => {
  const dir = copyTokens();
  try {
    const theme = JSON.parse(
      readFileSync(resolve(dir, 'tokens/themes/theme-1.json'), 'utf8'),
    );
    theme.color.brand.seed.$value.components = [0.6, 0.18, 30];
    theme['border-radius'].lg.$value.value = 0;
    theme.color.brand.primary.$value.components = [0.66, 0.18, 30];
    writeFileSync(
      resolve(dir, 'tokens/themes/theme-new.json'),
      JSON.stringify(theme),
    );
    const themes = buildIn(dir);
    const names = (file: string) => [...themes[file].keys()].sort();
    const reference = names('tokens/build/theme-1.css');

    expect(Object.keys(themes).sort()).toEqual(
      readdirSync(resolve(dir, 'tokens/themes'))
        .map((file) => `tokens/build/${file.replace('.json', '.css')}`)
        .sort(),
    );
    for (const file of Object.keys(themes)) {
      expect(names(file), file).toEqual(reference);
    }
    const changed = reference.filter(
      (name) =>
        themes['tokens/build/theme-new.css'].get(name)?.value !==
        themes['tokens/build/theme-1.css'].get(name)?.value,
    );
    // The primary color is kept as set, even below the text contrast target.
    expect(
      themes['tokens/build/theme-new.css'].get(
        '--product-button-primary-background',
      )?.value,
    ).toBe('oklch(0.6600 0.1800 30.00)');
    expect(changed).toContain('--product-card-radius');
    expect(changed).not.toContain('--product-button-radius');
    expect(
      readFileSync(resolve(dir, 'tokens/build/theme-new.css'), 'utf8'),
    ).toContain(".product-theme-scope[data-product-theme='theme-new'] {");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const themeNames = globSync('tokens/themes/*.json', { cwd: projectRoot }).map(
    (file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length),
  );
  const mentions = globSync('src/components/**/*.{ts,tsx,scss}', {
    cwd: projectRoot,
  }).filter((file) => themeNames.some((name) => read(file).includes(name)));
  expect(mentions).toEqual([]);
}, 60_000);

// Like Bootstrap, a theme sets the highest level that does the job: an override
// reaches everything that references it, and a lower one wins for its part only.
test('theme overrides cascade down and stop at their own level', () => {
  const dir = copyTokens();
  const radius = (value: number) => ({
    $type: 'dimension',
    $value: { value, unit: 'px' },
  });
  try {
    const before = buildIn(dir)['tokens/build/theme-1.css'];
    const themeFile = resolve(dir, 'tokens/themes/theme-1.json');
    const theme = JSON.parse(readFileSync(themeFile, 'utf8'));
    const write = (overrides: object) =>
      writeFileSync(themeFile, JSON.stringify({ ...theme, ...overrides }));
    write({
      control: { radius: radius(3) },
      button: { lg: { radius: radius(9) } },
      form: { field: { 'border-width': radius(4) } },
    });
    const after = buildIn(dir)['tokens/build/theme-1.css'];
    const value = (name: string) => after.get(`--product-${name}`)?.value;

    expect(value('control-radius')).toBe('3px');
    expect(value('button-radius')).toBe('3px');
    expect(value('button-sm-radius')).toBe('3px');
    expect(value('button-lg-radius')).toBe('9px');
    expect(value('form-field-sm-radius')).toBe('3px');
    expect(value('form-choice-border-width')).toBe('4px');
    expect(value('button-border-width')).toBe('1px');

    // One shared value reaches buttons and fields, and no other control
    write({ control: { 'input-button': { md: { height: radius(44) } } } });
    const shared = buildIn(dir)['tokens/build/theme-1.css'];
    for (const name of ['button-md-height', 'form-field-md-height']) {
      expect(shared.get(`--product-${name}`)?.value).toBe('44px');
    }
    expect(shared.get('--product-control-md-height')?.value).toBe(
      before.get('--product-control-md-height')?.value,
    );
    expect(value('card-radius')).toBe(
      before.get('--product-card-radius')?.value,
    );
    expect([...after.keys()]).toEqual([...before.keys()]);

    write({ button: { radios: radius(3) } });
    expect(() => buildIn(dir)).toThrow();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);

// Two builds of the same sources must match byte for byte, so committed output
// only changes when a token source changes (tokens:check fails on stale output).
test('token build output is reproducible', () => {
  const dir = copyTokens();
  try {
    const first = buildIn(dir);
    const second = buildIn(dir);
    expect(Object.keys(first).length).toBeGreaterThan(0);
    expect(second).toEqual(first);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);

test('a theme color without alpha is opaque, and only an edged part pads the body side', () => {
  const dir = copyTokens();
  try {
    const before = buildIn(dir)['tokens/build/theme-1.css'];
    const themeFile = resolve(dir, 'tokens/themes/theme-1.json');
    const theme = JSON.parse(readFileSync(themeFile, 'utf8'));
    theme.dialog = {
      header: {
        background: {
          $type: 'color',
          $value: { colorSpace: 'oklch', components: [0.4, 0.13, 310] },
        },
      },
    };
    writeFileSync(themeFile, JSON.stringify(theme));
    const after = buildIn(dir)['tokens/build/theme-1.css'];

    for (const block of ['dialog', 'drawer']) {
      const background = `--product-${block}-header-background`;
      expect(after.get(background)?.value).not.toContain('/');
      const end = `--product-${block}-header-padding-block-end`;
      const start = `--product-${block}-footer-padding-block-start`;
      expect(before.get(end)?.value).toBe('0px');
      expect(after.get(end)?.value).toBe(
        after.get(`--product-${block}-header-padding`)?.value,
      );
      expect(after.get(start)?.value).toBe('0px');
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// The light variables, then everything from the dark rules on
const darkBlocks = (file: string) => {
  const css = read(file);
  const start = css.indexOf("[data-color-mode='dark']");
  return [css.slice(0, start), css.slice(start)];
};

// WCAG relative luminance of an oklch() value
const luminance = (value: string) => {
  const [l, c, h] = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)/
    .exec(value)!
    .slice(1)
    .map(Number);
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mid = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [red, green, blue] = [
    4.0767416621 * long - 3.3077115913 * mid + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * mid - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * mid + 1.707614701 * short,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

test('status colors stay readable on raised dark surfaces', () => {
  const contrast = (first: string, second: string) => {
    const [low, high] = [luminance(first), luminance(second)].sort(
      (x, y) => x - y,
    );
    return (high + 0.05) / (low + 0.05);
  };
  for (const file of globSync('tokens/build/*.css', { cwd: projectRoot })) {
    const [light, dark] = darkBlocks(file);
    const value = (css: string, name: string) =>
      new RegExp(`--product-${name}: (oklch[^;]+);`).exec(css)?.[1];
    for (const name of ['danger', 'success', 'warning', 'info']) {
      const inLight = value(light, name)!;
      expect(
        contrast(
          value(dark, name) ?? inLight,
          value(dark, 'button-secondary-background') ??
            value(dark, 'card-background')!,
        ),
        `${file} ${name}`,
      ).toBeGreaterThanOrEqual(
        Math.min(4.5, contrast(inLight, value(light, 'surface-default')!)) -
          0.05,
      );
    }
  }
});

test('dark mode can follow the system setting', () => {
  for (const file of globSync('tokens/build/*.css', { cwd: projectRoot })) {
    const [dark, system] = darkBlocks(file)[1].split(
      '@media (prefers-color-scheme: dark)',
    );
    const colors = (css: string) =>
      new Set(css.match(/--product-[\w-]+: [^;]+;/g));
    expect(colors(system), file).toEqual(colors(dark));
    expect(system, file).toContain("[data-color-mode='system']");
    expect(system, file).not.toContain("='dark'");
  }
});

test('every theme keeps text readable in dark mode', () => {
  const lightness = (css: string, name: string) =>
    Number(new RegExp(`--product-${name}: oklch\\(([\\d.]+)`).exec(css)![1]);

  for (const file of globSync('tokens/build/*.css', { cwd: projectRoot })) {
    const [light, dark] = darkBlocks(file);
    // The dark block lists only what changes
    const darkValue = (name: string) =>
      dark.includes(`--product-${name}:`) ? dark : light;
    const distance = (css: string, name: string) =>
      Math.abs(lightness(css, name) - lightness(css, 'surface-default'));
    for (const name of ['text-default', 'text-muted', 'link-foreground']) {
      // As far from its background as in light, within white's ceiling
      const inDark = Math.abs(
        lightness(darkValue(name), name) - lightness(dark, 'surface-default'),
      );
      expect(inDark, `${file} ${name}`).toBeGreaterThanOrEqual(
        Math.min(
          distance(light, name),
          1 - lightness(dark, 'surface-default'),
        ) - 0.001,
      );
    }
  }
});

test('raised surfaces are lighter and shadows stronger in dark mode', () => {
  for (const file of globSync('tokens/build/*.css', { cwd: projectRoot })) {
    const [light, dark] = darkBlocks(file);
    const value = (css: string, name: string) =>
      new RegExp(`--product-${name}: ([^;]+);`).exec(css)![1];
    const lightness = (name: string) =>
      Number(/oklch\(([\d.]+)/.exec(value(dark, name))![1]);
    const strongest = (css: string) =>
      Math.max(
        ...[...value(css, 'elevation-lg').matchAll(/\/ ([\d.]+)\)/g)].map(
          ([, alpha]) => Number(alpha),
        ),
      );

    expect(lightness('card-background'), file).toBeGreaterThan(
      lightness('surface-default'),
    );
    expect(strongest(dark), file).toBeCloseTo(strongest(light) * 2);
  }
});

test('an accent seed recolors highlights and leaves actions on the brand color', () => {
  const dir = copyTokens();
  try {
    const before = buildIn(dir)['tokens/build/theme-1.css'];
    const themeFile = resolve(dir, 'tokens/themes/theme-1.json');
    const theme = JSON.parse(readFileSync(themeFile, 'utf8'));
    theme.color.accent = {
      seed: {
        $type: 'color',
        $value: { colorSpace: 'oklch', components: [0.6, 0.15, 200] },
      },
    };
    writeFileSync(themeFile, JSON.stringify(theme));
    const after = buildIn(dir)['tokens/build/theme-1.css'];
    const changed = (name: string) =>
      after.get(name)?.value !== before.get(name)?.value;

    for (const name of [
      '--product-badge-accent-background',
      '--product-badge-accent-foreground',
      '--product-avatar-accent-background',
    ]) {
      expect(changed(name), name).toBe(true);
    }
    for (const name of [
      '--product-link-foreground',
      '--product-chip-selected-background',
      '--product-button-outline-hover',
      '--product-button-primary-background',
    ]) {
      expect(changed(name), name).toBe(false);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
