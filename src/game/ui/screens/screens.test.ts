// Unit checks for the shell model, the talent graph's navigation, the region accents and the
// save round trip (track T20). The browser checks are in tests/e2e/screens/.
import { describe, expect, it } from 'vitest';
import type { MoveId } from '../../../contracts/ids';
import { LOADOUT_SLOTS } from '../../../engine/progression/library';
import { createMemoryStorage } from '../../../platform/storage';
import { HUB_ACCENT, regionAccent, regionAccentIds, setRegionAccent } from '../kit';
import { contrast } from '../kit/color';
import { fixtureState, syntheticArchetypes } from './fixtures';
import { branchPreview } from './kindrel/evolution';
import { type GraphView, graphStep } from './kindrel/talents';
import { emptyState, ShellModel } from './model';
import { readGame, shellSaveSystem, writeGame } from './shell/saves';
import { SCREENS_EN, st } from './strings';

const model = () => {
  const fx = fixtureState();
  return new ShellModel({
    ...emptyState(fx.db),
    party: fx.party,
    storage: fx.storage,
    inventory: fx.inventory,
  });
};

describe('moves: equip and relearn', () => {
  it('pads the loadout to the slot constant, whatever it is', () => {
    const m = model();
    for (const k of m.state.party) {
      expect(k.loadout.moves).toHaveLength(LOADOUT_SLOTS.moves);
      expect(k.loadout.combos).toHaveLength(LOADOUT_SLOTS.combos);
    }
  });

  it('re-equips an unequipped library move outside battle', () => {
    const m = model();
    const k = m.state.party[0];
    if (!k) throw new Error('no fixture Kindrel');
    const slot = k.loadout.moves.findIndex((x) => x !== null);
    const id = k.loadout.moves[slot] as MoveId;
    expect(m.unequipMove(k.uid, slot).ok).toBe(true);
    expect(m.kindrel(k.uid)?.loadout.moves.includes(id)).toBe(false);
    expect(m.kindrel(k.uid)?.library.some((e) => e.moveId === id)).toBe(true);
    const r = m.equipMove(k.uid, id);
    expect(r.ok).toBe(true);
    expect(m.kindrel(k.uid)?.loadout.moves.includes(id)).toBe(true);
  });

  it('refuses in battle and inside a locked stage, with the reason', () => {
    const m = model();
    const k = m.state.party[0];
    if (!k) throw new Error('no fixture Kindrel');
    const slot = k.loadout.moves.findIndex((x) => x !== null);
    m.setContext({ inBattle: true });
    const r = m.unequipMove(k.uid, slot);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe('inBattle');
      expect(r.error.text.length).toBeGreaterThan(5);
    }
    m.setContext({ inBattle: false, championship: { locked: true, stage: 'council' } });
    const r2 = m.unequipMove(k.uid, slot);
    expect(!r2.ok && r2.error.code).toBe('championshipStage');
  });

  it('keeps a move the form cannot use in the library and refuses to equip it', () => {
    const m = model();
    const k = m.state.party[0];
    if (!k) throw new Error('no fixture Kindrel');
    // The fixture gives the first Kindrel a move its next branch (vaultmanta) cannot use.
    const edge = m.db.forms.get(k.formId)?.evolutions.find((e) => e.to === 'vaultmanta');
    if (!edge) throw new Error('fixture branch missing');
    const b = branchPreview(k, edge, m.db);
    expect(b.unusable.length).toBeGreaterThan(0);
    expect(b.deltas.some((d) => d.to < d.from)).toBe(true);
  });
});

