// Component page guidance read from existing sources, so there is no second
// copy to keep: requirements/selection.md and each contract's `useInstead` for
// "When to Use", and the component source files for "Composition".
import selection from '../../requirements/selection.md?raw';
import { componentContractsByExampleSlug } from './componentContracts';

export const pages = Object.entries(componentContractsByExampleSlug).map(
  ([slug, contract]) => ({ slug, contract, name: contract.name }),
);
type Page = (typeof pages)[number];

const tagOf = (name: string) => name.replaceAll(' ', '');
const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
const sentence = (text: string) => `${capitalize(text.replace(/\.$/, ''))}.`;
const smallWords = new Set(['a', 'an', 'and', 'of', 'or', 'to']);
const titleCase = (text: string) =>
  text
    .split(' ')
    .map((word, index) =>
      index && smallWords.has(word) ? word : capitalize(word),
    )
    .join(' ');

const tableRows = (heading: string) =>
  (selection.split(`## ${heading}\n`)[1]?.split('\n## ')[0] ?? '')
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
const codeSpans = (cell: string) =>
  [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]);

/** "Use this component" rows: the variant or state, when there is one. */
export function getUseCases({ name, contract }: Page) {
  // Only the `variant` prop's values name a kind of use.
  const values: string[] = (contract.variants ?? [])
    .filter((variant) => variant.prop === 'variant')
    .flatMap((variant) => variant.values);
  const states: readonly string[] = contract.states ?? [];

  const intents = tableRows('By Intent').flatMap(
    ([intent, component, variant]) => {
      // AvatarGroup is covered by the Avatar page.
      const group = component === `${tagOf(name)}Group`;
      if (component !== name && !group) return [];
      const spans = codeSpans(variant);
      const isVariant =
        spans.length > 0 && spans.every((span) => values.includes(span));
      const label = group
        ? component
        : isVariant
          ? spans.map(capitalize).join(', ')
          : 'Use For';
      return [{ label, text: sentence(intent) }];
    },
  );

  const situations = tableRows('By Situation').flatMap(([situation, use]) => {
    const names = use.split(',')[0].split(' or ');
    const state = codeSpans(use).find((span) => states.includes(span));
    return state && names.includes(name)
      ? [{ label: capitalize(state), text: sentence(situation) }]
      : [];
  });

  return [...intents, ...situations];
}

/** Splits "Use X when Y." into the alternative and the case for it. */
export function parseUseInstead(advice: string) {
  const match = /^Use (?:an? )?(.+?) (when|to|for|while) (.+)$/.exec(advice);
  if (!match) throw new Error(`Cannot read useInstead: "${advice}"`);
  const [, alternative, joiner, rest] = match;
  return {
    alternative: titleCase(alternative),
    text: sentence(joiner === 'when' ? rest : `${joiner} ${rest}`),
  };
}

// Component source by path, without tests and examples.
const sources = import.meta.glob<string>(
  ['../components/*/*.tsx', '!../components/**/*.{test,examples}.tsx'],
  { eager: true, import: 'default', query: '?raw' },
);

/**
 * Each page's components, read from the JSX in the source. A file can define
 * more than one page (Button.tsx holds ButtonIcon), so it is read one top-level
 * function at a time.
 */
function readComposition() {
  const builtWith = new Map<string, Set<string>>(
    pages.map((page) => [page.name, new Set()]),
  );
  const pageByTag = new Map(pages.map((page) => [tagOf(page.name), page.name]));

  for (const [path, source] of Object.entries(sources)) {
    const filePage = pageByTag.get(path.split('/').pop()!.replace('.tsx', ''));
    for (const block of source.split(/^(?=(?:export )?(?:function|const) )/m)) {
      const declared = /^(?:export )?(?:function|const) (\w+)/.exec(block)?.[1];
      const owner = pageByTag.get(declared ?? '') ?? filePage;
      if (!owner) continue;
      for (const [, tag] of block.matchAll(/<([A-Z]\w*)/g)) {
        const used = pageByTag.get(tag);
        if (used && used !== owner) builtWith.get(owner)!.add(used);
      }
    }
  }
  return builtWith;
}

const composition = readComposition();

export function compositionOf(name: string) {
  return {
    builtWith: [...(composition.get(name) ?? [])].sort(),
    usedIn: [...composition]
      .filter(([, parts]) => parts.has(name))
      .map(([owner]) => owner)
      .sort(),
  };
}
