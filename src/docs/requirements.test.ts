import { describe, expect, it } from 'vitest';
import { componentContractsByExampleSlug } from './componentContracts';
import { parseRequirements, requirementsById } from './requirements';

describe('requirements', () => {
  it('parses every authored rule with its level and check', () => {
    expect(requirementsById.size).toBe(29);
    expect(requirementsById.get('A11Y-06')).toMatchObject({
      level: 'MUST',
      title: 'Content on hover or focus',
      checkedBy: 'Manual',
    });
  });

  it('reads a rule from Markdown', () => {
    const [rule] = parseRequirements(
      '## SHOULD\n\n**TEST-01 Example rule.** Components SHOULD pass.\nSource: test. Checked by: unit test.',
    );
    expect(rule).toEqual({
      id: 'TEST-01',
      level: 'SHOULD',
      title: 'Example rule',
      statement: 'Components SHOULD pass.',
      checkedBy: 'unit test',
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
