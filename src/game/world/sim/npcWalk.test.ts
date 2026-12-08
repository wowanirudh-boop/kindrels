import { beforeAll, describe, expect, it } from 'vitest';
import type { AreaId } from '../../../contracts/ids';
import { type AreaSource, type CompiledArea, WALK_TILES_PER_S } from '../../../engine/world/format';
import { fixtureAreaSources } from '../areas';
import { AreaCache } from './areaCache';
import { afterBlockedStep, NpcWalks, npcStep, SCRIPTED_RETRIES, SCRIPTED_RETRY_MS } from './npcWalk';
import { WorldSim } from './worldSim';

let sources: Map<string, AreaSource>;
beforeAll(async () => {
  sources = await fixtureAreaSources();
});

const FRAME = 1000 / 60;
const LANE = 'fx-lane' as AreaId;
const STEP_MS = 1000 / WALK_TILES_PER_S;

/** The lane, its walker at (10, 4) facing down, and the player at `start`. */
function setup(start = { x: 14, y: 8 }, mayYield?: (areaId: AreaId, id: string) => boolean) {
  const cache = new AreaCache(sources);
  const sim = new WorldSim({ lookup: cache.lookup, start: { areaId: LANE, ...start } });
  const walks = new NpcWalks({
    lookup: cache.lookup,
    occupied: (area, x, y) => sim.blockedAt(area, x, y) || sim.occupies(area.meta.id, x, y),
    claim: (area, x, y) => sim.claimTile(area, x, y),
    release: (area, x, y) => sim.releaseTile(area, x, y),
    ...(mayYield ? { mayYield } : {}),
  });
  const area = cache.get(LANE) as CompiledArea;
  const tick = (ms: number, dir: 'up' | 'down' | 'left' | 'right' | null = null) => {
    for (let t = 0; t < ms; t += FRAME) {
      sim.update(FRAME, () => ({ dir, run: false }));
      walks.update(FRAME);
    }
  };
  return { sim, walks, area, tick };
}

describe('afterBlockedStep', () => {
  it('retries a step another actor blocks a few times, then skips it', () => {
    for (let i = 0; i < SCRIPTED_RETRIES; i++) expect(afterBlockedStep('occupied', i)).toBe('retry');
    expect(afterBlockedStep('occupied', SCRIPTED_RETRIES)).toBe('skip');
  });
  it('skips a step into a wall, an edge or a closed gate at once', () => {
    for (const r of ['solid', 'edge', 'elevation', 'ledge', 'capability', 'gate-closed'] as const)
      expect(afterBlockedStep(r, 0)).toBe('skip');
  });
});

describe('npcStep', () => {
  it('lands one tile on at walk speed, or says why not', () => {
    const { area } = setup();
    expect(npcStep(area, 10, 4, 0, 'right', () => false)).toEqual({
      ok: true,
      x: 11,
      y: 4,
      z: 0,
      tiles: 1,
      durationMs: STEP_MS,
    });
    expect(npcStep(area, 10, 4, 0, 'right', (x, y) => x === 11 && y === 4)).toEqual({
      ok: false,
      reason: 'occupied',
    });
    // (10, 0) is the tree border.
    expect(npcStep(area, 10, 1, 0, 'up', () => false)).toMatchObject({ ok: false, reason: 'solid' });
  });
});

