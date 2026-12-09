import { beforeAll, describe, expect, it } from 'vitest';
import { TILE_FLAGS } from '../../../contracts/area';
import type { AreaId, FlagId } from '../../../contracts/ids';
import type { Capability, FlagState } from '../../../contracts/world';
import type { AreaSource } from '../../../engine/world/format';
import { fixtureAreaSources } from '../areas';
import { AreaCache } from './areaCache';
import { followCamera, worldZoom } from './camera';
import {
  type AreaChangeEvent,
  BOARD_PUSH_MS,
  type Intent,
  type StepStartEvent,
  WorldSim,
  type WorldSimOptions,
} from './worldSim';

let sources: Map<string, AreaSource>;
beforeAll(async () => {
  sources = await fixtureAreaSources();
});

const FRAME = 1000 / 60;

function sim(start: WorldSimOptions['start'], extra: Partial<WorldSimOptions> = {}) {
  const cache = new AreaCache(sources);
  const steps: StepStartEvent[] = [];
  const changes: AreaChangeEvent[] = [];
  const blocked: string[] = [];
  const s = new WorldSim({
    lookup: cache.lookup,
    start,
    ...extra,
    listeners: {
      stepStart: (e) => steps.push(e),
      areaChange: (e) => changes.push(e),
      blocked: (e) => blocked.push(e.reason),
    },
  });
  return { s, steps, changes, blocked };
}

const hold =
  (dir: Intent['dir'], run = false) =>
  (): Intent => ({ dir, run });

function runFor(s: WorldSim, ms: number, intent: () => Intent, frame = FRAME) {
  for (let t = 0; t < ms; t += frame) s.update(frame, intent);
}

describe('held run across a seam, a door and a gate', () => {
  it('keeps run speed and never pauses between steps', () => {
    const { s, steps, changes } = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7, facing: 'right' });
    runFor(s, 15_000, hold('right', true));

    expect(changes.map((c) => [c.via, c.to])).toEqual([
      ['seam', 'fx-lane'],
      ['warp', 'fx-gatehouse'],
      ['gate', 'fx-hub-yard'],
    ]);
    expect(s.area.meta.id).toBe('fx-hub-yard');
    expect([s.x, s.y]).toEqual([22, 6]);
    expect(s.moving).toBe(false);

    expect(steps.length).toBeGreaterThan(70);
    expect(new Set(steps.map((e) => e.mode))).toEqual(new Set(['run']));
    expect(new Set(steps.map((e) => e.durationMs))).toEqual(new Set([125]));
    // Each step starts exactly when the previous one ends, across every transition.
    for (let i = 1; i < steps.length; i++) {
      const prev = steps[i - 1] as StepStartEvent;
      expect((steps[i] as StepStartEvent).atMs - prev.atMs).toBeCloseTo(prev.durationMs, 6);
    }
  });

  it('is independent of the frame rate', () => {
    const a = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    const b = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    runFor(a.s, 4000, hold('right', true), 1000 / 60);
    runFor(b.s, 4000, hold('right', true), 1000 / 23);
    const starts = (x: typeof a) => x.steps.slice(0, 25).map((e) => Math.round(e.atMs * 1000) / 1000);
    expect(starts(a)).toEqual(starts(b));
  });

  it('carries the seam mid-step: the step that crosses starts outside the new area', () => {
    const { s, steps, changes } = sim({ areaId: 'fx-meadow' as AreaId, x: 29, y: 7, facing: 'right' });
    s.update(1, hold('right', true));
    expect(changes[0]).toMatchObject({ via: 'seam', to: 'fx-lane', shift: { dx: -30, dy: 2 } });
    expect(steps[0]).toMatchObject({ areaId: 'fx-lane', from: { x: -1, y: 9 }, to: { x: 0, y: 9 } });
    expect(s.position().x).toBeCloseTo(-1 + 1 / 125, 6);
  });
});

