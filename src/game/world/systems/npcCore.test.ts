/**
 * Track NPC-CORE in the world systems: pickups (visible, counted, hidden, flag-gated) are taken
 * once; a gift NPC gives once; a side quest runs ask → find → return → reward; wandering NPCs
 * stroll deterministically, never stand on or by a warp, and swap places with a player who
 * pushes into them.
 */
import { describe, expect, it } from 'vitest';
import { pickup, pickupTaken } from '../../../../content/_lib/pickups';
import { sideQuest } from '../../../../content/_lib/sideQuest';
import { giftFlag, townsfolkFor } from '../../../../content/_lib/townsfolk';
import type { AreaId, FlagId, ItemId } from '../../../contracts/ids';
import type { FlagState, WorldState } from '../../../contracts/world';
import { createRng } from '../../../engine/rng';
import type { QuestDef, TriggerDef } from '../../../engine/script';
import type { AreaSource, CompiledArea, Direction } from '../../../engine/world/format';
import { initialWorldState, startExpedition } from '../../../engine/world/travel';
import { AreaCache } from '../sim/areaCache';
import { NpcWalks, WANDER_IDLE_MS, wanderForbidden } from '../sim/npcWalk';
import { WorldSim, YIELD_AFTER_MS } from '../sim/worldSim';
import { createFakeLauncher } from './launcher';
import { memoryHandle, memoryInventory } from './memory';
import type { WorldUi } from './ui';
import { WORLD_TEXT, WorldSystems } from './WorldSystems';

const FRAME = 1000 / 60;
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

const T = townsfolkFor('tidewater');
const QUEST = sideQuest('tidewater', {
  id: 'lost-float',
  title: 'The lost float',
  giver: { area: 'nc-town', npc: 'asker', speaker: 'Fisher' },
  ask: [['I lost my float. Could you look for it?']],
  reminder: [['Any sign of my float?']],
  find: { kind: 'item', area: 'nc-town', x: 8, y: 3, item: 'tide-pearl', label: 'Find the float.' },
  returnLabel: 'Take the float back.',
  thanks: [['My float!']],
  reward: { item: 'keen-orb', qty: 2 },
  after: [['The fish bite again.']],
});

/** A walled yard with a door in the south wall, three folk and four pickups. */
const TOWN: AreaSource = {
  id: 'nc-town',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Test yard',
  climate: 'coast',
  legend: {
    '.': { tile: 'grass' },
    T: { tile: 'tree', flags: ['SOLID'] },
    D: { tile: 'door' },
  },
  ground: [
    'TTTTTTTTTTTT',
    'T..........T',
    'T..........T',
    'T..........T',
    'T..........T',
    'T..........T',
    'T..........T',
    'T..........T',
    'TTTTTDTTTTTT',
  ],
  warps: [{ id: 'door', x: 5, y: 8, to: { areaId: 'nc-town', warpId: 'door' }, exit: 'up', oneWay: true }],
  objects: [
    { kind: 'npc', id: 'stroller', x: 5, y: 5, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'giver', x: 1, y: 1, facing: 'down' },
    { kind: 'npc', id: 'asker', x: 10, y: 1, facing: 'down' },
    pickup(2, 4, 'mending-salve', { id: 'salve', qty: 2 }),
    pickup(9, 6, 'field-orb', { id: 'orb', hidden: true }),
    QUEST.pickup as NonNullable<typeof QUEST.pickup>,
  ],
  spawn: { x: 3, y: 3 },
};

const TRIGGERS = [
  T.gift('nc-town', 'giver', 'Giver', {
    before: [['Here, take these.']],
    item: 'mending-salve',
    qty: 3,
    after: [['Use them well.']],
  }),
  ...QUEST.triggers,
] as unknown as TriggerDef[];