describe('NpcWalks', () => {
  it('walks the path a tile per step, faces the last step, and resolves', async () => {
    const t = setup();
    let done = false;
    void t.walks.move(LANE, 'lane-walker', ['right', 'right', 'down'])?.then(() => {
      done = true;
    });
    t.tick(STEP_MS * 1.5);
    // Mid-way through the second step.
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 11, y: 4, facing: 'right' });
    t.tick(STEP_MS * 2);
    await Promise.resolve();
    expect(done).toBe(true);
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 12, y: 5, facing: 'down' });
    expect(t.walks.at(LANE, 12, 5)).toBe('lane-walker');
    expect(t.walks.at(LANE, 10, 4)).toBeUndefined();
  });

  it('moves the movement system’s blocker with the NPC', () => {
    const t = setup({ x: 12, y: 6 });
    void t.walks.move(LANE, 'lane-walker', ['right', 'right', 'down']);
    t.tick(STEP_MS * 3 + 50);
    expect(t.sim.blockedAt(t.area, 12, 5)).toBe(true);
    expect(t.sim.blockedAt(t.area, 10, 4)).toBe(false);
    // The player may not walk into its new tile…
    t.tick(400, 'up');
    expect([t.sim.x, t.sim.y]).toEqual([12, 6]);
    // …and may walk through its old one.
    t.sim.place(LANE, 9, 4, 'right');
    t.tick(STEP_MS + 50, 'right');
    expect([t.sim.x, t.sim.y]).toEqual([10, 4]);
  });

  it('holds both tiles mid-step', () => {
    const t = setup();
    void t.walks.move(LANE, 'lane-walker', ['right']);
    t.tick(STEP_MS / 2);
    expect(t.sim.blockedAt(t.area, 10, 4)).toBe(true);
    expect(t.sim.blockedAt(t.area, 11, 4)).toBe(true);
  });

  it('waits for the player to move out of the way', async () => {
    const t = setup({ x: 11, y: 4 });
    let done = false;
    void t.walks.move(LANE, 'lane-walker', ['right'])?.then(() => {
      done = true;
    });
    t.tick(SCRIPTED_RETRY_MS * 2);
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 10, y: 4, facing: 'right' });
    t.tick(STEP_MS, 'down');
    t.tick(SCRIPTED_RETRY_MS + STEP_MS + 50);
    await Promise.resolve();
    expect(done).toBe(true);
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 11, y: 4, facing: 'right' });
  });

  it('skips a step the player keeps blocking, so the script goes on', async () => {
    const t = setup({ x: 11, y: 4 });
    let done = false;
    void t.walks.move(LANE, 'lane-walker', ['right', 'up'])?.then(() => {
      done = true;
    });
    t.tick(SCRIPTED_RETRY_MS * (SCRIPTED_RETRIES + 1) + STEP_MS + 50);
    await Promise.resolve();
    expect(done).toBe(true);
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 10, y: 3, facing: 'up' });
  });

  it('skips a step into a wall at once', async () => {
    const t = setup();
    const p = t.walks.move(LANE, 'lane-walker', ['up', 'up', 'up', 'up', 'left']);
    t.tick(STEP_MS * 4 + 50);
    await p;
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 9, y: 1, facing: 'left' });
  });

  it('turns an NPC; an unknown id is no NPC', () => {
    const t = setup();
    expect(t.walks.face(LANE, 'lane-walker', 'left')).toBe(true);
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 10, y: 4, facing: 'left' });
    expect(t.walks.move(LANE, 'nobody', ['left'])).toBeNull();
    expect(t.walks.face(LANE, 'nobody', 'left')).toBe(false);
  });

  it('puts NPCs back on their authored tiles when their area leaves the screen', async () => {
    const t = setup();
    const p = t.walks.move(LANE, 'lane-walker', ['right', 'right', 'right']);
    t.tick(STEP_MS * 1.5);
    t.walks.retain(() => false);
    t.sim.retainBlockers(() => false);
    await p;
    expect(t.walks.place(LANE, 'lane-walker')).toEqual({ x: 10, y: 4, facing: 'down' });
  });

  it('walks the player along a scripted path, skipping blocked steps', () => {
    const t = setup({ x: 9, y: 5 });
    let done = false;
    // Right is blocked by nothing, up runs into the walker at (10, 4) and is skipped.
    t.sim.walkPath(['right', 'up', 'right'], () => {
      done = true;
    });
    t.tick(STEP_MS * 2 + SCRIPTED_RETRY_MS * (SCRIPTED_RETRIES + 1) + 100);
    expect(done).toBe(true);
    expect([t.sim.x, t.sim.y, t.sim.facing]).toEqual([11, 5, 'right']);
  });
});

describe('a standing NPC that may yield steps aside (PERFBAL: beaten trainers)', () => {
  it('a standing NPC does not swap places by default', () => {
    const { walks } = setup({ x: 10, y: 5 });
    expect(walks.yieldTo(LANE, 10, 4, 10, 5, STEP_MS)).toBe(false);
  });

  it('one the scene lets yield (a beaten trainer) swaps places with the player', () => {
    const asked: string[] = [];
    const { walks, tick, sim } = setup({ x: 10, y: 5 }, (_a, id) => {
      asked.push(id);
      return id === 'lane-walker';
    });
    expect(walks.yieldTo(LANE, 10, 4, 10, 5, STEP_MS)).toBe(true);
    expect(asked).toEqual(['lane-walker']);
    tick(STEP_MS + 50);
    expect(walks.place(LANE, 'lane-walker')).toMatchObject({ x: 10, y: 5 });
    // The player can now step up into the freed tile.
    tick(STEP_MS * 2, 'up');
    expect(sim.y).toBe(4);
  });

  it('only from a tile next to it', () => {
    const { walks } = setup({ x: 10, y: 6 }, () => true);
    expect(walks.yieldTo(LANE, 10, 4, 10, 6, STEP_MS)).toBe(false);
  });
});
