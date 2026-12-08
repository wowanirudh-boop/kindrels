/**
 * Every battle facility through the game layer (track ENDGAME; GDD §17 v0.35 formats, §23
 * v0.45 facilities): each venue's battle carries its format's rules (boss actions, survive and
 * guard objectives, the endurance carry, a restriction, a co-op partner), the format really
 * plays (a boss side acts twice a turn, a survive battle ends on its objective), and each venue
 * is winnable: a smart player wins at least one of its battles across a few saves. The
 * Long Road carries HP into the next battle of a set.
 */
import { describe, expect, it } from 'vitest';
import {
  COLOSSUS_COURT,
  FACILITIES,
  HOURGLASS_KEEP,
  KINDRED_BRIDGE,
  LANTERN_ARCHIVE,
  LONG_ROAD,
  WARDEN_RING,
} from '../../../content/endgame/facilities';
import type { BattleResult } from '../../../src/contracts/battle';
import type { FacilityDef } from '../../../src/contracts/endgame';
import type { FormDef } from '../../../src/contracts/form';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { cooperativeAgent } from '../../../src/engine/battle/doubles';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { createRng } from '../../../src/engine/rng';
import {
  createLateSave,
  enterSpire,
  facilityEntryIssues,
  prepareSpireBattle,
  reportSpireBattle,
  type SpireBattle,
  spireRecord,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, type SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

/** The first entry (in party order) the facility accepts, or null. */
function entryFor(g: SliceGame, def: FacilityDef): string[] | null {
  const uids = g.party().map((k) => k.uid as string);
  const pick = (from: number, need: number, acc: string[]): string[] | null => {
    if (need === 0) return facilityEntryIssues(g, acc, def).length === 0 ? acc : null;
    for (let i = from; i < uids.length; i++) {
      const r = pick(i + 1, need - 1, [...acc, uids[i] as string]);
      if (r) return r;
    }
    return null;
  };
  return pick(0, def.entrySize, []);
}

const total = (f: FormDef) => Object.values(f.base).reduce((a, b) => a + b, 0);

/**
 * A late save with a strong party: the highest base-total final forms, one per family (for the
 * Lantern Archive, all sharing the strongest form's first type), so the check is about the
 * venue, not the late save's early-catalog party.
 */
function saveFor(def: FacilityDef, seed: number, strong = true): { g: SliceGame; entry: string[] } {
  const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);
  const plain = strong ? null : entryFor(g, def);
  if (plain) return { g, entry: plain };
  const finals = [...g.db.forms.values()]
    .filter((f) => f.final && !f.legendary && f.learnset.length > 0)
    .sort((a, b) => total(b) - total(a) || (a.id < b.id ? -1 : 1));
  const type = finals[0]?.types[0];
  const pool = def.entryRule ? finals.filter((f) => f.types.includes(type as never)) : finals;
  const seen = new Set<string>();
  const picked = pool.filter((f) => !seen.has(f.familyId) && seen.add(f.familyId));
  g.setParty(
    g.party().map((k, i) => {
      const f = picked[i];
      return f
        ? createKindrel(
            { uid: k.uid, formId: f.id, level: k.level, capture: { ...k.capture, formId: f.id } },
            g.db,
          )
        : k;
    }),
  );
  const entry = entryFor(g, def);
  if (!entry) throw new Error(`no entry for ${def.id}`);
  return { g, entry };
}

/** Plays a prepared facility battle with a smart player (and the partner, in co-op). */
function playSmart(g: SliceGame, b: SpireBattle): BattleResult {
  const player = createAiAgent('player', { tier: 4, data: b.data, forms: g.db.forms });
  const side0 = b.ally
    ? cooperativeAgent('player', b.setup.sides[0].controllers, [player, b.ally()])
    : player;
  return simulateBattle(b.setup, [side0, b.foe()], b.data, { createRng, features: b.features }).result;
}

