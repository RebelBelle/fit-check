import type { ReactNode } from 'react';
import {
  compositionOf,
  getUseCases,
  pages,
  parseUseInstead,
} from './componentGuidance';

const slugOf = new Map(pages.map((page) => [page.name, page.slug]));
// Longest first, so "Button Icon" wins over "Button".
const namePattern = new RegExp(
  `\\b(${[...slugOf.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`,
);

const pageLink = (name: string) => (
  <a className="text-link" href={`#${slugOf.get(name)}`} key={name}>
    {name}
  </a>
);
const linkNames = (text: string) =>
  text.split(namePattern).map((part, i) => (i % 2 ? pageLink(part) : part));

function SpecSheet({
  rows,
}: {
  rows: { label: ReactNode; text: ReactNode }[];
}) {
  return (
    <dl className="spec-sheet">
      {rows.map((row, index) => (
        <div className="spec-row" key={index}>
          <dt className="spec-label">{row.label}</dt>
          <dd className="spec-value">
            <p>{row.text}</p>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function WhenToUse({ slug }: { slug: string }) {
  const page = pages.find((candidate) => candidate.slug === slug);
  if (!page) return null;
  const cases = getUseCases(page);
  const alternatives = (page.contract.useInstead ?? []).map(parseUseInstead);
  if (!cases.length && !alternatives.length) return null;

  return (
    <section className="page-section" aria-labelledby={`${slug}-when`}>
      <h2 className="section-heading" id={`${slug}-when`}>
        When to Use
      </h2>
      {cases.length > 0 && <SpecSheet rows={cases} />}
      {alternatives.length > 0 && (
        <>
          <p className="spec-intro spec-subintro">Use something else:</p>
          <SpecSheet
            rows={alternatives.map(({ alternative, text }) => ({
              label: linkNames(alternative),
              text,
            }))}
          />
        </>
      )}
    </section>
  );
}

export function Composition({ slug }: { slug: string }) {
  const page = pages.find((candidate) => candidate.slug === slug);
  if (!page) return null;
  const { builtWith, usedIn } = compositionOf(page.name);
  const rows = [
    { label: 'Built With', names: builtWith },
    { label: 'Used In', names: usedIn },
  ]
    .filter((row) => row.names.length)
    .map(({ label, names }) => ({
      label,
      text: names.flatMap((name, i) => [i ? ', ' : '', pageLink(name)]),
    }));
  if (!rows.length) return null;

  return (
    <section className="page-section" aria-labelledby={`${slug}-composition`}>
      <h2 className="section-heading" id={`${slug}-composition`}>
        Composition
      </h2>
      <SpecSheet rows={rows} />
    </section>
  );
}
