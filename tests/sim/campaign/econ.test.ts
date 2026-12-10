/**
 * Track ECON in the game: the store's "Sell finds", the mending house coach, and the people
 * and objects the coach needs in every mending house.
 */
import { describe, expect, it } from 'vitest';
import { COACH_SPOT, SERVICE_NPCS } from '../../../content/_lib/services';
import { TOWN_TRAIN_COMMAND } from '../../../content/_lib/townsfolk';
import { FIND_SALES_CAP_BY_K, TRAINING_FEE_BY_RANK } from '../../../content/economy/prices';
import type { ItemId } from '../../../src/contracts/ids';
import { masteryRank } from '../../../src/engine/progression/library';
import {
  findsSold,
  maxBuyable,
  runShop,
  SELL_OPTION,
  SHOP_MAX_QTY,
  type ShopScreenModel,
  sellLines,
  shopLines,
  shopSections,
} from '../../../src/game/campaign/shop';
import { runTraining } from '../../../src/game/campaign/training';
import { allRegionTriggers } from '../../../src/game/campaign/world';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

function newGame(): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11, {
    now: () => 1_700_000_000_000,
  });
  g.flags.set({ ...g.flags.get(), 'hub-chapter-0-done': true, 'shop-marks-explained': true } as never);
  return g;
}

function scripted(picks: number[]) {
  const asked: string[][] = [];
  const said: string[] = [];
  const toasts: string[] = [];
  return {
    asked,
    said,
    toasts,
    ui: {
      say: async (_s: string | undefined, l: readonly string[]) => void said.push(l.join(' ')),
      choose: async (_s: string | undefined, l: readonly string[], options: readonly string[]) => {
        asked.push([l.join(' '), ...options]);
        const p = picks.shift();
        return p === undefined ? options.length - 1 : p;
      },
      toast: (text: string) => void toasts.push(text),
    },
  };
}

describe('the store sells finds', () => {
  it('lists "Sell finds" before "Done", sells at the engine price, and shows the +N marks toast', async () => {
    const g = newGame();
    g.setItems({ ...g.items(), ['raw-quartz' as ItemId]: 7, ['iron-nodule' as ItemId]: 1 });
    const lines = shopLines(g);
    const sell = sellLines(g);
    const quartz = sell.findIndex((l) => l.id === 'raw-quartz');
    expect(sell.map((l) => l.id).sort()).toEqual(['iron-nodule', 'raw-quartz']);
    const marks = g.marks();
    // Sell finds → Raw Quartz → "5" → Sell → Back → Done.
    const s = scripted([lines.length, quartz, 1, 0, sell.length, lines.length + 1]);
    await runShop(g, s.ui);
    expect(s.asked[0]?.slice(-2)).toEqual([SELL_OPTION, 'Done']);
    // Owner decision v0.81: currency renamed from marks to coins.
    expect(s.asked[2]?.slice(1)).toEqual(['1 for 10 coins', '5 for 50 coins', 'All 7 for 70 coins', 'Back']);
    expect(s.asked[3]?.[0]).toBe('Sell 5 Raw Quartz for 50 coins?');
    expect(g.marks()).toBe(marks + 50);
    expect(g.items()['raw-quartz' as ItemId]).toBe(2);
    expect(s.toasts).toEqual(['+50 coins']);
    expect(findsSold(g)).toBe(50);
  });

  it('never lists key items, manuals or shop goods', () => {
    const g = newGame();
    g.setItems({ ['manual-hold-fast' as ItemId]: 1, ['field-orb' as ItemId]: 3 });
    expect(sellLines(g)).toEqual([]);
  });

  it('stops buying at the region’s allowance (no farming)', async () => {
    const g = newGame();
    g.setItems({ ['glow-amber' as ItemId]: 500 });
    const flags = g.flags.get() as Record<string, number | boolean>;
    flags[`econ-finds-sold-k${g.k()}`] = (FIND_SALES_CAP_BY_K[g.k()] ?? 0) - 80;
    const marks = g.marks();
    const lines = shopLines(g);
    // Sell finds → Glow Amber → the most it offers → Sell → (allowance spent) → Done.
    const s = scripted([lines.length, 0, 1, 0, lines.length + 1]);
    await runShop(g, s.ui);
    expect(s.asked[2]?.slice(1)).toEqual(['1 for 40 coins', 'All 2 for 80 coins', 'Back']);
    expect(g.marks()).toBe(marks + 80);
    expect(s.said.some((l) => l.includes('bought all the finds I can use'))).toBe(true);
  });
});