function setup(
  start: { x: number; y: number; facing?: Direction },
  o: { seed?: number; still?: boolean } = {},
) {
  const cache = new AreaCache(new Map([[TOWN.id, TOWN]]));
  let systems: WorldSystems | null = null;
  let walks: NpcWalks | null = null;
  const sim: WorldSim = new WorldSim({
    lookup: cache.lookup,
    start: { areaId: TOWN.id as AreaId, ...start },
    yieldTile: (area, x, y, from, ms) => walks?.yieldTo(area.meta.id, x, y, from.x, from.y, ms) ?? false,
    listeners: { stepEnd: (e) => systems?.onStepEnd(e) },
  });
  walks = new NpcWalks({
    lookup: cache.lookup,
    occupied: (area, x, y) => sim.blockedAt(area, x, y) || sim.occupies(area.meta.id, x, y),
    claim: (area, x, y) => sim.claimTile(area, x, y),
    release: (area, x, y) => sim.releaseTile(area, x, y),
    paused: () => o.still === true || systems?.busy() === true,
    seed: o.seed ?? 7,
  });
  walks.wanderIn([TOWN.id as AreaId]);
  const said: string[] = [];
  const ui: WorldUi = {
    say: async (_s, lines) => void said.push(lines.join(' ')),
    choose: async () => 0,
    toast: () => undefined,
  };
  const w = walks;
  const world = memoryHandle<WorldState>(
    startExpedition(initialWorldState({ areaId: TOWN.id as AreaId, x: start.x, y: start.y }), 'tidewater'),
  );
  const flags = memoryHandle<FlagState>({});
  const inventory = memoryInventory([]);
  const hidden: string[] = [];
  systems = new WorldSystems({
    host: {
      lookup: cache.lookup,
      area: () => sim.area,
      player: () => ({ x: sim.x, y: sim.y, facing: sim.facing }),
      place: (a, x, y, f) => sim.place(a, x, y, f),
      fade: async () => undefined,
      wait: async () => undefined,
      hideObject: (areaId, objectId) => void hidden.push(`${areaId}/${objectId}`),
      moveNpc: (id, path) => w.move(sim.area.meta.id, id, path) ?? Promise.resolve(),
      faceNpc: (id, dir) => void w.face(sim.area.meta.id, id, dir),
      npcAt: (x, y) => w.at(sim.area.meta.id, x, y),
      npcPlace: (id) => w.place(sim.area.meta.id, id),
      walkPlayer: (path) => new Promise((resolve) => sim.walkPath(path, resolve)),
      facePlayer: (dir) => sim.turn(dir),
    },
    ui,
    launcher: createFakeLauncher(async () => undefined).start,
    world,
    flags,
    inventory,
    rng: createRng(1),
    seed: 1,
    clock: { minuteOfDay: () => 720, day: () => 1, alwaysDay: () => true },
    habitats: [],
    triggers: TRIGGERS,
    quests: [QUEST.quest] as unknown as QuestDef[],
  });
  const sys = systems;
  const walk = (dir: Direction | null, ms: number) => {
    for (let t = 0; t < ms; t += FRAME) {
      sim.update(FRAME, () => (sys.busy() ? { dir: null, run: false } : { dir, run: false }));
      w.update(FRAME);
    }
  };
  const area = cache.get(TOWN.id) as CompiledArea;
  const count = (id: string) => inventory.count(id as ItemId);
  return { sim, sys, walks: w, walk, said, hidden, world, flags, area, count };
}

describe('pickups (track NPC-CORE)', () => {
  it('a visible item is taken once, with its count, by walking onto it', async () => {
    const t = setup({ x: 2, y: 3, facing: 'down' }, { still: true });
    t.walk('down', 300);
    await settle();
    expect(t.count('mending-salve')).toBe(2);
    expect(t.said).toEqual([WORLD_TEXT.foundMany('mending-salve', 2)]);
    expect(t.flags.get()[pickupTaken('nc-town', 'salve') as FlagId]).toBe(true);
    t.walk('up', 300);
    t.walk('down', 300);
    await settle();
    expect(t.count('mending-salve')).toBe(2);
  });

  it('a hidden item is not picked up by walking over it, only found by inspecting its tile', async () => {
    const t = setup({ x: 9, y: 5, facing: 'down' }, { still: true });
    t.walk('down', 300);
    await settle();
    expect([t.sim.x, t.sim.y]).toEqual([9, 6]);
    expect(t.count('field-orb')).toBe(0);
    t.walk('up', 300);
    t.sim.turn('down');
    t.sys.interact();
    await settle();
    expect(t.count('field-orb')).toBe(1);
    expect(t.said).toEqual([`${WORLD_TEXT.sparkle} ${WORLD_TEXT.found('field-orb')}`]);
    t.sys.interact();
    await settle();
    expect(t.count('field-orb')).toBe(1);
  });

  it('a flag-gated item is not there until its flag holds', async () => {
    const t = setup({ x: 8, y: 2, facing: 'down' }, { still: true });
    t.sys.interact();
    t.walk('down', 300);
    await settle();
    expect(t.count('tide-pearl')).toBe(0);
    t.flags.get()[QUEST.flags.started as FlagId] = true;
    t.walk('up', 300);
    t.walk('down', 300);
    await settle();
    expect(t.count('tide-pearl')).toBe(1);
  });
});

describe('gift NPCs (track NPC-CORE)', () => {
  it('give once, then only say the after line', async () => {
    const t = setup({ x: 1, y: 2, facing: 'up' }, { still: true });
    t.sys.interact();
    await settle();
    expect(t.count('mending-salve')).toBe(3);
    expect(t.said).toEqual(['Here, take these.', WORLD_TEXT.received('mending-salve', 3), 'Use them well.']);
    expect(t.flags.get()[giftFlag('tidewater', 'nc-town', 'giver') as FlagId]).toBe(true);
    t.said.length = 0;
    t.sys.interact();
    await settle();
    expect(t.count('mending-salve')).toBe(3);
    expect(t.said).toEqual(['Use them well.']);
  });
});

