// The first leg (track curve1): every standard region's first hall and the routes before it,
// as the opening region, are beatable with the starter and one or two catches.
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import { STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import type { Difficulty } from '../../../src/contracts/trainer';
import {
  buildNpcTeam,
  FIRST_LEG_AI_TIER_MAX,
  FIRST_LEG_OPENING_POS,
  FIRST_LEG_ROUTE_TEAM_MAX,
  FIRST_LEG_TEAM_MAX,
  teamOnDifficulty,
} from '../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../src/game/campaign/regions';

const firstHalls = () =>
  STANDARD_REGION_IDS.map((id) => {
    const pack = regionPacks().get(id);
    if (!pack) throw new Error(id);
    const hall = [...pack.halls].sort((a, b) => a.relLevel[1] - b.relLevel[1] || a.storyPos - b.storyPos)[0];
    if (!hall) throw new Error(id);
    const trainers = pack.trainers.filter((t) => t.storyPos <= hall.storyPos && t.role === 'route');
    const inHall = [...hall.juniorTrainerIds, hall.hallMasterId];
    const hallTrainers = pack.trainers.filter((t) => inHall.includes(t.id));
    return { id, hall, route: trainers.filter((t) => !inHall.includes(t.id)), hallTrainers };
  });

const build = (t: Parameters<typeof buildNpcTeam>[0], difficulty: Difficulty) => {
  const keepType = hallOfTrainer(t.id)?.identity;
  return buildNpcTeam(
    t,
    { k: 0, band: bandFor(0), difficulty, saveSeed: 7 },
    { db: CONTENT, ...(keepType ? { keepType } : {}) },
  );
};

describe('first leg at k = 0', () => {
  for (const { id, hall, route, hallTrainers } of firstHalls()) {
    it(`${id}: the cut master team keeps its ace and the hall's type`, () => {
      const master = hallTrainers.find((t) => t.id === hall.hallMasterId);
      if (!master) throw new Error(id);
      const cut = build(master, 'normal');
      const full = build(master, 'hard');
      // Hard is not eased (no ×0.9), so compare the ace's form rather than its level.
      const top = (ks: typeof full.kindrels) => ks.reduce((a, k) => (k.level > a.level ? k : a)).formId;
      expect(top(cut.kindrels)).toBe(top(full.kindrels));
      if (hall.identity) {
        const typed = cut.kindrels.filter((k) =>
          CONTENT.forms.get(k.formId)?.types.includes(hall.identity as never),
        );
        expect(typed.length * 2, id).toBeGreaterThanOrEqual(cut.kindrels.length);
      }
    });

    it(`${id}: hall teams field at most ${FIRST_LEG_TEAM_MAX}, routes ramp up to it`, () => {
      expect(hallTrainers.length).toBeGreaterThan(0);
      for (const t of hallTrainers) {
        const team = build(t, 'normal');
        expect(team.kindrels.length, t.id).toBeLessThanOrEqual(FIRST_LEG_TEAM_MAX);
        expect(team.aiTier, t.id).toBeLessThanOrEqual(FIRST_LEG_AI_TIER_MAX);
      }
      for (const t of route) {
        const n = build(t, 'casual').kindrels.length;
        expect(n, t.id).toBeLessThanOrEqual(
          t.storyPos <= FIRST_LEG_OPENING_POS ? 1 : FIRST_LEG_ROUTE_TEAM_MAX,
        );
      }
    });

    it(`${id}: Hard fields the authored team`, () => {
      // The authored team as Hard fields it (v0.76: with its `from: 'hard'` members).
      for (const t of [...route, ...hallTrainers])
        expect(build(t, 'hard').kindrels.length, t.id).toBe(teamOnDifficulty(t, 'hard').length);
    });
  }
});