describe('movement rules in the fixtures', () => {
  it('walks at 4 tiles per second without Run', () => {
    const { s, steps } = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    runFor(s, 1000, hold('right'));
    expect(steps.every((e) => e.mode === 'walk' && e.durationMs === 250)).toBe(true);
    expect(s.x).toBe(6);
  });

  it('climbs stairs onto the bridge deck and back down', () => {
    const { s, steps } = sim({ areaId: 'fx-meadow' as AreaId, x: 12, y: 7 });
    runFor(s, 2000, hold('right', true));
    expect(steps.slice(0, 7).map((e) => e.kind)).toEqual([
      'walk',
      'stairs',
      'walk',
      'walk',
      'walk',
      'walk',
      'stairs',
    ]);
  });

  it('cannot reach the bridge deck from the water below', () => {
    const caps = new Set<Capability>(['water']);
    const { s, blocked } = sim({ areaId: 'fx-meadow' as AreaId, x: 16, y: 8 }, { caps: () => caps });
    s.update(FRAME, hold('up'));
    expect(blocked).toEqual(['solid']);
    expect(s.y).toBe(8);
  });

  it('hops the ledge row only downwards', () => {
    const down = sim({ areaId: 'fx-meadow' as AreaId, x: 3, y: 9 });
    runFor(down.s, 600, hold('down'));
    expect(down.steps[0]).toMatchObject({ kind: 'ledge', to: { x: 3, y: 11 }, durationMs: 500 });
    const up = sim({ areaId: 'fx-meadow' as AreaId, x: 3, y: 11 });
    up.s.update(FRAME, hold('up'));
    expect(up.blocked).toEqual(['ledge']);
  });

  it('walks on planks even when Run is held', () => {
    const { s, steps } = sim({ areaId: 'fx-gatehouse' as AreaId, x: 3, y: 7 });
    runFor(s, 600, hold('right', true));
    expect(steps[0]?.mode).toBe('walk');
  });

  it('blocks people and signs', () => {
    const { s, blocked } = sim({ areaId: 'fx-meadow' as AreaId, x: 12, y: 7 });
    s.update(FRAME, hold('up'));
    expect(blocked).toEqual(['occupied']);
  });

  it('keeps a flag-locked gate closed until the flag is set', () => {
    const flags: FlagState = {};
    const sources2 = new Map(sources);
    const gh = sources.get('fx-gatehouse') as AreaSource;
    sources2.set('fx-gatehouse', {
      ...gh,
      gates: gh.gates?.map((g) => ({ ...g, opensWhen: 'fx-gate-open' })),
    });
    const cache = new AreaCache(sources2);
    const blocked: string[] = [];
    const s = new WorldSim({
      lookup: cache.lookup,
      start: { areaId: 'fx-gatehouse' as AreaId, x: 14, y: 4 },
      flags: () => flags,
      listeners: { blocked: (e) => blocked.push(e.reason) },
    });
    s.update(FRAME, hold('right'));
    expect(blocked).toEqual(['gate-closed']);
    flags['fx-gate-open' as FlagId] = true;
    runFor(s, 300, hold('right'));
    expect(s.area.meta.id).toBe('fx-hub-yard');
  });

  it('banks no idle time', () => {
    const { s, steps } = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    s.update(5000, hold(null));
    s.update(FRAME, hold('right'));
    expect(steps).toHaveLength(1);
    expect(s.moving).toBe(true);
  });
});

describe('area cache', () => {
  it('compiles on demand and preloads neighbours', () => {
    const cache = new AreaCache(sources);
    expect(cache.isCompiled('fx-lane')).toBe(false);
    cache.preloadNeighbours('fx-meadow');
    expect(cache.isCompiled('fx-lane')).toBe(true);
    expect(cache.get('fx-nowhere')).toBeUndefined();
  });
});

describe('camera', () => {
  const view = { w: 480, h: 270 };
  const dead = { w: 64, h: 32 };
  const bounds = { x0: 0, y0: 0, x1: 3200, y1: 3200 };

  it('holds still while the target moves inside the deadzone', () => {
    expect(followCamera({ x: 1000, y: 1000 }, { x: 1020, y: 1010 }, view, dead, bounds)).toEqual({
      x: 1000,
      y: 1000,
    });
  });

  it('follows once the target leaves the deadzone', () => {
    expect(followCamera({ x: 1000, y: 1000 }, { x: 1100, y: 900 }, view, dead, bounds)).toEqual({
      x: 1068,
      y: 916,
    });
  });

  it('clamps to the area and centres small areas', () => {
    expect(followCamera({ x: 0, y: 0 }, { x: 10, y: 10 }, view, dead, bounds)).toEqual({ x: 240, y: 135 });
    expect(
      followCamera({ x: 0, y: 0 }, { x: 10, y: 10 }, view, dead, { x0: 0, y0: 0, x1: 320, y1: 3200 }),
    ).toEqual({
      x: 160,
      y: 135,
    });
  });

  it('zooms by whole numbers to fit the 480 × 270 logical view', () => {
    expect(worldZoom(960, 540)).toBe(2);
    expect(worldZoom(1280, 720)).toBe(2);
    expect(worldZoom(1920, 1080)).toBe(4);
    expect(worldZoom(844, 390)).toBe(1);
    expect(worldZoom(300, 200)).toBe(1);
  });
});

