import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../content/index';
import { briefCoverageTypes } from './build';

describe('brief-aware coverage', () => {
  const chart = CONTENT.typeChart;

  it('never gives a fire creature ice or water coverage', () => {
    for (let i = 0; i < 40; i++) {
      const got = briefCoverageTypes(['fire'], chart, 4, 'a lizard', ['fire'], `fam${i}`);
      expect(got).not.toContain('ice');
      expect(got).not.toContain('water');
    }
  });

  it('prefers types the brief names and the line carries', () => {
    expect(briefCoverageTypes(['water'], chart, 2, 'a moss-backed otter', ['water'], 'a')).toContain('grass');
    expect(briefCoverageTypes(['fire'], chart, 2, 'a lizard', ['fire', 'air'], 'b')).toContain('air');
  });

  it('is deterministic per family', () => {
    const a = briefCoverageTypes(['bug'], chart, 3, 'a beetle', ['bug'], 'same');
    expect(briefCoverageTypes(['bug'], chart, 3, 'a beetle', ['bug'], 'same')).toEqual(a);
  });
});