describe('the mending house coach', () => {
  it('stands in every mending house, with a trigger that opens training', () => {
    const coaches = allRegionTriggers().filter((t) => t.target === SERVICE_NPCS.coach);
    const healers = allRegionTriggers().filter(
      (t) => t.target === SERVICE_NPCS.healer && String(t.areaId).endsWith('-mending-house'),
    );
    expect(coaches.length).toBe(healers.length);
    expect(coaches.length).toBeGreaterThan(40);
    // The command may sit in a branch of the coach's choice (one coach also runs the combo workshop).
    for (const t of coaches) expect(JSON.stringify(t.script)).toContain(`"cmd":"${TOWN_TRAIN_COMMAND}"`);
    expect(COACH_SPOT).toEqual({ x: 10, y: 7, facing: 'left' });
  });

  it('trains a move to rank 1 then 2 for the fee, and no further', async () => {
    const g = newGame();
    const k = g.chooseStarter(STARTER_FORMS[0] as never);
    const first = k.library[0];
    expect(first).toBeDefined();
    const marks = g.marks();
    // Kindrel 0 → move 0 (rank 0 → 1), Kindrel 0 → move 0 (rank 1 → 2), Done.
    const s = scripted([0, 0, 0, 0, 1]);
    await runTraining(g, s.ui);
    const after = g.party()[0]?.library.find((e) => e.moveId === first?.moveId);
    expect(masteryRank(after?.masteryPts ?? 0)).toBe(2);
    expect(g.marks()).toBe(marks - (TRAINING_FEE_BY_RANK[1] ?? 0) - (TRAINING_FEE_BY_RANK[2] ?? 0));
    expect(s.toasts).toEqual([`−${TRAINING_FEE_BY_RANK[1]} coins`, `−${TRAINING_FEE_BY_RANK[2]} coins`]);
    expect(s.asked[1]?.[1]).toMatch(/rank 0 → 1 · 100 coins$/);
    expect(s.asked[3]?.[1]).toMatch(/rank 1 → 2 · 250 coins$/);
  });
});

describe('the shop screen (FIX-MENUS)', () => {
  it('buys 1 up to what the player can afford, never more than 99', () => {
    expect(maxBuyable(150, 1000)).toBe(6);
    expect(maxBuyable(150, 149)).toBe(0);
    expect(maxBuyable(1, 1_000_000)).toBe(SHOP_MAX_QTY);
    expect(SHOP_MAX_QTY).toBe(99);
  });

  it('groups the stock into sections by kind, every item once, healing first', () => {
    const g = newGame();
    const lines = shopLines(g);
    const sections = shopSections(g, lines);
    expect(sections[0]?.id).toBe('healing');
    expect(sections.flatMap((s) => s.lines.map((l) => l.id)).sort()).toEqual(lines.map((l) => l.id).sort());
    for (const s of sections) expect(s.lines.length).toBeGreaterThan(0);
    const orbs = sections.find((s) => s.id === 'orbs');
    for (const l of orbs?.lines ?? []) expect(g.db.items.get(l.id)?.kind).toBe('orb');
  });

  it('a screen buys any quantity at once, sells through the dialogue, and Done says goodbye', async () => {
    const g = newGame();
    g.wallet.set({ ...g.wallet.get(), marks: 2000 });
    const orb = shopLines(g).find((l) => l.id === 'field-orb');
    if (!orb) throw new Error('no orb');
    const before = g.items()['field-orb' as ItemId] ?? 0;
    const s = scripted([sellLines(g).length]);
    const visits: string[] = [];
    let seen: ShopScreenModel | null = null;
    await runShop(g, s.ui, async (m) => {
      seen = m;
      visits.push(visits.length === 0 ? 'sell' : 'done');
      if (visits.length === 1) {
        expect(m.buy('field-orb' as ItemId, 13)).toBeNull();
        expect(m.owned('field-orb' as ItemId)).toBe(before + 13);
        expect(m.marks()).toBe(2000 - 13 * orb.price);
        expect(m.buy('field-orb' as ItemId, 99)).toMatch(/enough coins/);
        return 'sell';
      }
      return 'done';
    });
    expect(seen).not.toBeNull();
    expect(visits).toEqual(['sell', 'done']);
    expect(g.items()['field-orb' as ItemId]).toBe(before + 13);
    expect(s.toasts).toEqual(['You bought 13 Field Orbs.']);
    expect(s.said.some((l) => l.includes('no finds to sell'))).toBe(true);
    expect(s.said.at(-1)).toContain('Come back any time');
  });
});
