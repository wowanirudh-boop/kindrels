/** One effect registry (track T13): every catalog move, combo and Call validates against it. */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { DEFAULT_EFFECTS, validateBattleData } from '../../../../src/engine/battle/effects';
import { effectSpecProblems } from '../../../../src/engine/progression/library/effectKinds';
import { CONTENT_DATA } from './content';

describe('content against the effect registry', () => {
  it('every move in content/moves validates (variants included)', () => {
    expect(CONTENT.moves.size).toBeGreaterThan(100);
    const problems: string[] = [];
    for (const m of CONTENT.moves.values())
      for (const spec of [...m.effects, ...m.variants.flatMap((v) => v.effects ?? [])])
        for (const p of effectSpecProblems(spec)) problems.push(`${m.id}: ${p}`);
    expect(problems).toEqual([]);
  });

  it('the whole battle catalog (moves, combos, Calls) validates', () => {
    expect(validateBattleData(CONTENT_DATA, DEFAULT_EFFECTS)).toEqual([]);
  });

  it('every Call has real effects (no placeholders) the registry allows on a Call', () => {
    expect(CONTENT.calls.size).toBe(8);
    for (const c of CONTENT.calls.values()) {
      expect(c.effects.length, c.id).toBeGreaterThan(0);
      expect(DEFAULT_EFFECTS.validateAll(c.effects, 'call', c.id)).toEqual([]);
    }
  });

  it('progression’s validator and the battle registry are the same thing', () => {
    expect(effectSpecProblems({ kind: 'nope' })).toEqual(DEFAULT_EFFECTS.problems({ kind: 'nope' }, 'move'));
    expect(effectSpecProblems({ kind: 'revive', num: 1, den: 2 })).not.toEqual([]);
  });
});
