import { beforeAll, describe, expect, it } from 'vitest';
import { bandFor } from '../../../contracts/bands';
import type { AreaId, FlagId, ItemId } from '../../../contracts/ids';
import type { FlagState, WorldEvents, WorldState } from '../../../contracts/world';
import { createRng } from '../../../engine/rng';
import type { AreaSource, CompiledArea } from '../../../engine/world/format';
import { championshipFlag, initialWorldState, startExpedition } from '../../../engine/world/travel';
import { DIG_REFILL_STEPS } from '../../../engine/world/traversal';
import { setBurstClock, TALK_REOPEN_GAP_MS } from '../../ui/kit/burst';
import { fixtureAreaSources } from '../areas';
import { AreaCache } from '../sim/areaCache';
import { NpcWalks } from '../sim/npcWalk';
import { type Intent, WorldSim } from '../sim/worldSim';
import {
  FIXTURE_ENCOUNTER_SEED,
  FIXTURE_HABITATS,
  FIXTURE_QUESTS,
  FIXTURE_TRANSPORT,
  FIXTURE_TRIGGERS,
  firstEncounterAlong,
} from './fixtureData';
import { createFakeLauncher } from './launcher';
import { memoryHandle, memoryInventory } from './memory';
import type { WorldUi } from './ui';
import { STEPS_WALKED_FLAG, WORLD_TEXT, WorldSystems, type WorldSystemsOptions } from './WorldSystems';

let sources: Map<string, AreaSource>;
beforeAll(async () => {
  sources = await fixtureAreaSources();
});

const FRAME = 1000 / 60;
const CLOCK = { hour: 12, day: 3 };

const settle = () => new Promise((r) => setTimeout(r, 0));

function recorderUi() {
  const said: string[] = [];
  const answers: number[] = [];
  const ui: WorldUi = {
    say: async (_s, lines) => void said.push(lines.join(' ')),
    choose: async (_s, lines, _o) => {
      said.push(lines.join(' '));
      return answers.shift() ?? 0;
    },
    toast: (t) => void said.push(`toast:${t}`),
  };
  return { ui, said, answers };
}

function setup(
  start: { areaId: string; x: number; y: number; facing?: 'up' | 'down' | 'left' | 'right' },
  extra: Partial<WorldSystemsOptions> = {},
  opts: {
    items?: string[];
    world?: (w: WorldState) => WorldState;
    extraSources?: AreaSource[];
    flags?: FlagState;
  } = {},
) {
  const all = new Map(sources);
  for (const s of opts.extraSources ?? []) all.set(s.id, s);
  const cache = new AreaCache(all);
  let systems: WorldSystems | null = null;
  const sim: WorldSim = new WorldSim({
    lookup: cache.lookup,
    start: { ...start, areaId: start.areaId as AreaId },
    caps: () => systems?.caps() ?? new Set(),
    gateOpen: (g) => systems?.gateOpen(g, sim.area) ?? true,
    listeners: {
      stepEnd: (e) => systems?.onStepEnd(e),
      areaChange: (e) => systems?.onAreaChange(e),
      blocked: (e) => systems?.onBlocked(e),
    },
  });
  const r = recorderUi();
  const launcher = createFakeLauncher(async () => undefined);
  const world0 = startExpedition(
    initialWorldState({ areaId: start.areaId as AreaId, x: start.x, y: start.y }),
    'tidewater',
  );
  const world = memoryHandle<WorldState>(opts.world ? opts.world(world0) : world0);
  const flags = memoryHandle<FlagState>({ ...opts.flags });
  const inventory = memoryInventory(opts.items ?? []);
  const events: { kind: keyof WorldEvents; e: unknown }[] = [];
  const saves: number[] = [];
  const hidden: string[] = [];
  const walks = new NpcWalks({
    lookup: cache.lookup,
    occupied: (area, x, y) => sim.blockedAt(area, x, y) || sim.occupies(area.meta.id, x, y),
    claim: (area, x, y) => sim.claimTile(area, x, y),
    release: (area, x, y) => sim.releaseTile(area, x, y),
  });
  systems = new WorldSystems({
    host: {
      lookup: cache.lookup,
      area: () => sim.area,
      player: () => ({ x: sim.x, y: sim.y, facing: sim.facing }),
      place: (a, x, y, f) => sim.place(a, x, y, f),
      fade: async () => undefined,
      wait: async () => undefined,
      hideObject: (areaId, objectId) => void hidden.push(`${areaId}/${objectId}`),
      moveNpc: (id, path) => walks.move(sim.area.meta.id, id, path) ?? Promise.resolve(),
      faceNpc: (id, dir) => void walks.face(sim.area.meta.id, id, dir),
      npcAt: (x, y) => walks.at(sim.area.meta.id, x, y),
      npcPlace: (id) => walks.place(sim.area.meta.id, id),
      walkPlayer: (path) => new Promise((resolve) => sim.walkPath(path, resolve)),
      facePlayer: (dir) => sim.turn(dir),
    },
    ui: r.ui,
    launcher: launcher.start,
    world,
    flags,
    inventory,
    rng: createRng(FIXTURE_ENCOUNTER_SEED),
    seed: FIXTURE_ENCOUNTER_SEED,
    clock: { minuteOfDay: () => CLOCK.hour * 60, day: () => CLOCK.day, alwaysDay: () => false },
    habitats: FIXTURE_HABITATS,
    triggers: FIXTURE_TRIGGERS,
    quests: FIXTURE_QUESTS,
    transport: FIXTURE_TRANSPORT,
    save: () => void saves.push(1),
    events: {
      step: (e) => events.push({ kind: 'step', e }),
      discover: (e) => events.push({ kind: 'discover', e }),
      enterRegion: (e) => events.push({ kind: 'enterRegion', e }),
      questStage: (e) => events.push({ kind: 'questStage', e }),
    },
    ...extra,
  });
  const sys = systems;
  /** Holds a direction (the scene gives no movement while the systems are busy). */
  const walk = (dir: Intent['dir'], ms: number) => {
    for (let t = 0; t < ms; t += FRAME) {
      sim.update(FRAME, () => (sys.busy() ? { dir: null, run: false } : { dir, run: false }));
      walks.update(FRAME);
    }
  };
  return { sim, sys, walk, walks, launcher, world, flags, inventory, events, saves, cache, hidden, ...r };
}