describe('every facility carries its format (ENDGAME)', () => {
  it('names eight venues, each its own format', () => {
    expect(FACILITIES.map((f) => f.style?.kind)).toEqual([
      'standard',
      'standard',
      'boss',
      'survive',
      'guard',
      'endurance',
      'restricted',
      'coop',
    ]);
    expect(FACILITIES.filter((f) => f.format === 'doubles').map((f) => f.id)).toEqual([
      'twin-span',
      'warden-ring',
      'kindred-bridge',
    ]);
  });

  it('Colossus Court: a boss acting twice a turn, above the entry’s level', () => {
    const { g, entry } = saveFor(COLOSSUS_COURT, 21);
    enterSpire(g, entry, COLOSSUS_COURT);
    const b = prepareSpireBattle(g, COLOSSUS_COURT);
    expect(b.setup.rules.actionsPerTurn).toBe(2);
    expect(b.setup.sides[1].roster.every((k) => k.level === 420)).toBe(true);
    expect(b.setup.sides[0].roster.every((k) => k.level === 400)).toBe(true);
    const r = playSmart(g, b);
    // The boss side gave two actions in its turns.
    expect(r.commandLog.some(([, foe]) => foe.actions.length === 2)).toBe(true);
  });

  it('Hourglass Keep: a survive objective, ended by lasting the turns', () => {
    const { g, entry } = saveFor(HOURGLASS_KEEP, 21);
    enterSpire(g, entry, HOURGLASS_KEEP);
    const b = prepareSpireBattle(g, HOURGLASS_KEEP);
    expect(b.setup.rules.objective).toEqual({ kind: 'survive', turns: 6, side: 0 });
    const r = playSmart(g, b);
    if (r.winner === 0) expect([r.endReason, r.turns]).toEqual(['objective', 6]);
  });

  it('Warden Ring: doubles, the entry’s second Kindrel is the ward', () => {
    const { g, entry } = saveFor(WARDEN_RING, 21);
    enterSpire(g, entry, WARDEN_RING);
    const b = prepareSpireBattle(g, WARDEN_RING);
    expect(b.setup.format).toBe('doubles');
    expect(b.setup.rules.objective).toEqual({ kind: 'guardAlly', side: 0, slot: 1 });
    expect(b.setup.sides[0].roster[1]?.uid).toBe(entry[1]);
  });

  it('Lantern Archive: the set’s restriction seals moves on both sides', () => {
    const { g, entry } = saveFor(LANTERN_ARCHIVE, 21);
    enterSpire(g, entry, LANTERN_ARCHIVE);
    const b = prepareSpireBattle(g, LANTERN_ARCHIVE);
    expect(b.setup.rules.restriction?.id).toBe('low-power');
    for (const side of b.setup.sides)
      for (const k of side.roster) {
        const attacks = k.moves.filter((m) => (b.data.moves.get(m.moveId)?.power ?? 0) > 0);
        // At most the one kept weakest attack may exceed the cap.
        expect(
          attacks.filter((m) => (b.data.moves.get(m.moveId)?.power ?? 0) > 80).length,
        ).toBeLessThanOrEqual(1);
      }
  });

  it('Kindred Bridge: a rival beside the player, two trainers across', () => {
    const { g, entry } = saveFor(KINDRED_BRIDGE, 21);
    enterSpire(g, entry, KINDRED_BRIDGE);
    const b = prepareSpireBattle(g, KINDRED_BRIDGE);
    expect(b.request.allyTrainerId).toBeDefined();
    expect(b.request.trainerIds).toHaveLength(2);
    expect(b.setup.sides[0].controllers).toEqual(['player', `ally:${b.request.allyTrainerId}`]);
    // Interleaved: player lead, partner lead, then the rest.
    expect(b.setup.sides[0].roster[0]?.uid).toBe(entry[0]);
    expect(entry).not.toContain(b.setup.sides[0].roster[1]?.uid);
    expect(b.ally).toBeTypeOf('function');
    expect(b.trainerName).toContain('&');
    const r = playSmart(g, b);
    expect(['won', 'lost']).toContain(reportSpireBattle(g, b, r).after?.end);
  });

  it('the Long Road carries a won battle’s HP into the next battle of the set', () => {
    for (const seed of [21, 22, 23, 24, 25, 26]) {
      const { g, entry } = saveFor(LONG_ROAD, seed);
      enterSpire(g, entry, LONG_ROAD);
      const b = prepareSpireBattle(g, LONG_ROAD);
      expect(b.setup.rules.carryStamina).toBe(true);
      const r = playSmart(g, b);
      reportSpireBattle(g, b, r);
      if (r.winner !== 0) continue;
      const carry = spireRecord(g, LONG_ROAD).run?.carry ?? {};
      expect(Object.keys(carry).length).toBeGreaterThan(0);
      const next = prepareSpireBattle(g, LONG_ROAD);
      for (const k of next.setup.sides[0].roster) {
        const c = carry[k.uid];
        if (!c) continue;
        expect(k.hp).toBe(c.hpPm === 0 ? 0 : Math.max(1, Math.round((k.stats.hp * c.hpPm) / 1000)));
      }
      expect(next.setup.sides[0].roster.some((k) => k.hp < k.stats.hp)).toBe(true);
      return;
    }
    throw new Error('no Long Road battle was won');
  });
});

describe('every facility is winnable (ENDGAME)', () => {
  for (const def of FACILITIES)
    it(`${def.name} (${def.style?.kind ?? 'standard'})`, () => {
      // Eight saves, with the strong party and with the late save's own.
      for (const [seed, strong] of [31, 32, 33, 34, 35, 36, 37, 38].flatMap((x) => [
        [x, true] as const,
        [x, false] as const,
      ])) {
        const { g, entry } = saveFor(def, seed, strong);
        enterSpire(g, entry, def);
        const b = prepareSpireBattle(g, def);
        const r = playSmart(g, b);
        const rep = reportSpireBattle(g, b, r);
        if (r.winner === 0) {
          expect(rep.report.record.run?.streak).toBe(1);
          expect(rep.report.outcome.kind).toBe('facility');
          return;
        }
      }
      throw new Error(`${def.name}: no battle won in sixteen tries`);
    });
});