describe('side quests (track NPC-CORE)', () => {
  it('ask, find on the map, return for the reward; each step moves the quest stage', async () => {
    const t = setup({ x: 10, y: 2, facing: 'up' }, { still: true });
    const stage = () => t.world.get().quests[QUEST.quest.id as never];
    expect(stage()).toBeUndefined();
    t.sys.interact();
    await settle();
    expect(t.said).toEqual(['I lost my float. Could you look for it?']);
    expect(stage()).toBe(0);
    t.said.length = 0;
    t.sys.interact();
    await settle();
    expect(t.said).toEqual(['Any sign of my float?']);
    // The float lies at (8, 3): walk there and back.
    t.sim.place('nc-town' as AreaId, 8, 2, 'down');
    t.walk('down', 300);
    await settle();
    expect(t.count('tide-pearl')).toBe(1);
    expect(stage()).toBe(1);
    t.sim.place('nc-town' as AreaId, 10, 2, 'up');
    t.said.length = 0;
    t.sys.interact();
    await settle();
    expect(t.said).toEqual(['My float!', WORLD_TEXT.received('keen-orb', 2), 'The fish bite again.']);
    expect(t.count('tide-pearl')).toBe(0);
    expect(t.count('keen-orb')).toBe(2);
    expect(stage()).toBe(2);
    t.said.length = 0;
    t.sys.interact();
    await settle();
    expect(t.said).toEqual(['The fish bite again.']);
    expect(t.count('keen-orb')).toBe(2);
  });
});

describe('wandering NPCs (track NPC-CORE)', () => {
  const trace = (seed: number, ms: number) => {
    const t = setup({ x: 1, y: 7 }, { seed });
    const out: string[] = [];
    const forbidden = wanderForbidden(t.area);
    for (let i = 0; i < ms / FRAME; i++) {
      t.walk(null, FRAME);
      const p = t.walks.place('nc-town' as AreaId, 'stroller');
      if (!p) throw new Error('no stroller');
      expect(forbidden.has(p.y * t.area.width + p.x), `on (${p.x}, ${p.y})`).toBe(false);
      expect(Math.abs(p.x - 5) <= 2 && Math.abs(p.y - 5) <= 2, `(${p.x}, ${p.y}) out of range`).toBe(true);
      if (i % 30 === 0) out.push(`${p.x},${p.y},${p.facing}`);
    }
    return out;
  };

  it('strolls the same way for the same seed, and never onto or beside the door', () => {
    const a = trace(7, 60_000);
    expect(trace(7, 60_000)).toEqual(a);
    expect(new Set(a.map((s) => s.split(',').slice(0, 2).join(','))).size).toBeGreaterThan(2);
    expect(trace(8, 60_000)).not.toEqual(a);
  });

  it('waits between strolls', () => {
    const t = setup({ x: 1, y: 7 }, { seed: 7 });
    t.walk(null, WANDER_IDLE_MS[0] - 2 * FRAME);
    expect(t.walks.place('nc-town' as AreaId, 'stroller')).toMatchObject({ x: 5, y: 5 });
  });

  it('holds still while the systems are busy', async () => {
    const t = setup({ x: 1, y: 2, facing: 'up' }, { seed: 7 });
    let release: () => void = () => undefined;
    const busy = t.sys.scripts.run([{ cmd: 'nc.hold' }], { region: 'tidewater' });
    t.sys.scripts.registerCommand('nc.hold', () => new Promise<void>((r) => (release = r)));
    await settle();
    t.walk(null, 20_000);
    expect(t.walks.place('nc-town' as AreaId, 'stroller')).toMatchObject({ x: 5, y: 5 });
    release();
    await busy;
  });

  it('a tap faces it; pushing on swaps places with the player', () => {
    const t = setup({ x: 5, y: 6, facing: 'down' }, { still: true });
    t.walk('up', 100);
    t.walk(null, 100);
    expect([t.sim.x, t.sim.y, t.sim.facing]).toEqual([5, 6, 'up']);
    t.walk('up', YIELD_AFTER_MS + 50);
    t.walk(null, 400);
    expect([t.sim.x, t.sim.y]).toEqual([5, 5]);
    expect(t.walks.place('nc-town' as AreaId, 'stroller')).toMatchObject({ x: 5, y: 6, facing: 'down' });
    // And back again: the player may push past it the other way.
    t.walk('down', YIELD_AFTER_MS + 50);
    t.walk(null, 400);
    expect([t.sim.x, t.sim.y]).toEqual([5, 6]);
  });

  it('a standing NPC never swaps', () => {
    const t = setup({ x: 1, y: 2 }, { still: true });
    t.walk('up', 2000);
    expect([t.sim.x, t.sim.y]).toEqual([1, 2]);
    expect(t.walks.place('nc-town' as AreaId, 'giver')).toMatchObject({ x: 1, y: 1 });
  });
});