describe('wild encounters in the scene', () => {
  it('the browser spec seed meets an encounter within four grass steps', () => {
    const area = new AreaCache(sources).get('fx-meadow') as CompiledArea;
    const path = [5, 6, 7, 8].map((x) => ({ x, y: 6 }));
    const first = firstEncounterAlong(area, path, FIXTURE_ENCOUNTER_SEED, CLOCK);
    expect(first).not.toBeNull();
  });

  it('a step on grass starts the expected wild battle request and stops the player', async () => {
    const t = setup({ areaId: 'fx-meadow', x: 4, y: 6, facing: 'right' });
    const area = t.cache.get('fx-meadow') as CompiledArea;
    const path = [5, 6, 7, 8, 9, 10].map((x) => ({ x, y: 6 }));
    const first = firstEncounterAlong(area, path, FIXTURE_ENCOUNTER_SEED, CLOCK);
    t.walk('right', 1500);
    // Walking stops on the encounter tile: no movement while the battle runs.
    expect(t.launcher.requests).toHaveLength(1);
    const req = t.launcher.requests[0];
    expect(req).toMatchObject({ kind: 'wild', format: 'singles', rulesPreset: 'wild' });
    expect(req?.wild).toEqual(first?.encounter);
    expect(req?.environment.weather).toBe(req?.wild?.weather);
    expect(t.sim.x).toBe(5 + (first?.index ?? 0));
    expect(req?.wild).toMatchObject({
      regionId: 'tidewater',
      areaId: 'fx-meadow',
      climate: 'plains',
      period: 'day',
    });
    const band = bandFor(0);
    expect(req?.wild?.level).toBeGreaterThanOrEqual(band.lo);
  });

  it('gives grace steps after the battle', async () => {
    const t = setup({ areaId: 'fx-meadow', x: 4, y: 6, facing: 'right' });
    t.walk('right', 2000);
    await settle();
    expect(t.sys.busy()).toBe(false);
    // Back and forth over the grass: never two encounters within three steps.
    for (let i = 0; i < 30; i++) {
      t.walk(i % 2 ? 'left' : 'right', 300);
      await settle();
    }
    expect(t.launcher.requests.length).toBeGreaterThan(1);
    expect(t.sys.stepsWalked()).toBeGreaterThan(10);
  });

  it('rolls nothing with the Hush Charm active', async () => {
    const t = setup(
      { areaId: 'fx-meadow', x: 4, y: 6, facing: 'right' },
      { hushCharmId: 'quiet-bell' as ItemId },
    );
    const active = t.inventory.active() as Set<ItemId>;
    active.add('quiet-bell' as ItemId);
    for (let i = 0; i < 40; i++) t.walk(i % 2 ? 'left' : 'right', 1000);
    expect(t.launcher.requests).toHaveLength(0);
  });
});