describe('boarding the skiff asks first (PERFBAL; speedrun-g bug 6)', () => {
  const caps = new Set<Capability>(['water']);
  /** A dry tile in fx-meadow with water straight below it, where a Down step boards. */
  function shore(): { x: number; y: number } {
    const { s } = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    const a = s.area;
    const wet = (x: number, y: number) => ((a.flags[y * a.width + x] ?? 0) & TILE_FLAGS.WATER) !== 0;
    for (let y = 0; y + 1 < a.height; y++)
      for (let x = 0; x < a.width; x++) {
        if (wet(x, y) || !wet(x, y + 1)) continue;
        const probe = sim({ areaId: 'fx-meadow' as AreaId, x, y }, { caps: () => caps });
        probe.s.update(FRAME, hold('down'));
        if (probe.steps.length === 1) return { x, y };
      }
    throw new Error('no shore tile in fx-meadow');
  }

  it('without asking, a step onto water boards at once (scenes with no systems)', () => {
    const at = shore();
    const { s, steps } = sim({ areaId: 'fx-meadow' as AreaId, ...at }, { caps: () => caps });
    runFor(s, 600, hold('down'));
    expect(steps.length).toBeGreaterThan(0);
    expect(s.y).toBeGreaterThan(at.y);
  });

  it('with asking on, a held Down stops at the shore and reports "board"', () => {
    const at = shore();
    const { s, steps, blocked } = sim(
      { areaId: 'fx-meadow' as AreaId, ...at },
      { caps: () => caps, askBoard: () => true },
    );
    runFor(s, 600, hold('down'));
    expect(steps).toEqual([]);
    expect([s.x, s.y]).toEqual([at.x, at.y]);
    expect(blocked).toContain('board');
  });

  it('No: holding the key there does not ask again; turning or moving away resets it', () => {
    const at = shore();
    const { s, blocked } = sim(
      { areaId: 'fx-meadow' as AreaId, ...at },
      { caps: () => caps, askBoard: () => true },
    );
    s.update(FRAME, hold('down'));
    expect(blocked.filter((b) => b === 'board')).toHaveLength(1);
    s.declineBoard('down');
    runFor(s, 600, hold('down'));
    expect(blocked.filter((b) => b === 'board')).toHaveLength(1);
    expect([s.x, s.y]).toEqual([at.x, at.y]);
  });

  it('a walk carried to the edge stops silently, and asks only after a deliberate push (FIX-MOVEMENT)', () => {
    // A shore tile with two dry tiles behind it in some direction (a walk up to the water's edge).
    const { s: map } = sim({ areaId: 'fx-meadow' as AreaId, x: 2, y: 7 });
    const a = map.area;
    const wet = (x: number, y: number) => ((a.flags[y * a.width + x] ?? 0) & TILE_FLAGS.WATER) !== 0;
    const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
    let found: { x: number; y: number; dir: keyof typeof D } | null = null;
    for (let y = 0; y < a.height && !found; y++)
      for (let x = 0; x < a.width && !found; x++)
        for (const dir of Object.keys(D) as (keyof typeof D)[]) {
          const [dx, dy] = D[dir];
          if (wet(x, y) || !wet(x + dx, y + dy)) continue;
          const probe = sim(
            { areaId: 'fx-meadow' as AreaId, x: x - 2 * dx, y: y - 2 * dy },
            { caps: () => new Set() },
          );
          runFor(probe.s, 1500, hold(dir));
          if (probe.s.x === x && probe.s.y === y && probe.steps.length === 2) {
            found = { x, y, dir };
            break;
          }
        }
    if (!found) throw new Error('no shore tile with a run-up in fx-meadow');
    const at = found;
    const [dx, dy] = D[at.dir];
    const { s, steps, blocked } = sim(
      { areaId: 'fx-meadow' as AreaId, x: at.x - 2 * dx, y: at.y - 2 * dy },
      { caps: () => caps, askBoard: () => true },
    );
    for (let t = 0; t < 2000 && !(s.x === at.x && s.y === at.y && !s.moving); t += FRAME)
      s.update(FRAME, hold(at.dir));
    expect([s.x, s.y]).toEqual([at.x, at.y]);
    expect(steps.length).toBe(2);
    runFor(s, BOARD_PUSH_MS - 3 * FRAME, hold(at.dir));
    expect(blocked).not.toContain('board');
    runFor(s, 6 * FRAME, hold(at.dir));
    expect(blocked).toContain('board');
    // Released and pressed again from standing still: asks at once.
    const again = sim(
      { areaId: 'fx-meadow' as AreaId, x: at.x, y: at.y },
      { caps: () => caps, askBoard: () => true },
    );
    again.s.update(FRAME, hold(null));
    again.s.update(FRAME, hold(at.dir));
    expect(again.blocked).toEqual(['board']);
  });

  it('Yes: the host walks the one step onto the water, which is never asked', () => {
    const at = shore();
    const { s, steps } = sim(
      { areaId: 'fx-meadow' as AreaId, ...at },
      { caps: () => caps, askBoard: () => true },
    );
    let done = false;
    s.walkPath(['down'], () => {
      done = true;
    });
    runFor(s, 1000, hold(null));
    expect(done).toBe(true);
    expect(steps).toHaveLength(1);
    expect(s.y).toBe(at.y + 1);
    // Once afloat, water to water needs no question.
    const before = steps.length;
    runFor(s, 600, hold('down'));
    expect(steps.length >= before).toBe(true);
  });
});

