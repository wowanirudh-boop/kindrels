import { describe, expect, it } from 'vitest';
import type { FormDef } from '../../../contracts/form';
import { moveId, TYPE_IDS, type TypeId } from '../../../contracts/ids';
import type { MoveDef } from '../../../contracts/move';
import { LEARN_LEVELS } from '../bands/learnLevels';
import { LOADOUT_SLOTS } from '../library/loadout';
import { fxCatalog, fxForm, fxKindrel } from './catalog.fixture';
import { chooseCoverageTypes, generatePlan, layPlan } from './generate';
import { learnsetInvariantIssues } from './invariants';
import {
  attackRankValue,
  attackStatFit,
  levelMovesetFor,
  makeLevelMoveset,
  npcStatusUse,
} from './levelMoveset';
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

describe('NPC moveset ranking by the matching attacking stat (balance P1)', () => {
  const base = catalog.get(moveId('rock-attack-3')) as MoveDef;
  const special: MoveDef = {
    ...base,
    requires: [],
    id: moveId('fx-special-rock'),
    category: 'special',
    power: 90,
    accuracy: 100,
  };
  const physical: MoveDef = {
    ...base,
    requires: [],
    id: moveId('fx-physical-rock'),
    category: 'physical',
    power: 85,
    accuracy: 100,
  };
  const moves = new Map<string, MoveDef>([
    [special.id, special],
    [physical.id, physical],
  ]);
  const rockForm = (atk: number, spa: number): FormDef => ({
    ...fxForm('fx-fossil', ['rock']),
    base: { hp: 70, atk, def: 90, spa, spd: 70, spe: 40 },
    learnset: [
      { level: 1, moveId: physical.id },
      { level: 1, moveId: special.id },
    ],
  });

  it('scales an attack by the matching stat over the higher one', () => {
    const f = rockForm(93, 62);
    expect(attackStatFit(f, 'physical')).toBe(1);
    expect(attackStatFit(f, 'special')).toBeCloseTo(62 / 93);
    expect(attackStatFit(f, 'status')).toBe(1);
    expect(attackRankValue(f, physical)).toBeCloseTo(85 * 1.5);
    expect(attackRankValue(f, special)).toBeCloseTo(90 * 1.5 * (62 / 93));
  });

  it('gives a physical form the physical own-type attack over a slightly stronger special one', () => {
    // The fossiclast case from the T25 report (atk 93, spa 62): crag-crash over crystal-ray.
    expect(levelMovesetFor(rockForm(93, 62), 50, 0, moves)[0]).toBe(physical.id);
    expect(levelMovesetFor(rockForm(62, 93), 50, 0, moves)[0]).toBe(special.id);
    // Equal stats: plain power decides, as before.
    expect(levelMovesetFor(rockForm(80, 80), 50, 0, moves)[0]).toBe(special.id);
  });

  it('is deterministic and keeps the later-learned move among equal ranks', () => {
    const twin: MoveDef = { ...physical, id: moveId('fx-physical-rock-2') };
    const m2 = new Map(moves).set(twin.id, twin);
    const f = {
      ...rockForm(93, 62),
      learnset: [...rockForm(93, 62).learnset, { level: 2, moveId: twin.id }],
    };
    const a = levelMovesetFor(f, 50, 0, m2);
    expect(a[0]).toBe(twin.id);
    expect(levelMovesetFor(f, 50, 0, m2)).toEqual(a);
  });
});