describe('interaction', () => {
  it('a sign shows its text', async () => {
    const t = setup({ areaId: 'fx-meadow', x: 12, y: 7, facing: 'up' });
    t.sys.interact();
    await settle();
    expect(t.said).toEqual(['Stream crossing']);
  });

  it('walking onto an item picks it up once and grants its capability', async () => {
    const t = setup({ areaId: 'fx-meadow', x: 9, y: 4, facing: 'up' });
    expect(t.sys.caps().has('water')).toBe(false);
    t.walk('up', 300);
    await settle();
    expect(t.inventory.count('reed-skiff' as ItemId)).toBe(1);
    expect(t.sys.caps().has('water')).toBe(true);
    expect(t.hidden).toHaveLength(1);
    t.walk('down', 300);
    t.walk('up', 300);
    await settle();
    expect(t.inventory.count('reed-skiff' as ItemId)).toBe(1);
  });

  it('the found line shows the item name when the game supplies one, the id otherwise', async () => {
    const named = setup(
      { areaId: 'fx-meadow', x: 9, y: 4, facing: 'up' },
      { itemName: (id) => (id === ('reed-skiff' as ItemId) ? 'Reed Skiff' : id) },
    );
    named.walk('up', 300);
    await settle();
    expect(named.said).toEqual([WORLD_TEXT.found('Reed Skiff')]);
    const bare = setup({ areaId: 'fx-meadow', x: 9, y: 4, facing: 'up' });
    bare.walk('up', 300);
    await settle();
    expect(bare.said).toEqual([WORLD_TEXT.found('reed-skiff')]);
  });

  it('rides the gondola between its stops', async () => {
    const t = setup({ areaId: 'fx-meadow', x: 3, y: 4, facing: 'up' });
    t.sys.interact();
    await settle();
    expect([t.sim.area.meta.id, t.sim.x, t.sim.y, t.sim.facing]).toEqual(['fx-lane', 6, 4, 'down']);
    expect(t.said).toEqual([`toast:${WORLD_TEXT.riding('meadow gondola')}`]);
    t.sim.place('fx-lane' as AreaId, 6, 4, 'up');
    t.sys.interact();
    await settle();
    expect([t.sim.area.meta.id, t.sim.x, t.sim.y]).toEqual(['fx-meadow', 3, 4]);
  });
});

const DIG_AREA: AreaSource = {
  id: 'fx-dig-pit',
  regionId: 'tidewater',
  kind: 'underground',
  name: 'Dig pit',
  climate: 'cold',
  legend: { '.': { tile: 'floor' }, x: { tile: 'soft', flags: ['DIG'] } },
  ground: ['....', '.x..', '....'],
  objects: [{ kind: 'dig', id: 'spot', x: 1, y: 1 }],
};

describe('digging', () => {
  it('needs the Survey Pick and refills by steps walked', async () => {
    const t = setup({ areaId: 'fx-dig-pit', x: 1, y: 1 }, {}, { extraSources: [DIG_AREA] });
    t.sys.interact();
    await settle();
    expect(t.said).toEqual([WORLD_TEXT.digNeedsPick]);
    t.inventory.add('survey-pick' as ItemId, 1);
    t.sys.interact();
    await settle();
    expect(t.said[1]).toMatch(/^Dug up /);
    expect(t.events.filter((e) => e.kind === 'discover')).toEqual([
      { kind: 'discover', e: { kind: 'dig', id: 'dig-fx-dig-pit-spot' } },
    ]);
    t.sys.interact();
    await settle();
    expect(t.said[2]).toBe(WORLD_TEXT.digNotReady);
    t.world.set({ ...t.world.get(), stepsWalked: DIG_REFILL_STEPS });
    t.sys.interact();
    await settle();
    expect(t.said[3]).toMatch(/^Dug up /);
    expect(t.events.filter((e) => e.kind === 'discover')).toHaveLength(1);
    // The ledger and the discovery live in the world slice now, not in flags.
    expect(t.world.get().digLedger).toEqual({ 'dig-fx-dig-pit-spot': DIG_REFILL_STEPS });
    expect(t.world.get().discoveries?.dig).toEqual(['dig-fx-dig-pit-spot']);
    expect(Object.keys(t.flags.get()).filter((k) => k.startsWith('dig-'))).toEqual([]);
  });

  it('adopts the step count and dig ledger an older save kept in flags', async () => {
    const t = setup(
      { areaId: 'fx-dig-pit', x: 1, y: 1 },
      {},
      {
        extraSources: [DIG_AREA],
        flags: { [STEPS_WALKED_FLAG]: 50, 'dig-fx-dig-pit-spot': 40, 'fx-other': true } as FlagState,
      },
    );
    expect(t.sys.stepsWalked()).toBe(50);
    expect(t.world.get().digLedger).toEqual({ 'dig-fx-dig-pit-spot': 40 });
    expect(t.flags.get()).toEqual({ 'fx-other': true });
    t.inventory.add('survey-pick' as ItemId, 1);
    t.sys.interact();
    await settle();
    expect(t.said[0]).toBe(WORLD_TEXT.digNotReady);
  });
});

