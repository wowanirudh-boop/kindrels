/**
 * Every orb, healing item, held item, catalyst, manual, fossil and traversal item has an engine
 * path that uses it (REVIEW.md P4, P12).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { REGION_EXCAVATION } from '../../../content/items/excavation';
import { CRAFT_RECIPES, CRAFTING_CLASS } from '../../../content/items/recipes';
import { HUSH_CHARM_ID } from '../../../content/items/traversal';
import type { BattleAction, BattleKindrel } from '../../../src/contracts/battle';
import { classId, type ItemId, type KindrelUid, trainerId } from '../../../src/contracts/ids';
import type { Inventory, ItemDef } from '../../../src/contracts/item';
import { simulateBattle } from '../../../src/engine/battle/core';
import type { HookName } from '../../../src/engine/battle/effects';
import { DEFAULT_EFFECTS, talentHandlers, validateSetupEffects } from '../../../src/engine/battle/effects';
import { presetIdFor, rulesFor } from '../../../src/engine/battle/features';
import { evolve } from '../../../src/engine/progression/evolution';
import {
  addItem,
  capabilitiesOf,
  captureResolver,
  catalystEdges,
  catalystUses,
  collectDig,
  craft,
  encounterItemMul,
  FOSSIL_REVIVAL_LEVEL,
  giveHeldItem,
  manualMove,
  orbFactors,
  removeItem,
  reviveFossil,
  takeHeldItem,
  teachFromManual,
  teachLevel,
  travelItemFor,
  useHealingItem,
} from '../../../src/engine/progression/items';
import {
  decodeKindrel,
  encodeKindrel,
  formOf,
  heldItemBattleTalent,
  heldItemTalentId,
  maxHpOf,
  toBattleKindrel,
} from '../../../src/engine/progression/kindrel';
import { libraryEntry } from '../../../src/engine/progression/library';
import { createRng } from '../../../src/engine/rng';
import { F_DATA, fm, fSetup, k, resting, script } from '../battles/features/helpers';
import { ofKind } from '../battles/helpers/fixtures';
import { createTestRng } from '../battles/helpers/testRng';
import { CHANGELING, DUNCE, FOSSIL_FORM, fxKindrel, iid, itemsDb, itemsOf, SCHOLAR } from './fixture';

const db = itemsDb();
const FREE = { inBattle: false, stageLocked: false };
const LOCKED = { inBattle: false, stageLocked: true };
const BATTLE = { inBattle: true, stageLocked: false };
const inv = (...ids: ItemId[]): Inventory => ids.reduce((a, id) => addItem(a, id), {} as Inventory);

function value<T>(r: { ok: true; value: T } | { ok: false; error: { text: string } }): T {
  if (!r.ok) throw new Error(r.error.text);
  return r.value;
}

describe('orbs', () => {
  const coast = { climate: 'coast', weather: 'clear', period: 'day' } as const;

  it('every orb gives its quality, and its specialty fits only where it should', () => {
    for (const orb of itemsOf('orb')) {
      const q = orb.effects.find((e) => e.kind === 'captureQuality')?.quality;
      const f = orbFactors(orb, { types: ['normal'], status: null, encounter: coast });
      expect(f?.orbQuality, orb.id).toBe(q);
    }
    const fits = (id: string, t: Parameters<typeof orbFactors>[1]) =>
      orbFactors(CONTENT.items.get(iid(id)), t)?.orbSpecialtyFits;
    expect(fits('shore-orb', { types: ['normal'], status: null, encounter: coast })).toBe(true);
    expect(
      fits('shore-orb', { types: ['normal'], status: null, encounter: { ...coast, climate: 'hot' } }),
    ).toBe(false);
    expect(
      fits('dusk-orb', { types: ['normal'], status: null, encounter: { ...coast, period: 'night' } }),
    ).toBe(true);
    expect(
      fits('squall-orb', { types: ['normal'], status: null, encounter: { ...coast, weather: 'storm' } }),
    ).toBe(true);
    expect(fits('lull-orb', { types: ['normal'], status: 'sleep' })).toBe(true);
    expect(fits('lull-orb', { types: ['normal'], status: null })).toBe(false);
    expect(fits('star-orb', { types: ['water', 'astra'], status: null })).toBe(true);
    expect(fits('field-orb', { types: ['normal'], status: null, encounter: coast })).toBe(false);
    expect(orbFactors(CONTENT.items.get(iid('mending-salve')), { types: [], status: null })).toBeNull();
  });

  it('every orb works in a wild battle through the capture command, with odds scaled by quality and specialty', () => {
    const trainer = {
      resistanceOf: () => 30,
      classBonus: 0,
      trainerCapability: 1000,
      knowledgeOf: () => 0 as const,
    };
    const resolver = captureResolver(
      CONTENT.items,
      { climate: 'coast', weather: 'clear', period: 'day' },
      trainer,
    );
    const oddsWith = (orbId: ItemId) => {
      const s = fSetup([k('a')], [k('wild', { hp: 1 })], {
        wild: true,
        items: [{ [orbId]: 1 }, {}],
        rules: { ...rulesFor(presetIdFor('wild')), turnLimit: 1 },
      });
      const capture: BattleAction = { kind: 'capture', orbId, target: { side: 1, slot: 0 } };
      const sim = simulateBattle(s, [script('a', [capture]), resting('wild')], F_DATA, {
        createRng: createTestRng,
        features: { items: CONTENT.items, capture: resolver },
      });
      const e = ofKind(sim.events, 'capture')[0];
      expect(e, orbId).toBeDefined();
      return e?.odds as number;
    };
    const base = oddsWith(iid('field-orb'));
    for (const orb of itemsOf('orb')) {
      const f = orbFactors(orb, {
        types: ['normal'],
        status: null,
        encounter: { climate: 'coast', weather: 'clear', period: 'day' },
      });
      const mul = (f?.orbQuality ?? 1) * (f?.orbSpecialtyFits ? 1.5 : 1);
      expect(Math.abs(oddsWith(orb.id) - Math.min(1_000_000, base * mul)), orb.id).toBeLessThanOrEqual(2);
    }
  });
});

describe('healing items', () => {
  it('every healing item works in battle through the item command', () => {
    for (const item of itemsOf('healing')) {
      const revives = item.effects.some((e) => e.kind === 'revive');
      const hurt = { ...k('a', { moves: ['hammer'] }), status: 'burn' as const };
      hurt.hp = Math.floor(hurt.stats.hp / 3);
      const s = fSetup([hurt, k('b', { hp: 0 })], [k('wall', { stats: { hp: 100_000 } })], {
        items: [{ [item.id]: 1 }, {}],
        rules: { turnLimit: 2, itemPolicy: { kind: 'unlimited' } },
      });
      // Turn 1 spends stamina on a heavy move, turn 2 uses the item.
      const use: BattleAction = { kind: 'item', itemId: item.id, target: revives ? 1 : 0 };
      const sim = simulateBattle(
        s,
        [script('a', [{ kind: 'move', slot: 0, moveId: fm('hammer') }, use]), resting('wall')],
        F_DATA,
        {
          createRng: createTestRng,
          features: { items: CONTENT.items },
        },
      );
      expect(ofKind(sim.events, 'item'), item.id).toHaveLength(1);
      const expected: Record<string, string> = {
        heal: 'heal',
        cure: 'cure',
        revive: 'revive',
        restoreStamina: 'staminaChange',
      };
      for (const e of item.effects)
        expect(ofKind(sim.events, expected[e.kind] as string).length, `${item.id} ${e.kind}`).toBeGreaterThan(
          0,
        );
    }
  });

  it('heal, cure and revive work outside battle and use the item up; stamina-only items do not', () => {
    const fresh = fxKindrel(db, SCHOLAR, 30);
    const max = maxHpOf(formOf(db, SCHOLAR), 30);
    for (const item of itemsOf('healing')) {
      const revives = item.effects.some((e) => e.kind === 'revive');
      const k0 = revives
        ? { ...fresh, hp: 0 }
        : { ...fresh, hp: Math.floor(max / 4), status: 'poison' as const };
      const r = useHealingItem(k0, item.id, inv(item.id), db, FREE);
      if (item.effects.every((e) => e.kind === 'restoreStamina')) {
        expect(r.ok, item.id).toBe(false);
        continue;
      }
      const out = value(r);
      expect(out.inventory[item.id], item.id).toBeUndefined();
      if (revives) expect(out.kindrel.hp, item.id).toBeGreaterThan(0);
      if (item.effects.some((e) => e.kind === 'heal')) expect(out.kindrel.hp, item.id).toBeGreaterThan(k0.hp);
      if (item.effects.some((e) => e.kind === 'cure')) expect(out.kindrel.status, item.id).toBeNull();
      expect(out.kindrel.hp).toBeLessThanOrEqual(max);
    }
  });

  it('is refused with no effect, in battle, under a championship lock or with none held', () => {
    const k0 = fxKindrel(db, SCHOLAR, 30);
    expect(useHealingItem(k0, iid('mending-salve'), inv(iid('mending-salve')), db, FREE).ok).toBe(false);
    const hurt = { ...k0, hp: 1 };
    expect(useHealingItem(hurt, iid('mending-salve'), inv(iid('mending-salve')), db, BATTLE).ok).toBe(false);
    expect(useHealingItem(hurt, iid('mending-salve'), inv(iid('mending-salve')), db, LOCKED).ok).toBe(false);
    expect(useHealingItem(hurt, iid('mending-salve'), {}, db, FREE).ok).toBe(false);
    expect(
      useHealingItem({ ...k0, hp: 0 }, iid('mending-salve'), inv(iid('mending-salve')), db, FREE).ok,
    ).toBe(false);
  });
});

describe('held items', () => {
  it('every held item can be given and taken back, and reaches the battle as an always-on talent', () => {
    const base = fxKindrel(db, SCHOLAR, 30);
    for (const item of itemsOf('held')) {
      const given = value(giveHeldItem(base, item.id, inv(item.id), db, FREE));
      expect(given.kindrel.heldItem).toBe(item.id);
      expect(given.inventory[item.id]).toBeUndefined();
      const back = value(takeHeldItem(given.kindrel, given.inventory, FREE));
      expect(back.kindrel.heldItem).toBeUndefined();
      expect(back.inventory[item.id]).toBe(1);

      const talent = heldItemBattleTalent(item.id, CONTENT.items);
      expect(talent?.id).toBe(heldItemTalentId(item.id));
      const bk: BattleKindrel = { ...k('h'), talents: talent ? [talent] : [] };
      expect(bk.talents).toHaveLength(1);
      const setup = fSetup([bk], [k('foe')]);
      expect(validateSetupEffects(setup, DEFAULT_EFFECTS), item.id).toEqual([]);
      const hooks = Object.keys(
        DEFAULT_EFFECTS.get(item.effects[0]?.kind as string).hooks ?? {},
      ) as HookName[];
      expect(hooks.length, item.id).toBeGreaterThan(0);
      const handlers = talentHandlers(DEFAULT_EFFECTS, { k: bk, side: 0 }, hooks[0] as HookName);
      expect(handlers.length, item.id).toBeGreaterThan(0);
    }
  });

  it('the battle copy carries a held item as exactly one talent', () => {
    const base = fxKindrel(db, SCHOLAR, 30);
    for (const item of itemsOf('held')) {
      const given = value(giveHeldItem(base, item.id, inv(item.id), db, FREE));
      const bk = toBattleKindrel(given.kindrel, db);
      const held = bk.talents.filter((t) => t.id === heldItemTalentId(item.id));
      expect(held, item.id).toHaveLength(1);
      expect(held[0]).toEqual(heldItemBattleTalent(item.id, db.items));
      // Without the item there is no held talent.
      expect(toBattleKindrel(base, db).talents.some((t) => String(t.id).startsWith('held-'))).toBe(false);
    }
  });

  it('swapping returns the old item; holding is refused in battle and under a lock', () => {
    const base = fxKindrel(db, SCHOLAR, 30);
    const a = value(
      giveHeldItem(base, iid('fire-charm'), inv(iid('fire-charm'), iid('sight-lens')), db, FREE),
    );
    const b = value(giveHeldItem(a.kindrel, iid('sight-lens'), a.inventory, db, FREE));
    expect(b.kindrel.heldItem).toBe('sight-lens');
    expect(b.inventory).toEqual({ 'fire-charm': 1 });
    expect(giveHeldItem(base, iid('fire-charm'), inv(iid('fire-charm')), db, BATTLE).ok).toBe(false);
    expect(giveHeldItem(base, iid('fire-charm'), inv(iid('fire-charm')), db, LOCKED).ok).toBe(false);
    expect(giveHeldItem(base, iid('mending-salve'), inv(iid('mending-salve')), db, FREE).ok).toBe(false);
  });

  it('a type charm raises that type’s damage in battle', () => {
    const fire = (charm: boolean) => {
      const attacker = { ...k('a', { moves: ['tap'] }) };
      const talent = heldItemBattleTalent(iid('normal-charm'), CONTENT.items);
      const bk = charm && talent ? { ...attacker, talents: [talent] } : attacker;
      const s = fSetup([bk], [k('wall', { stats: { hp: 100_000 } })], { rules: { turnLimit: 1 } });
      const sim = simulateBattle(
        s,
        [script('a', [{ kind: 'move', slot: 0, moveId: fm('tap') }]), resting('wall')],
        F_DATA,
        {
          createRng: createTestRng,
          features: {},
        },
      );
      return ofKind(sim.events, 'damage').reduce((s2, e) => s2 + (e.amount as number), 0);
    };
    expect(fire(true)).toBeGreaterThan(fire(false));
  });
});

describe('catalysts', () => {
  it('every catalyst opens its evolution and is used up by it', () => {
    for (const c of itemsOf('catalyst')) {
      const k0 = { ...fxKindrel(db, CHANGELING, 20), ep: 60 };
      const edges = catalystEdges(k0, c.id, db);
      expect(edges, c.id).toHaveLength(1);
      expect(catalystUses(c.id, db)).toEqual([{ from: CHANGELING, to: edges[0]?.to }]);
      const r = evolve(
        k0,
        edges[0]?.to as never,
        db,
        { inventory: inv(c.id) },
        { regionId: 'tidewater', gameDay: 2 },
      );
      expect(r.kindrel.formId, c.id).toBe(edges[0]?.to);
      expect(r.inventory[c.id], c.id).toBeUndefined();
      expect(() =>
        evolve(k0, edges[0]?.to as never, db, { inventory: {} }, { regionId: 'tidewater', gameDay: 2 }),
      ).toThrow();
    }
  });
});

describe('manuals', () => {
  it('every manual teaches its move to a compatible Kindrel at the move’s tier level, and is kept', () => {
    for (const m of itemsOf('manual')) {
      const moveId = manualMove(m);
      const move = CONTENT.moves.get(moveId as never);
      if (!move) throw new Error(m.id);
      const level = teachLevel(move);
      const k0 = fxKindrel(db, SCHOLAR, level);
      const bag = inv(m.id);
      const taught = value(teachFromManual(k0, m.id, bag, db, FREE));
      expect(libraryEntry(taught, move.id), m.id).toBeDefined();
      expect(bag[m.id]).toBe(1);
      if (level > 1)
        expect(teachFromManual(fxKindrel(db, SCHOLAR, level - 1), m.id, bag, db, FREE).ok, m.id).toBe(false);
      expect(teachFromManual(fxKindrel(db, DUNCE, 400), m.id, bag, db, FREE).ok, m.id).toBe(false);
      expect(teachFromManual(taught, m.id, bag, db, FREE).ok, m.id).toBe(false);
    }
  });

  it('is refused in battle and without the manual', () => {
    const k0 = fxKindrel(db, SCHOLAR, 100);
    expect(teachFromManual(k0, iid('manual-hold-fast'), inv(iid('manual-hold-fast')), db, BATTLE).ok).toBe(
      false,
    );
    expect(teachFromManual(k0, iid('manual-hold-fast'), {}, db, FREE).ok).toBe(false);
  });
});

describe('fossils', () => {
  const by = {
    uid: 'revived-1' as KindrelUid,
    regionId: 'starwell' as const,
    gameDay: 40,
    realTime: 1_800_000_000_000,
    originalTrainer: trainerId('player'),
    classId: classId('naturalist'),
  };

  it('every fossil revives into a legal level-1 Kindrel with an excavation capture record', () => {
    for (const f of itemsOf('fossil')) {
      const withForm: ItemDef = { ...f, revivesTo: FOSSIL_FORM };
      const fdb = { ...db, items: new Map([...db.items, [f.id, withForm]]) };
      const r = value(reviveFossil(f.id, inv(f.id), fdb, by, FREE));
      const k0 = r.kindrel;
      expect(k0.level).toBe(FOSSIL_REVIVAL_LEVEL);
      expect(k0.formId).toBe(FOSSIL_FORM);
      expect(k0.capture).toMatchObject({
        method: 'excavation',
        regionId: 'starwell',
        level: 1,
        formId: FOSSIL_FORM,
      });
      expect(k0.capture.classId).toBe('naturalist');
      expect(k0.talents).toEqual([]);
      expect(k0.ep).toBe(0);
      expect(k0.hp).toBe(maxHpOf(formOf(fdb, FOSSIL_FORM), 1));
      expect(decodeKindrel(encodeKindrel(k0))).toEqual(k0);
      expect(r.inventory[f.id]).toBeUndefined();
    }
  });

  it('a fossil without a form yet, or outside the lab, is refused', () => {
    const f = itemsOf('fossil')[0] as ItemDef;
    expect(reviveFossil(f.id, inv(f.id), db, by, FREE).ok).toBe(false);
    expect(reviveFossil(f.id, inv(f.id), db, by, BATTLE).ok).toBe(false);
  });
});

describe('world items', () => {
  it('every traversal item grants its capability', () => {
    for (const t of itemsOf('traversal')) {
      const caps = capabilitiesOf(inv(t.id), CONTENT.items);
      expect([...caps], t.id).toEqual([t.capability]);
      expect(travelItemFor(t.capability as never, CONTENT.items)).toBe(t.id);
    }
    expect(capabilitiesOf({}, CONTENT.items).size).toBe(0);
  });

  it('the Hush Charm stops encounters while active', () => {
    expect(encounterItemMul([iid(HUSH_CHARM_ID)], CONTENT.items)).toBe(0);
    expect(encounterItemMul([], CONTENT.items)).toBe(1);
  });

  it('a seeded dig adds an item of the table’s kind to the inventory', () => {
    const rng = createRng(7);
    let bag: Inventory = {};
    const table = REGION_EXCAVATION.tidewater;
    const total = table.reduce((s, e) => s + e.weight, 0);
    for (let i = 0; i < 200; i++) {
      let r = rng.int(0, total - 1);
      let entry = table[0];
      for (const e of table) {
        if (r < e.weight) {
          entry = e;
          break;
        }
        r -= e.weight;
      }
      const itemId = rng.pick(entry?.itemIds ?? []) as ItemId;
      bag = collectDig(bag, { itemId });
    }
    const kinds = new Set(Object.keys(bag).map((id) => CONTENT.items.get(id as ItemId)?.kind));
    expect([...kinds].sort()).toEqual(['catalyst', 'fossil', 'mineral']);
  });

  it('every recipe crafts for the Artificer, and only for it', () => {
    for (const r of CRAFT_RECIPES) {
      let bag: Inventory = {};
      for (const [id, n] of Object.entries(r.inputs)) bag = addItem(bag, id as ItemId, n);
      const out = value(craft(r, bag, [classId(CRAFTING_CLASS)], CRAFTING_CLASS));
      expect(out[r.output.itemId as ItemId], r.id).toBe(r.output.count);
      for (const id of Object.keys(r.inputs)) expect(out[id as ItemId], r.id).toBeUndefined();
      expect(craft(r, bag, [classId('warden')], CRAFTING_CLASS).ok).toBe(false);
      expect(craft(r, {}, [classId(CRAFTING_CLASS)], CRAFTING_CLASS).ok).toBe(false);
    }
    expect(removeItem({ [iid('raw-quartz')]: 2 }, iid('raw-quartz'), 2)).toEqual({});
  });
});
