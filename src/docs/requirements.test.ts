import { describe, expect, it } from 'vitest';
import { componentContractsByExampleSlug } from './componentContracts';
import { parseRequirements, requirementsById } from './requirements';

describe('requirements', () => {
  it('parses every authored rule with its level and check', () => {
    const authoredIds = Object.values(
      import.meta.glob<string>('../../requirements/*.md', {
        eager: true,
        import: 'default',
        query: '?raw',
      }),
    ).flatMap((markdown) =>
      [...markdown.matchAll(/^\*\*([A-Z0-9]+-\d+) /gm)].map(([, id]) => id),
    );
    expect([...requirementsById.keys()].sort()).toEqual(authoredIds.sort());
    expect(requirementsById.get('A11Y-05')).toMatchObject({
      level: 'MUST',
      title: 'Non-text contrast',
      checkedBy: 'Manual',
    });
  });

  it('reads a rule from Markdown', () => {
    const [rule] = parseRequirements(
      '## SHOULD\n\n**TEST-01 Example rule.** Components SHOULD pass.\nSource: test. Checked by: unit test.\nTests: `a.test.ts › passes`; `b.test.ts › suite › passes`.',
    );
    expect(rule).toEqual({
      id: 'TEST-01',
      level: 'SHOULD',
      title: 'Example rule',
      statement: 'Components SHOULD pass.',
      checkedBy: 'unit test',
      tests: ['a.test.ts › passes', 'b.test.ts › suite › passes'],
    });
  });

  it.each(Object.entries(componentContractsByExampleSlug))(
    '%s cites only existing requirement IDs',
    (_, contract) => {
      for (const id of contract.requirements ?? []) {
        expect(requirementsById.has(id), `${contract.name} cites ${id}`).toBe(
          true,
        );
      }
    },
  );
});