describe('travel', () => {
  it('keeps the gate out of the active region shut, with its line', async () => {
    const t = setup({ areaId: 'fx-gatehouse', x: 13, y: 4, facing: 'right' });
    t.walk('right', 1500);
    await settle();
    expect(t.sim.area.meta.id).toBe('fx-gatehouse');
    expect(t.said).toEqual(['The gate is closed while an expedition is under way.']);
  });

  it('opens it once the region is complete', async () => {
    const t = setup(
      { areaId: 'fx-gatehouse', x: 13, y: 4, facing: 'right' },
      { coreFlags: { tidewater: [] } },
    );
    t.sys.onChampionshipComplete('tidewater');
    expect(t.flags.get()[championshipFlag('tidewater')]).toBe(true);
    expect(t.world.value.regions.tidewater?.status).toBe('complete');
    t.walk('right', 1500);
    expect(t.sim.area.meta.id).toBe('fx-hub-yard');
  });

  it('records area visits and the region entry', () => {
    const t = setup({ areaId: 'fx-meadow', x: 28, y: 7, facing: 'right' });
    t.walk('right', 1000);
    expect(t.sim.area.meta.id).toBe('fx-lane');
    expect(t.world.value.regions.tidewater?.visitedAreas).toEqual(['fx-lane']);
    expect(t.events.filter((e) => e.kind === 'discover')).toEqual([
      { kind: 'discover', e: { kind: 'area', id: 'fx-lane' } },
    ]);
  });

  it('uses the band stored at entry for revisits', async () => {
    const t = setup(
      { areaId: 'fx-meadow', x: 4, y: 6, facing: 'right' },
      {},
      {
        world: (w) => ({
          ...w,
          activeRegion: null,
          regions: {
            tidewater: { status: 'complete', completedAtEntry: 3, band: bandFor(3), visitedAreas: [] },
          },
        }),
      },
    );
    for (let i = 0; i < 20 && t.launcher.requests.length === 0; i++) t.walk(i % 2 ? 'left' : 'right', 1000);
    const level = t.launcher.requests[0]?.wild?.level ?? 0;
    expect(level).toBeGreaterThanOrEqual(100);
    expect(level).toBeLessThanOrEqual(110);
  });
});

describe('scripts in the scene', () => {
  it('a sight trigger runs once, starts the quest, and talking advances it', async () => {
    const t = setup({ areaId: 'fx-lane', x: 12, y: 7, facing: 'left' });
    // The walker at (10, 4) looks down: stepping onto (10, 7) puts the player in sight.
    t.walk('left', 520);
    await settle();
    expect(t.said).toEqual(['Mind the tall grass. Things live in it.']);
    expect(t.world.value.quests['fx-lane-chat' as never]).toBe(0);
    t.sim.place('fx-lane' as AreaId, 10, 5, 'up');
    t.sys.interact();
    await t.sys.scripts.idle();
    t.sys.interact();
    await t.sys.scripts.idle();
    expect(t.flags.get()['tidewater-walker-talks' as FlagId]).toBe(2);
    expect(t.world.value.quests['fx-lane-chat' as never]).toBe(1);
  });

  it('a script battle goes through the launcher and keeps the trainer defeated', async () => {
    const t = setup({ areaId: 'fx-lane', x: 10, y: 5, facing: 'up' });
    await t.sys.scripts.run([{ cmd: 'battle', trainer: 'lane-master', kind: 'hall', format: 'doubles' }], {
      region: 'tidewater',
    });
    expect(t.launcher.requests[0]).toMatchObject({
      kind: 'hall',
      format: 'doubles',
      trainerIds: ['lane-master'],
      rulesPreset: 'hall',
      environment: { weather: expect.any(String) },
    });
    expect(t.flags.get()['trainer-lane-master-defeated' as FlagId]).toBe(true);
  });

  it('defers a save asked for mid-script to the end', async () => {
    const t = setup({ areaId: 'fx-lane', x: 10, y: 5, facing: 'up' });
    t.sys.interact();
    expect(t.sys.busy()).toBe(true);
    expect(t.sys.requestSave()).toBe('deferred');
    expect(t.saves).toHaveLength(0);
    await t.sys.scripts.idle();
    await settle();
    expect(t.saves).toHaveLength(1);
    expect(t.world.value.position).toEqual({ areaId: 'fx-lane', x: 10, y: 5, facing: 'up' });
    expect(t.sys.requestSave()).toBe('now');
    expect(t.saves).toHaveLength(2);
  });
});

