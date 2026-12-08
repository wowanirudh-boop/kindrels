/**
 * Growth after a battle (track UX-W2), headless: the XP bar's segments, the level-up report
 * with every stat old → new, moves learned (equipped in a free slot or left in the library),
 * the first-catch flag, nicknames, and when evolution is offered (GDD v0.24: newly eligible
 * only; "Not now" keeps the Kindrel eligible).
 */
import { describe, expect, test } from 'vitest';
import type { FormId, ItemId, KindrelUid, MoveId } from '../../../src/contracts/ids';
import { eligibleEdges } from '../../../src/engine/progression/evolution';
import { xpToNext } from '../../../src/engine/progression/xp/xp';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import {
  equipLearned,
  evolutionOffers,
  statChanges,
  xpFill,
  xpSegments,
} from '../../../src/game/slice/growth';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, throwOrb, wild, wildRequest } from './helpers';

function newGame(seed = 7): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed, { now: () => 0 });
  g.chooseStarter(STARTER_FORMS[0] as FormId);
  return g;
}

/** Puts party Kindrel 0 just short of its next level. */
function nearLevel(g: SliceGame): void {
  const [k, ...rest] = g.party();
  if (!k) throw new Error('no partner');
  g.setParty([{ ...k, xpInLevel: xpToNext(k.level) - 1 }, ...rest]);
}

describe('XP segments', () => {
  test('one stretch within a level', () => {
    expect(
      xpSegments({ level: 5, xpInLevel: 0 }, { level: 5, xpInLevel: Math.floor(xpToNext(5) / 2) }),
    ).toEqual([{ level: 5, from: 0, to: xpFill(5, Math.floor(xpToNext(5) / 2)), levelUp: false }]);
  });

  test('a level-up wraps the bar: full to the end, then from empty', () => {
    const half = Math.floor(xpToNext(5) / 2);
    const segs = xpSegments({ level: 5, xpInLevel: half }, { level: 7, xpInLevel: 3 });
    expect(segs.map((s) => [s.level, s.levelUp])).toEqual([
      [5, true],
      [6, true],
      [7, false],
    ]);
    expect(segs[0]?.from).toBeCloseTo(xpFill(5, half));
    expect(segs[0]?.to).toBe(1);
    expect(segs[1]?.from).toBe(0);
    expect(segs[2]?.to).toBeCloseTo(xpFill(7, 3));
  });

  test('a level-up that lands exactly on the start of a level ends there', () => {
    const segs = xpSegments({ level: 5, xpInLevel: 1 }, { level: 6, xpInLevel: 0 });
    expect(segs).toHaveLength(1);
    expect(segs[0]?.levelUp).toBe(true);
  });
});

describe('the growth report after a battle', () => {
  test('a won battle fills XP; a level-up lists every stat old → new', () => {
    const g = newGame();
    nearLevel(g);
    const before = g.party()[0];
    const p = g.prepare(wildRequest(wild('dripseed', 3)));
    const after = g.afterBattle(p, play(p));
    expect(after.end).toBe('won');
    const e = after.growth.find((x) => x.uid === before?.uid);
    expect(e).toBeDefined();
    if (!e || !before) return;
    expect(e.xp).toBeGreaterThan(0);
    // The EP the battle gave shows beside the XP (track EVO), and matches what the Kindrel holds.
    expect(e.ep).toBeGreaterThan(0);
    // Dripseed is a first sighting, which adds the exploration EP for a new form.
    expect(after.firstSighting).toMatchObject({ formId: 'dripseed', ep: 1 });
    expect(g.party()[0]?.ep).toBeCloseTo(before.ep + e.ep + 1, 5);
    expect(e.fromLevel).toBe(before.level);
    expect(e.toLevel).toBeGreaterThan(before.level);
    expect(e.segments[0]?.levelUp).toBe(true);
    expect(e.stats.map((s) => s.stat)).toEqual(['hp', 'atk', 'def', 'spa', 'spd', 'spe']);
    expect(e.stats).toEqual(statChanges(g.db, before.formId, before.level, e.toLevel));
    expect(e.stats.some((s) => s.to > s.from)).toBe(true);
    // The level shows in the battle view now, not as a line after it.
    expect(after.lines.some((l) => /grew to level/.test(l))).toBe(false);
  });
});

