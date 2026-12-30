import { describe, expect, it } from 'vitest';
import contrastNotes from '../../tokens/build/contrast.json';
import { componentContractsByExampleSlug } from './componentContracts';
import { componentIssues } from './contrast';

describe.each(Object.keys(contrastNotes))('%s component issues', (theme) => {
  it('sit under a rule the component cites', () => {
    for (const [slug, contract] of Object.entries(
      componentContractsByExampleSlug,
    ))
      for (const { rule } of componentIssues(theme, slug))
        expect(contract.requirements, contract.name).toContain(rule);
  });
});
