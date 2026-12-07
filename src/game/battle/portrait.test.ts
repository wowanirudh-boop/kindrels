/**
 * Trainer portraits (track C1): who gets a bust, and that every bust fits the field clear of
 * the HUD in every layout.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { BATTLE_FORMATS, type BattleData } from '../../contracts/battle';
import { computeViewport, VIEWPORT_MATRIX } from '../../platform/viewport/compute';
import { lookFor } from '../world/render/actors/resolve';
import { buildTrainerIndex } from '../world/render/actors/trainerIndex';
import { FIXTURE_TRAINER, type FixtureOptions, fixtureBattle } from './fixtures';
import { battleLayout, hudRects, overlaps } from './layout';
import { BUST_ASPECT, BUST_MAX_DP, BUST_MIN_DP, portraitSlots, portraitTrainers } from './portrait';

const DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

const setup = (o: Partial<FixtureOptions>) =>
  fixtureBattle({ format: 'singles', kind: 'trainer', seed: 1, ...o }, DATA).setup;

const VIEWPORTS = [
  ...VIEWPORT_MATRIX,
  { name: 'small-phone-landscape-667x375', input: { cssW: 667, cssH: 375, dpr: 2 } },
  { name: 'small-phone-portrait-360x640', input: { cssW: 360, cssH: 640, dpr: 2 } },
];

describe('portraitTrainers', () => {
  it('portrays no one in a wild battle', () => {
    expect(portraitTrainers(setup({ kind: 'wild' }))).toEqual([]);
  });

  it('portrays the foe trainer, ended by its slot 0 send-out', () => {
    expect(portraitTrainers(setup({}))).toEqual([{ side: 1, slot: 0, trainerId: FIXTURE_TRAINER }]);
    expect(portraitTrainers(setup({ format: 'doubles' }))).toEqual([
      { side: 1, slot: 0, trainerId: FIXTURE_TRAINER },
    ]);
  });

  it('portrays both trainers of a pair, and a cooperative partner', () => {
    const s = setup({ format: 'doubles', trainerIds: ['ace-a', 'ace-b'], allyId: 'partner-c' });
    expect(portraitTrainers(s)).toEqual([
      { side: 1, slot: 0, trainerId: 'ace-a' },
      { side: 1, slot: 1, trainerId: 'ace-b' },
      { side: 0, slot: 1, trainerId: 'partner-c' },
    ]);
  });
});

describe('portrait looks', () => {
  it('match the overworld look, rank cape included', () => {
    const index = buildTrainerIndex();
    const masters = [...index.values()].filter((t) => t.role === 'hallMaster');
    expect(masters.length).toBeGreaterThan(0);
    for (const t of masters) expect(lookFor(t.id, { trainer: t })?.rank).toBe('master');
  });
});

describe.each(VIEWPORTS)('portrait slots: $name', ({ input }) => {
  const v = computeViewport(input);
  const cases = [
    { name: 'one trainer', o: {} },
    { name: 'a pair', o: { trainerIds: ['ace-a', 'ace-b'] } },
    { name: 'a pair and a partner', o: { trainerIds: ['ace-a', 'ace-b'], allyId: 'partner-c' } },
  ];
  describe.each(BATTLE_FORMATS)('%s', (format) => {
    const l = battleLayout(v, format);
    it.each(cases)('$name: busts fit the field clear of the HUD', ({ o }) => {
      const trainers = portraitTrainers(setup({ format, ...o }));
      const slots = portraitSlots(l, trainers);
      expect(slots.length).toBe(trainers.length);
      // The lone foe trainer always gets a bust.
      expect(slots[0]).not.toBeNull();
      const placed = slots.filter((r) => r !== null);
      for (const r of placed) {
        expect(r.x).toBeGreaterThanOrEqual(-0.01);
        expect(r.y).toBeGreaterThanOrEqual(-0.01);
        expect(r.x + r.w).toBeLessThanOrEqual(l.w + 0.01);
        expect(r.y + r.h).toBeLessThanOrEqual(l.panel.y + 0.01);
        expect(r.h).toBeGreaterThanOrEqual(BUST_MIN_DP);
        expect(r.h).toBeLessThanOrEqual(BUST_MAX_DP + 0.01);
        expect(r.w / r.h).toBeCloseTo(BUST_ASPECT, 5);
        for (const hud of hudRects(l)) expect(overlaps(r, hud)).toBe(false);
      }
      for (let i = 0; i < placed.length; i++)
        for (let j = i + 1; j < placed.length; j++)
          expect(overlaps(placed[i] as never, placed[j] as never)).toBe(false);
    });
  });
});