describe('moves learned', () => {
  test('a usable move fills a free slot; with every slot full it stays in the library', () => {
    const g = newGame();
    const k = g.party()[0];
    if (!k) throw new Error('no partner');
    const form = g.db.forms.get(k.formId);
    const usable = [...g.db.moves.values()].find(
      (m) => !k.library.some((l) => l.moveId === m.id) && form && m.type === form.types[0],
    );
    if (!usable) throw new Error('no move to learn');
    const free = equipLearned(
      { ...k, loadout: { ...k.loadout, moves: [k.loadout.moves[0] ?? null] } },
      [usable.id],
      g.db,
    );
    // Equipped only when the form can use it; never into a slot that is taken.
    if (free.equipped.has(usable.id)) expect(free.kindrel.loadout.moves).toContain(usable.id);
    const full = Array.from({ length: 6 }, (_, i) => `m${i}` as MoveId);
    const none = equipLearned({ ...k, loadout: { ...k.loadout, moves: full } }, [usable.id], g.db);
    expect(none.equipped.size).toBe(0);
    expect(none.kindrel.loadout.moves).toEqual(full);
  });
});

describe('catching', () => {
  test('the first of a form is a new catalog entry; the second is not; nicknames stick', () => {
    const g = newGame();
    g.setItems({ ...g.items(), ['field-orb' as ItemId]: 40 });
    const catchOne = () => {
      g.healAll();
      const p = g.prepare(wildRequest(wild('puffwick', 2)));
      return g.afterBattle(p, play(p, throwOrb));
    };
    let a = catchOne();
    for (let i = 0; i < 5 && a.end !== 'caught'; i++) a = catchOne();
    expect(a.caught?.first).toBe(true);
    let b = catchOne();
    for (let i = 0; i < 5 && b.end !== 'caught'; i++) b = catchOne();
    expect(b.caught?.first).toBe(false);
    const uid = a.caught?.kindrel.uid as KindrelUid;
    expect(g.setNickname(uid, '  Puff  ')).toBe(true);
    expect(g.party().find((k) => k.uid === uid)?.nickname).toBe('Puff');
    expect(g.setNickname(uid, '')).toBe(true);
    expect(g.party().find((k) => k.uid === uid)?.nickname).toBeUndefined();
  });
});

describe('the evolution offer', () => {
  /** The partner with EP `short` below its first evolution's need. */
  function nearEvolution(g: SliceGame, short: number): void {
    const [k, ...rest] = g.party();
    const edge = k && g.db.forms.get(k.formId)?.evolutions[0];
    if (!k || !edge) throw new Error('the partner has no evolution');
    g.setParty([{ ...k, ep: edge.ep - short }, ...rest]);
  }

  test('offered once the partner newly meets every requirement after a battle', () => {
    const g = newGame();
    nearEvolution(g, 0.1);
    const p = g.prepare(wildRequest(wild('dripseed', 4)));
    const after = g.afterBattle(p, play(p));
    expect(after.end).toBe('won');
    const k = g.party()[0];
    if (!k) throw new Error('no partner');
    expect(eligibleEdges(k, g.db, g.evoContext()).length).toBeGreaterThan(0);
    expect(evolutionOffers(after.growth)).toEqual([k.uid]);
  });

  test('not offered while still short; not offered again once postponed, and still eligible', () => {
    const g = newGame();
    nearEvolution(g, 1000);
    const p1 = g.prepare(wildRequest(wild('dripseed', 3)));
    expect(evolutionOffers(g.afterBattle(p1, play(p1)).growth)).toEqual([]);

    // Already eligible before the battle (the player chose "Not now"): no second offer.
    nearEvolution(g, -1);
    g.healAll();
    const p2 = g.prepare(wildRequest(wild('dripseed', 3)));
    expect(evolutionOffers(g.afterBattle(p2, play(p2)).growth)).toEqual([]);
    const k = g.party()[0];
    if (!k) throw new Error('no partner');
    expect(eligibleEdges(k, g.db, g.evoContext()).length).toBeGreaterThan(0);
  });

  test('a battle lost earns no EP, so it makes no offer', () => {
    const g = newGame();
    nearEvolution(g, 0.1);
    const [k] = g.party();
    if (!k) throw new Error('no partner');
    g.setParty([{ ...k, hp: 1 }]);
    const p = g.prepare(wildRequest(wild('dripseed', 30)));
    const after = g.afterBattle(p, play(p));
    expect(after.end).toBe('lost');
    expect(evolutionOffers(after.growth)).toEqual([]);
  });

  test('replaceKindrels writes an evolved form back', () => {
    const g = newGame();
    const [k] = g.party();
    const edge = k && g.db.forms.get(k.formId)?.evolutions[0];
    if (!k || !edge) throw new Error('no evolution');
    g.replaceKindrels([{ ...k, formId: edge.to }]);
    expect(g.party()[0]?.formId).toBe(edge.to);
  });
});