describe('NPC status slot prefers a move the AI uses (balance P4)', () => {
  const base = catalog.get(moveId('rock-attack-3')) as MoveDef;
  const attack = (id: string, type: MoveDef['type']): MoveDef => ({
    ...base,
    requires: [],
    id: moveId(id),
    type,
    category: 'physical',
    power: 80,
    accuracy: 100,
  });
  const status = (id: string, effects: MoveDef['effects'], target: MoveDef['target'] = 'self'): MoveDef => ({
    ...base,
    requires: [],
    id: moveId(id),
    category: 'status',
    power: 0,
    accuracy: null,
    target,
    effects,
  });
  const terrainMove = status('fx-terrain', [{ kind: 'terrain', terrain: 'charged' }], 'field');
  const guardUp = status('fx-guard-up', [
    { kind: 'stages', stat: 'def', by: 1, self: true },
    { kind: 'stages', stat: 'spd', by: 1, self: true },
  ]);
  const atkUp = status('fx-atk-up', [{ kind: 'stages', stat: 'atk', by: 2, self: true }]);
  const spaUp = status('fx-spa-up', [{ kind: 'stages', stat: 'spa', by: 2, self: true }]);
  const mend = status('fx-mend', [{ kind: 'heal', num: 1, den: 2 }]);
  const sunny = status('fx-sun', [{ kind: 'weather', weather: 'sun' }], 'field');
  const wardUp = status('fx-ward', [{ kind: 'sideCondition', condition: 'ward', side: 'own' }], 'ownSide');
  const form = (types: FormDef['types'], atk = 95, spa = 60): FormDef => ({
    ...fxForm('fx-status', types),
    base: { hp: 70, atk, def: 70, spa, spd: 70, spe: 70 },
  });

  it('rates status moves by how often the AI uses them', () => {
    const f = form(['fire']);
    expect(npcStatusUse(f, mend)).toBe(2);
    expect(npcStatusUse(f, atkUp)).toBe(1);
    expect(npcStatusUse(f, spaUp)).toBe(0);
    expect(npcStatusUse(form(['fire'], 60, 95), spaUp)).toBe(1);
    expect(npcStatusUse(f, wardUp)).toBe(1);
    expect(npcStatusUse(f, sunny)).toBe(1);
    expect(npcStatusUse(form(['rock']), sunny)).toBe(0);
    expect(npcStatusUse(f, terrainMove)).toBe(0);
    expect(npcStatusUse(f, guardUp)).toBe(0);
  });

  const atks = [
    attack('fx-a-rock', 'rock'),
    attack('fx-a-fire', 'fire'),
    attack('fx-a-water', 'water'),
    attack('fx-a-air', 'air'),
  ];
  const setOf = (f: FormDef, extra: MoveDef[]) => {
    const all = [...atks, ...extra];
    const moves = new Map<string, MoveDef>(all.map((m) => [m.id, m]));
    const withMoves = { ...f, learnset: all.map((m, i) => ({ level: 1 + i, moveId: m.id })) };
    return levelMovesetFor(withMoves, 50, 0, moves, { moves: 4, combos: 0 });
  };

  it('gives the slot of a status move the AI never uses to another attack', () => {
    const set = setOf(form(['rock']), [terrainMove, guardUp]);
    expect(set).toHaveLength(4);
    expect(set).not.toContain(terrainMove.id);
    expect(set).not.toContain(guardUp.id);
  });

  it('keeps the latest-learned usable status move, skipping a later one the AI never uses', () => {
    const set = setOf(form(['rock']), [mend, atkUp, terrainMove]);
    expect(set).toContain(atkUp.id);
    expect(set).not.toContain(mend.id);
    expect(set).not.toContain(terrainMove.id);
    expect(set.filter((id) => id.startsWith('fx-a-'))).toHaveLength(3);
  });

  it('still fills an empty slot with an unused status move when attacks run out', () => {
    const f = form(['rock']);
    const a0 = atks[0] as MoveDef;
    const moves = new Map<string, MoveDef>([
      [a0.id, a0],
      [terrainMove.id, terrainMove],
    ]);
    const withMoves = {
      ...f,
      learnset: [
        { level: 1, moveId: a0.id },
        { level: 2, moveId: terrainMove.id },
      ],
    };
    expect(levelMovesetFor(withMoves, 50, 0, moves)).toEqual([a0.id, terrainMove.id]);
  });
});
