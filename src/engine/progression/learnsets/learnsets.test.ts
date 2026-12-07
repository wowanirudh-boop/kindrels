import { describe, expect, it } from 'vitest';
import type { FormDef } from '../../../contracts/form';
import { moveId, TYPE_IDS, type TypeId } from '../../../contracts/ids';
import { LEARN_LEVELS } from '../bands/learnLevels';
import { LOADOUT_SLOTS } from '../library/loadout';
import { fxCatalog, fxForm, fxKindrel } from './catalog.fixture';
import { chooseCoverageTypes, generatePlan, layPlan } from './generate';
import { learnsetInvariantIssues } from './invariants';
import { levelMovesetFor, makeLevelMoveset } from './levelMoveset';
import { learnTierAt, tierWindow } from './tiers';

const catalog = fxCatalog();
const withLearnset = (f: FormDef, plan: string[]): FormDef => ({
  ...f,
  learnset: layPlan(plan.map((x) => moveId(x))),
});

describe('learn tier by level', () => {
  it('follows 1 / 15 / 45 / 100 / 180 / 280', () => {
    expect([1, 14, 15, 44, 45, 99, 100, 179, 180, 279, 280, 460].map(learnTierAt)).toEqual([
      1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
    ]);
    expect(tierWindow(1)).toEqual({ lo: 1, hi: 1 });
    expect(tierWindow(100)).toEqual({ lo: 3, hi: 4 });
  });
});

describe('learnset generation on fixture forms', () => {
  const cases: { types: TypeId[]; anatomy: FormDef['anatomy'] }[] = [
    ...TYPE_IDS.map((t) => ({ types: [t], anatomy: [] })),
    ...TYPE_IDS.map((t) => ({ types: [t], anatomy: ['claws' as const] })),
    { types: ['fire', 'air'], anatomy: [] },
    { types: ['normal', 'astra'], anatomy: ['claws'] },
  ];
  for (const c of cases)
    it(`builds a valid ${LEARN_LEVELS.length}-slot learnset for ${c.types.join('/')} ${c.anatomy.join(',') || 'no anatomy'}`, () => {
      const form = fxForm(`fx-${c.types.join('-')}`, c.types, c.anatomy);
      const g = generatePlan(form, catalog.values());
      expect(g.plan).toHaveLength(LEARN_LEVELS.length);
      expect(new Set(g.plan).size).toBe(g.plan.length);
      expect(learnsetInvariantIssues({ ...form, learnset: g.learnset }, catalog)).toEqual([]);
      // Own types make up the largest share.
      const own = g.plan.filter((id) => c.types.includes(catalog.get(id)?.type as TypeId)).length;
      expect(own).toBeGreaterThanOrEqual(10);
    });

  it('is deterministic', () => {
    const form = fxForm('fx-d', ['water']);
    expect(generatePlan(form, catalog.values())).toEqual(generatePlan(form, catalog.values()));
  });

  it('keeps pinned moves in their authored order', () => {
    const form = fxForm('fx-p', ['grass']);
    const pinned = ['grass-attack-6', 'grass-attack-1', 'fire-attack-4'].map((x) => moveId(x));
    // Out of order: tier VI before tier I cannot be laid.
    expect(() => generatePlan(form, catalog.values(), { pinned })).toThrow(RangeError);
    const ordered = ['grass-attack-1', 'fire-attack-4', 'grass-attack-6'].map((x) => moveId(x));
    const g = generatePlan(form, catalog.values(), { pinned: ordered });
    const at = ordered.map((id) => g.plan.indexOf(id));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('reports a catalog too small to fill the schedule', () => {
    const tiny = [...catalog.values()].filter((m) => m.type === 'fire');
    expect(() => generatePlan(fxForm('fx-t', ['fire']), tiny, { coverage: [] })).toThrow(/no move of tier/);
  });

  it('picks coverage types that add super-effective targets', () => {
    const chart = {
      fire: { grass: 2 },
      water: { fire: 2, rock: 2 },
      rock: { ice: 2 },
      ice: { grass: 2 },
    } as never;
    expect(chooseCoverageTypes(['fire'], chart, 2)).toEqual(['water', 'rock']);
  });

  it('layPlan needs exactly one move per slot', () => {
    expect(() => layPlan([moveId('fire-attack-1')])).toThrow(RangeError);
  });
});

describe('learnset invariants', () => {
  const form = fxForm('fx-inv', ['fire']);
  const good = generatePlan(form, catalog.values()).plan as string[];
  const codes = (plan: string[]) =>
    learnsetInvariantIssues(withLearnset(form, plan), catalog).map((i) => i.code);

  it('pass for a generated plan', () => expect(codes(good)).toEqual([]));

  it('catch a move above or below the tier window', () => {
    const high = [...good];
    high[0] = 'fire-attack-2';
    expect(codes(high)).toContain('learnset-tier-window');
    const low = [...good];
    low[33] = 'water-status-1';
    expect(codes(low)).toContain('learnset-tier-window');
  });

  it('catch repeats, unknown moves, missing anatomy and no tier IV by 180', () => {
    const rep = [...good];
    rep[1] = rep[0] as string;
    expect(codes(rep)).toContain('learnset-repeat');
    const unk = [...good];
    unk[2] = 'nope';
    expect(codes(unk)).toContain('learnset-unknown-move');
    const claws = [...good];
    claws[12] = 'fire-attack-3';
    expect(codes(claws)).toContain('learnset-incompatible');
    const noHigh = good.map((id, i) => {
      const lvl = LEARN_LEVELS[i] as number;
      return lvl >= 100 && lvl <= 180
        ? `${['water', 'ice', 'rock', 'dark', 'bug', 'ghost'][i - 16]}-status-3`
        : id;
    });
    expect(codes(noHigh)).toContain('learnset-high-tier');
  });

  it('catch a band with too few moves', () => {
    const f = { ...form, learnset: layPlan(good.map((x) => moveId(x))).filter((e) => e.level < 380) };
    expect(learnsetInvariantIssues(f, catalog).map((i) => i.code)).toContain('learnset-band-coverage');
  });
});

describe('NPC movesets', () => {
  const form = { ...fxForm('fx-npc', ['fire']), npcExtras: [moveId('dragon-attack-6')] };
  const g = generatePlan(form, catalog.values());
  const full = { ...form, learnset: g.learnset };

  it('uses only moves learned by the level, at most the slot count, mostly attacks of many types', () => {
    const set = levelMovesetFor(full, 60, 0, catalog);
    const learned = new Set(g.learnset.filter((e) => e.level <= 60).map((e) => e.moveId));
    expect(set.length).toBeLessThanOrEqual(LOADOUT_SLOTS.moves);
    expect(set.every((id) => learned.has(id))).toBe(true);
    const attackTypes = new Set(
      set
        .map((id) => catalog.get(id))
        .filter((m) => m?.category !== 'status')
        .map((m) => m?.type),
    );
    expect(attackTypes.size).toBeGreaterThanOrEqual(3);
  });

  it('adds one npcExtras move from the extra kit tier, and binds to a database', () => {
    expect(levelMovesetFor(full, 300, 4, catalog)).toContain('dragon-attack-6');
    expect(levelMovesetFor(full, 300, 1, catalog)).not.toContain('dragon-attack-6');
    const lm = makeLevelMoveset(
      { forms: new Map([[full.id, full]]), moves: catalog },
      { moves: 4, combos: 0 },
    );
    expect(lm(full.id, 300, 0)).toHaveLength(4);
    expect(fxKindrel(full, {}).formId).toBe(full.id);
  });
});
