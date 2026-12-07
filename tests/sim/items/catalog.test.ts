/** The item catalog (REVIEW.md P4, P12): every item validates and no effect kind is unknown. */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import {
  ADVANCED_EXCAVATION,
  REGION_EXCAVATION,
  STANDARD_EXCAVATION,
} from '../../../content/items/excavation';
import { CRAFT_RECIPES, CRAFTING_CLASS } from '../../../content/items/recipes';
import { HUSH_CHARM_ID } from '../../../content/items/traversal';
import { classId, type ItemId, REGION_IDS } from '../../../src/contracts/ids';
import { ITEM_KINDS } from '../../../src/contracts/item';
import { CAPABILITIES } from '../../../src/contracts/world';
import { DEFAULT_EFFECTS, type EffectSource } from '../../../src/engine/battle/effects';
import {
  excavationTableProblems,
  expectedFinds,
  itemCatalogProblems,
  manualMove,
  validateItem,
} from '../../../src/engine/progression/items';
import { CLASS_PASSIVE_SOURCE } from '../../../src/engine/trainers';
import { itemsOf } from './fixture';

const items = [...CONTENT.items.values()];

describe('item catalog', () => {
  it('every item validates', () => {
    expect(items.length).toBeGreaterThan(60);
    for (const i of items) expect(validateItem(i, DEFAULT_EFFECTS), i.id).toEqual([]);
    expect(itemCatalogProblems(items)).toEqual([]);
  });

  it('has items of every kind', () => {
    for (const kind of ITEM_KINDS) expect(itemsOf(kind).length, kind).toBeGreaterThan(0);
  });

  it('has no prices, costs or shop data (owner question M6)', () => {
    for (const i of items)
      for (const key of Object.keys(i))
        expect(/price|cost|shop|value|money/i.test(key), `${i.id}.${key}`).toBe(false);
  });

  it('has one traversal item per capability, with the world track’s working ids, and the Hush Charm', () => {
    const working: Record<string, string> = {
      water: 'reed-skiff',
      climb: 'grapple-line',
      light: 'glow-lantern',
      sand: 'dune-treads',
      dive: 'tide-lung',
      dig: 'survey-pick',
      skate: 'trail-skates',
    };
    for (const cap of CAPABILITIES) {
      const t = itemsOf('traversal').filter((i) => i.capability === cap);
      expect(
        t.map((i) => i.id),
        cap,
      ).toEqual([working[cap]]);
      expect(t[0]?.consumable).toBe(false);
    }
    expect(CONTENT.items.get(HUSH_CHARM_ID as ItemId)?.effects).toEqual([
      { kind: 'encounterRateMul', mul: 0 },
    ]);
  });

  it('manuals teach existing moves that have a teaching tag, and are never used up', () => {
    for (const m of itemsOf('manual')) {
      const id = manualMove(m);
      const move = id === null ? undefined : CONTENT.moves.get(id);
      expect(move, m.id).toBeDefined();
      expect(move?.tags.length, m.id).toBeGreaterThan(0);
      expect(m.consumable).toBe(false);
    }
  });
});

describe('no unknown effect kind anywhere', () => {
  it('items, trees, classes and Calls use registered kinds from their source', () => {
    const check = (effects: readonly { kind: string }[], src: EffectSource, at: string) =>
      expect(DEFAULT_EFFECTS.validateAll(effects as never, src, at), at).toEqual([]);
    for (const i of items) check(i.effects, 'item', i.id);
    for (const a of CONTENT.archetypes.values()) for (const n of a.nodes) check(n.effects, 'talent', n.id);
    for (const c of CONTENT.calls.values()) check(c.effects, 'call', c.id);
    for (const c of CONTENT.classes.values()) {
      for (const p of c.passive)
        if (p.kind === 'effect') check(p.effects, CLASS_PASSIVE_SOURCE as never, c.id);
      for (const [call, mods] of Object.entries(c.callMods)) check(mods ?? [], 'call', `${c.id}.${call}`);
    }
  });
});

describe('excavation tables', () => {
  it('name existing items of the right kind, for every region', () => {
    for (const r of REGION_IDS)
      expect(excavationTableProblems(REGION_EXCAVATION[r], CONTENT.items), r).toEqual([]);
  });

  it('use the draft’s weights (fossils about 0.48 per six-spot cycle)', () => {
    expect(STANDARD_EXCAVATION.map((e) => [e.kind, e.weight])).toEqual([
      ['mineral', 70],
      ['catalyst', 18],
      ['fossil', 8],
      ['astra', 4],
    ]);
    expect(expectedFinds(STANDARD_EXCAVATION, 6).fossil).toBeCloseTo(0.48, 5);
    expect(expectedFinds(ADVANCED_EXCAVATION, 6).fossil).toBeGreaterThan(0.48);
  });

  it('reject a wrong item kind or an unknown item', () => {
    expect(
      excavationTableProblems([{ kind: 'fossil', weight: 1, itemIds: ['raw-quartz'] }], CONTENT.items),
    ).not.toEqual([]);
    expect(
      excavationTableProblems([{ kind: 'mineral', weight: 1, itemIds: ['nope'] }], CONTENT.items),
    ).not.toEqual([]);
  });
});

describe('crafting recipes', () => {
  it('turn minerals into existing orbs or catalysts, for the Artificer', () => {
    expect(CONTENT.classes.has(classId(CRAFTING_CLASS))).toBe(true);
    for (const r of CRAFT_RECIPES) {
      for (const id of Object.keys(r.inputs))
        expect(CONTENT.items.get(id as ItemId)?.kind, r.id).toBe('mineral');
      expect(['orb', 'catalyst']).toContain(CONTENT.items.get(r.output.itemId as ItemId)?.kind);
    }
  });
});
