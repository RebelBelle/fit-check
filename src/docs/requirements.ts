// Shared rules authored in requirements/*.md. Contracts cite rules by ID, so
// each rule's wording lives only in its Markdown file.

export type Requirement = {
  id: string;
  level: 'MUST' | 'SHOULD' | 'COULD';
  title: string;
  statement: string;
  checkedBy: string;
  // Automated checks as `file › suite › test` refs; CI fails when one is missing.
  tests: string[];
};

const documents = import.meta.glob<string>('../../requirements/*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rulePattern =
  /\*\*([A-Z0-9]+-\d+) ([^*]+?)\.\*\* ([\s\S]+?)\nSource: [\s\S]*?Checked by: (.+)(?:\nTests: (.+))?/;

export function parseRequirements(markdown: string): Requirement[] {
  const requirements: Requirement[] = [];
  let level: Requirement['level'] | undefined;
  for (const block of markdown.split(/\n\s*\n/)) {
    const heading = /^## (MUST|SHOULD|COULD)$/.exec(block.trim());
    if (heading) {
      level = heading[1] as Requirement['level'];
      continue;
    }
    const rule = rulePattern.exec(block.trim());
    if (rule && level) {
      const [, id, title, statement, checkedBy, tests] = rule;
      requirements.push({
        id,
        level,
        title,
        statement: statement.trim(),
        checkedBy: checkedBy.replace(/_/g, '').trim().replace(/\.$/, ''),
        tests: [...(tests ?? '').matchAll(/`([^`]+)`/g)].map(([, ref]) => ref),
      });
    }
  }
  return requirements;
}

export const requirementsById = new Map(
  Object.values(documents)
    .flatMap(parseRequirements)
    .map((requirement) => [requirement.id, requirement]),
);
