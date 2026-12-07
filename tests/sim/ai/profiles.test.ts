/** Profiles (track T15): nine archetypes as weight vectors; personality changes preferences. */
import { describe, expect, it } from 'vitest';
import {
  ARCHETYPES,
  NEUTRAL_PROFILE,
  PROFILE_WEIGHT_KEYS,
  PROFILES,
  profileFor,
} from '../../../src/engine/ai';
import { DATA, mirrorSetup, play, tierAgent } from './fixtures';

describe('profiles', () => {
  it('defines the nine archetypes over the eight weights', () => {
    expect(ARCHETYPES).toHaveLength(9);
    for (const a of ARCHETYPES) {
      expect(Object.keys(PROFILES[a]).sort()).toEqual([...PROFILE_WEIGHT_KEYS].sort());
      for (const k of PROFILE_WEIGHT_KEYS) expect(PROFILES[a][k]).toBeGreaterThan(0);
    }
    expect(profileFor('disruptor')).toBe(PROFILES.disruptor);
    expect(profileFor('no-such-profile')).toBe(NEUTRAL_PROFILE);
    expect(profileFor(undefined)).toBe(NEUTRAL_PROFILE);
  });

  it('personality chooses what a Smart trainer prefers: attrition uses more status moves than an aggressor', () => {
    const statusShare = (profile: string) => {
      let status = 0;
      let moves = 0;
      for (let i = 0; i < 12; i++) {
        const { result } = play(mirrorSetup(1500 + i, { size: 3 }), [
          tierAgent(2, 'a', i, profile),
          tierAgent(2, 'b', i + 99),
        ]);
        for (const [c] of result.commandLog)
          for (const a of c.actions)
            if (a.kind === 'move') {
              moves++;
              if (DATA.moves.get(a.moveId)?.category === 'status') status++;
            }
      }
      return status / moves;
    };
    expect(statusShare('attrition')).toBeGreaterThan(statusShare('aggressor'));
  }, 60_000);
});