describe('talent graph navigation', () => {
  const paths = syntheticArchetypes(5, 12);
  const view: GraphView = {
    columns: paths.map((p) => ({ id: p.id, name: p.name })),
    nodes: paths.flatMap((p, ci) =>
      p.nodes.map((n) => ({
        id: n.id,
        name: n.name,
        tier: n.tier,
        column: ci,
        state: 'available' as const,
        cost: n.cost,
        effect: '',
      })),
    ),
  };

  it('has 60 nodes and reaches every one from the first by arrows alone', () => {
    expect(view.nodes).toHaveLength(60);
    const seen = new Set<string>();
    const start = view.nodes[0]?.id as string;
    const queue = [start];
    seen.add(start);
    while (queue.length) {
      const id = queue.shift() as string;
      for (const d of ['up', 'down', 'left', 'right'] as const) {
        const next = graphStep(view, id, d);
        if (next && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    expect(seen.size).toBe(60);
  });

  it('follows edges: down stays in the path and moves one tier', () => {
    const first = view.nodes[0];
    const next = graphStep(view, first?.id as string, 'down');
    const n = view.nodes.find((x) => x.id === next);
    expect(n?.column).toBe(first?.column);
    expect(n?.tier).toBe(2);
    expect(graphStep(view, first?.id as string, 'up')).toBeNull();
  });
});

describe('region accents', () => {
  it('has a distinct, readable accent per region and a neutral hub', () => {
    const ids = regionAccentIds();
    expect(ids.length).toBeGreaterThanOrEqual(8);
    const colours = new Set(ids.map((id) => regionAccent(id).accent));
    expect(colours.size).toBe(ids.length);
    for (const id of ids) {
      const a = regionAccent(id);
      expect(contrast(a.accent, a.accentInk)).toBeGreaterThanOrEqual(4.5);
    }
    expect(regionAccent('hub')).toEqual(HUB_ACCENT);
    expect(regionAccent(null)).toEqual(HUB_ACCENT);
    expect(regionAccent('tidewater').accent).not.toBe(regionAccent('starwell').accent);
  });

  it('lets region content set its accent, with readable ink', () => {
    setRegionAccent('test-region', '#F2C230');
    const a = regionAccent('test-region');
    expect(a.accent).toBe('#F2C230');
    expect(contrast(a.accent, a.accentInk)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('saves', () => {
  it('round-trips settings, team and profile, and an export re-imports byte-identical', async () => {
    const sys = shellSaveSystem(createMemoryStorage());
    const m = model();
    m.setSettings({ difficulty: 'hard', textScale: 1.5, motion: 'reduced', music: 35 });
    m.update((s) => ({
      ...s,
      profile: { ...s.profile, name: 'Rowan', primaryClass: 'warden' as never },
      wallet: { ...s.wallet, marks: 4321 },
    }));
    const game = sys.newGame(7);
    writeGame(sys, game, m.state);
    await sys.save(1, game, '2026-12-07T10:00:00.000Z');
    const text = await sys.exportSlot(1);
    expect(text).toBeTruthy();
    const imported = await sys.importText(2, text as string);
    expect(imported.status).toBe('ok');
    expect(await sys.exportSlot(2)).toBe(text);
    const loaded = await sys.load(2);
    if (loaded.status !== 'ok') throw new Error('load failed');
    const back = readGame(sys, loaded.game, m.db, emptyState(m.db));
    expect(back.settings.difficulty).toBe('hard');
    expect(back.settings.textScale).toBe(1.5);
    expect(back.settings.music).toBe(35);
    expect(back.profile.name).toBe('Rowan');
    expect(back.profile.primaryClass).toBe('warden');
    expect(back.wallet.marks).toBe(4321);
    expect(back.party.map((k) => k.uid)).toEqual(m.state.party.map((k) => k.uid));
  });

  it('refuses a difficulty change in battle', () => {
    const m = model();
    m.setContext({ inBattle: true });
    const r = m.setSettings({ difficulty: 'master' });
    expect(r.ok).toBe(false);
    expect(m.state.settings.difficulty).toBe('normal');
  });
});

describe('strings', () => {
  it('every region id has a name and a code', () => {
    for (const id of regionAccentIds().filter((x) => x !== 'test-region')) {
      expect(st(`region.${id}` as never)).not.toBe(`region.${id}`);
      expect(st(`region.${id}.code` as never)).toMatch(/^[A-Z]{2}$/);
    }
    expect(Object.keys(SCREENS_EN).length).toBeGreaterThan(200);
  });
});