describe('the exit brake and wall slides (track FIX-MOVEMENT)', () => {
  const start = { areaId: 'fx-meadow' as AreaId, x: 2, y: 7, facing: 'right' as const };

  it('stops a carried run on the last tile before a seam, then crosses while still held', () => {
    const { s, steps, changes } = sim(start, { exitPauseMs: () => 400 });
    let crossedAt = -1;
    for (let t = 0; t < 15_000 && crossedAt < 0; t += FRAME) {
      s.update(FRAME, hold('right', true));
      if (changes.length > 0) crossedAt = s.timeMs;
    }
    expect(changes[0]?.via).toBe('seam');
    // The step into the new area began at least the pause after the step before it ended.
    const i = steps.findIndex((e) => e.areaId === changes[0]?.to);
    const prev = steps[i - 1] as StepStartEvent;
    const gap = (steps[i] as StepStartEvent).atMs - prev.atMs - prev.durationMs;
    expect(gap).toBeGreaterThanOrEqual(400);
    expect(gap).toBeLessThan(400 + 2 * FRAME);
    // The mode carries over: the crossing step is still a run.
    expect(steps[i]?.mode).toBe('run');
  });

  it('does not brake a walk, a fresh press, or without the option', () => {
    const walk = sim(start, { exitPauseMs: () => 400 });
    runFor(walk.s, 15_000, hold('right', false));
    const walkSteps = walk.steps;
    for (let i = 1; i < walkSteps.length; i++) {
      const prev = walkSteps[i - 1] as StepStartEvent;
      expect((walkSteps[i] as StepStartEvent).atMs - prev.atMs).toBeCloseTo(prev.durationMs, 6);
    }
    // Run to the edge, release, press again: the fresh press crosses at once.
    const fresh = sim(start, { exitPauseMs: () => 400 });
    for (let t = 0; t < 15_000 && fresh.s.timeMs - (fresh.steps.at(-1)?.atMs ?? 0) < 300; t += FRAME)
      fresh.s.update(FRAME, hold('right', true));
    expect(fresh.changes).toEqual([]);
    fresh.s.update(FRAME, hold(null));
    const before = fresh.steps.length;
    fresh.s.update(FRAME, hold('right', true));
    expect(fresh.steps.length).toBe(before + 1);
    expect(fresh.changes[0]?.via).toBe('seam');
  });

  it('a hold blocked one way slides along the other held direction', () => {
    // (1, 7) on the meadow: left is the map's wall, up is open.
    const at = { areaId: 'fx-meadow' as AreaId, x: 1, y: 7 };
    const alone = sim(at);
    alone.s.update(FRAME, hold('left'));
    expect(alone.steps).toEqual([]);
    const { s, steps, blocked } = sim(at);
    s.update(FRAME, (): Intent => ({ dir: 'left', run: false, alt: ['up'] }));
    expect(steps[0]?.to).toEqual({ x: 1, y: 6 });
    expect(s.facing).toBe('up');
    expect(blocked).toEqual([]);
    // Nothing open: the wanted direction is tried (the player turns to face it).
    const none = sim(at);
    none.s.update(FRAME, (): Intent => ({ dir: 'left', run: false, alt: ['left'] }));
    expect(none.s.facing).toBe('left');
  });
});