describe('walking actors (track C1)', () => {
  /** Ticks the sim and the walks, letting the script engine run between slices. */
  async function play(t: ReturnType<typeof setup>, ms: number) {
    for (let at = 0; at < ms; at += 100) {
      t.walk(null, 100);
      await settle();
    }
  }

  it('moveActor walks the NPC; the player cannot walk into it and talks to it there', async () => {
    const t = setup({ areaId: 'fx-lane', x: 14, y: 6, facing: 'left' });
    const run = t.sys.scripts.run(
      [{ cmd: 'moveActor', actor: 'lane-walker', path: ['right', 'right', 'down'] }],
      { region: 'tidewater' },
    );
    await play(t, 1000);
    expect(await run).toBe('done');
    expect(t.walks.place('fx-lane' as AreaId, 'lane-walker')).toEqual({ x: 12, y: 5, facing: 'down' });
    // From (12, 6): walking up is blocked by the walker, who answers there.
    t.sim.place('fx-lane' as AreaId, 12, 6, 'down');
    t.walk('up', 400);
    expect([t.sim.x, t.sim.y, t.sim.facing]).toEqual([12, 6, 'up']);
    t.sys.interact();
    await t.sys.scripts.idle();
    expect(t.said).toContain('The gondola by the trees runs all day.');
    // Its authored tile is free.
    t.sim.place('fx-lane' as AreaId, 10, 5, 'up');
    t.walk('up', 300);
    expect([t.sim.x, t.sim.y]).toEqual([10, 4]);
  });

  it('face turns the NPC and the player; moveActor walks the player', async () => {
    const t = setup({ areaId: 'fx-lane', x: 14, y: 8, facing: 'left' });
    const run = t.sys.scripts.run(
      [
        { cmd: 'face', actor: 'lane-walker', dir: 'left' },
        { cmd: 'moveActor', actor: 'player', path: ['up', 'up', 'right'] },
        { cmd: 'face', actor: 'player', dir: 'down' },
      ],
      { region: 'tidewater' },
    );
    await play(t, 1200);
    expect(await run).toBe('done');
    expect(t.walks.place('fx-lane' as AreaId, 'lane-walker')?.facing).toBe('left');
    expect([t.sim.x, t.sim.y, t.sim.facing]).toEqual([15, 6, 'down']);
    expect(t.sys.stepsWalked()).toBe(3);
  });

  it('an unknown actor only takes its time', async () => {
    const t = setup({ areaId: 'fx-lane', x: 14, y: 8, facing: 'left' });
    const run = t.sys.scripts.run([{ cmd: 'moveActor', actor: 'nobody', path: ['up'] }], {
      region: 'tidewater',
    });
    await play(t, 100);
    expect(await run).toBe('done');
  });
});

describe('the talk guard after a wake (FIX-DIALOGUE)', () => {
  it('holdTalk: the burst that read the wake boxes opens nothing; a pause does', async () => {
    let now = 50_000;
    setBurstClock(() => now);
    try {
      const t = setup({ areaId: 'fx-dig-pit', x: 1, y: 1 }, {}, { extraSources: [DIG_AREA] });
      t.sys.holdTalk();
      for (let i = 0; i < 5; i++) {
        now += 500;
        t.sys.interact();
        await settle();
      }
      expect(t.said).toEqual([]);
      now += TALK_REOPEN_GAP_MS;
      t.sys.interact();
      await settle();
      expect(t.said).toEqual([WORLD_TEXT.digNeedsPick]);
    } finally {
      setBurstClock(null);
    }
  });
});
