/**
 * Starwell's town life (track TOWNLIFE-starwell; owner direction 2026-12-09): the rules this
 * track's maps, rooms, quests and route scenes keep, on the area sources as written. The walking
 * and reaching are checked by the region's world tests; the last block runs the quests and the
 * route scenes on the script engine.
 *
 * - Towns: no two share a layout; each has its own landmark tiles and an enterable building
 *   besides its hall and services.
 * - Rooms: every mending house and store is drawn for its town (no two alike), with the healer
 *   or clerk in the counter's one gap and a free tile in front.
 * - Quests: every town has one, given by someone in that town; the kinds are mixed; rewards are
 *   never crest manuals; flags are the region's own.
 * - Routes: every route has a scene, on plain path tiles only (never wild grass or water).
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_NPCS, storeId } from '../../../../content/_lib/services';
import { CREST_MANUALS } from '../../../../content/items/manual-rewards';
import { STARWELL_AREAS } from '../../../../content/regions/starwell/region';
import {
  STARWELL_ROUTE_BEATS,
  STARWELL_ROUTE_EVENTS,
} from '../../../../content/regions/starwell/world/events';
import { TOWN_QUEST_FOLK, TOWN_QUESTS } from '../../../../content/regions/starwell/world/quests';
import { STARWELL_NPC_LIFE, STARWELL_QUESTS } from '../../../../content/regions/starwell/world/scripts';
import type { AreaSource, Legend } from '../../../../src/contracts/area';
import type { FlagId, RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FlagState } from '../../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../../src/engine/script';
import { advanceQuests } from '../../../../src/engine/script/quests';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { gameStoryTriggers } from '../../../../src/game/story/triggers';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../../content/regions/starwell/world/*.area.ts',
  { eager: true },
);
const AREAS = new Map(Object.values(modules).map((m) => [m.AREA.id, m.AREA]));
const area = (id: string): AreaSource => {
  const a = AREAS.get(id);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const TOWNS = ['wayspring', 'oasis-rest', 'canyonmouth', 'grassreach', 'fogwharf', 'starwell'];
const ROUTES = [...AREAS.values()].filter((a) => a.kind === 'route').map((a) => a.id);

const charAt = (a: AreaSource, x: number, y: number) => [...(a.ground[y] ?? '')][x] ?? '';
const entryAt = (a: AreaSource, x: number, y: number) => (a.legend as Legend)[charAt(a, x, y)];
const flagsAt = (a: AreaSource, x: number, y: number) => entryAt(a, x, y)?.flags ?? [];
const blocked = (a: AreaSource, x: number, y: number) =>
  flagsAt(a, x, y).some((f) => f === 'SOLID' || f === 'WATER');

/** The share of tiles two equal-sized maps have in the same place, by tile kind. */
function sameTiles(a: AreaSource, b: AreaSource): number {
  let same = 0;
  let all = 0;
  for (let y = 0; y < a.ground.length; y++)
    for (let x = 0; x < [...(a.ground[y] ?? '')].length; x++) {
      all++;
      if (entryAt(a, x, y)?.tile === entryAt(b, x, y)?.tile) same++;
    }
  return same / all;
}

/** Every tile key a map uses. */
const tileKinds = (a: AreaSource) =>
  new Set(a.ground.flatMap((row, y) => [...row].map((_, x) => entryAt(a, x, y)?.tile ?? '?')));

describe('Starwell towns', () => {
  it('lists every area file in the region', () => {
    expect([...AREAS.keys()].sort()).toEqual([...STARWELL_AREAS].sort());
  });

  it('gives no two towns the same layout', () => {
    for (const [i, a] of TOWNS.entries())
      for (const b of TOWNS.slice(i + 1)) {
        const A = area(a);
        const B = area(b);
        if (A.ground.length !== B.ground.length || A.ground[0]?.length !== B.ground[0]?.length) continue;
        // Same-size towns share under half their tiles' kinds, place for place.
        expect(sameTiles(A, B), `${a} vs ${b}`).toBeLessThan(0.5);
      }
  });

  it('gives each town landmark tiles no other town uses', () => {
    for (const t of TOWNS) {
      const mine = tileKinds(area(t));
      const others = new Set(TOWNS.filter((o) => o !== t).flatMap((o) => [...tileKinds(area(o))]));
      const own = [...mine].filter((k) => !others.has(k));
      expect(own.length, `${t}: ${[...mine].join(', ')}`).toBeGreaterThan(0);
    }
  });

  it('has an enterable building in every town besides the hall and the services', () => {
    const halls = new Set(
      [...AREAS.values()].filter((a) => a.kind === 'hall' || a.kind === 'venue').map((a) => a.id),
    );
    for (const t of TOWNS) {
      const extra = (area(t).warps ?? []).filter(
        (w) => !halls.has(w.to.areaId) && w.to.areaId !== mendingHouseId(t) && w.to.areaId !== storeId(t),
      );
      const rooms = extra.filter((w) => AREAS.get(w.to.areaId)?.kind === 'interior');
      expect(rooms.length, t).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('Starwell service rooms', () => {
  const rooms = TOWNS.flatMap((t) => [
    { id: mendingHouseId(t), who: SERVICE_NPCS.healer, counter: 'desk' },
    { id: storeId(t), who: SERVICE_NPCS.clerk, counter: 'counter' },
  ]);

  it('draws every room for its town: no two mending houses or stores alike', () => {
    const shapes = (suffix: string) =>
      rooms.filter((r) => r.id.endsWith(suffix)).map((r) => area(r.id).ground.join('\n'));
    for (const s of ['-mending-house', '-store']) expect(new Set(shapes(s)).size, s).toBe(TOWNS.length);
  });

  it('keeps the healer and clerk in the counter’s one gap, across from the door, with a free tile in front', () => {
    for (const r of rooms) {
      const a = area(r.id);
      const o = (a.objects ?? []).find((x) => x.kind === 'npc' && x.id === r.who);
      expect(o, r.id).toBeDefined();
      if (!o) continue;
      expect(entryAt(a, o.x - 1, o.y)?.tile, `${r.id}: counter left`).toBe(r.counter);
      expect(entryAt(a, o.x + 1, o.y)?.tile, `${r.id}: counter right`).toBe(r.counter);
      expect(blocked(a, o.x, o.y + 1), `${r.id}: tile in front`).toBe(false);
      expect((a.objects ?? []).some((x) => x.x === o.x && x.y === o.y + 1)).toBe(false);
      // The door is in the bottom wall, below the counter.
      const door = (a.warps ?? [])[0];
      expect(door?.y, r.id).toBe(a.ground.length - 1);
      expect(o.y).toBeLessThan(a.ground.length / 2);
    }
  });

  it('stands every person in a room on a free floor tile', () => {
    for (const a of [...AREAS.values()].filter((x) => x.kind === 'interior'))
      for (const o of a.objects ?? []) expect(blocked(a, o.x, o.y), `${a.id}/${o.id}`).toBe(false);
  });
});

/** Every `say` and choice line in a script, branches included. */
function cmds(script: readonly EventCmd[]): EventCmd[] {
  return script.flatMap((c) => [
    c,
    ...['then', 'else', 'win', 'caught', 'fled', 'lose'].flatMap((k) =>
      Array.isArray(c[k]) ? cmds(c[k] as EventCmd[]) : [],
    ),
  ]);
}

describe('Starwell quests', () => {
  const people = [...STARWELL_NPC_LIFE];

  it('gives every town a quest, started by someone in that town', () => {
    for (const t of TOWNS) {
      const inTown = (areaId: string) => areaId === t || areaId.startsWith(`${t}-`);
      const givers = people.filter((p) => inTown(p.areaId) && cmds(p.script).some((c) => c.cmd === 'quest'));
      expect(givers.length, t).toBeGreaterThanOrEqual(1);
      for (const g of givers)
        expect(
          (area(g.areaId).objects ?? []).some((o) => o.kind === 'npc' && o.id === g.target),
          g.id,
        ).toBe(true);
    }
  });

  it('mixes the kinds: a fetch, a battle, a catch, a person found, and several steps', () => {
    const all = TOWN_QUEST_FOLK.flatMap((t) => cmds(t.script));
    const battles = all.filter((c) => c.cmd === 'wildBattle');
    expect(battles.length).toBeGreaterThanOrEqual(2);
    // One quest completes only on a catch.
    expect(
      battles.some(
        (b) =>
          cmds((b.caught as EventCmd[]) ?? []).some((c) => c.cmd === 'setFlag') &&
          !cmds((b.win as EventCmd[]) ?? []).some((c) => c.cmd === 'setFlag'),
      ),
    ).toBe(true);
    expect(TOWN_QUESTS.some((q) => q.stages.length >= 3)).toBe(true);
    expect(TOWN_QUEST_FOLK.some((t) => cmds(t.script).some((c) => c.cmd === 'take'))).toBe(true);
  });

  it('never rewards a crest manual, and gives at most five of anything', () => {
    for (const t of TOWN_QUEST_FOLK)
      for (const c of cmds(t.script).filter((x) => x.cmd === 'give')) {
        expect(CREST_MANUALS, t.id).not.toContain(c.item);
        expect(Number(c.count ?? 1), t.id).toBeLessThanOrEqual(5);
      }
  });

  it('is listed with the region’s quests, uses only the region’s flags, and every person exists', () => {
    for (const q of TOWN_QUESTS) {
      expect(STARWELL_QUESTS).toContain(q);
      // The region's flags, or a pickup's in one of its areas (the shared fetch builder's find).
      const own = (f: string) =>
        f.startsWith('starwell-') || STARWELL_AREAS.some((id) => f.startsWith(`item-${id}-`));
      for (const s of q.stages) expect(own(s.objective.flag), q.id).toBe(true);
    }
    for (const t of TOWN_QUEST_FOLK) {
      expect(
        (area(t.areaId).objects ?? []).some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
      for (const c of cmds(t.script).filter((x) => x.cmd === 'if'))
        for (const f of String(c.when)
          .split(/[^a-z0-9-]+/)
          .filter(Boolean))
          expect(
            f.startsWith('starwell-') || STARWELL_AREAS.some((id) => f.startsWith(`item-${id}-`)),
            `${t.id} reads ${f}`,
          ).toBe(true);
    }
    // One trigger per person.
    const ids = people.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps every box to two lines', () => {
    for (const t of TOWN_QUEST_FOLK)
      for (const c of cmds(t.script).filter((x) => x.cmd === 'say'))
        expect((c.lines as string[]).length, t.id).toBeLessThanOrEqual(2);
  });
});

describe('Starwell route scenes', () => {
  it('plays a scene on every route', () => {
    expect(new Set(STARWELL_ROUTE_BEATS.map((b) => b.areaId))).toEqual(new Set(ROUTES));
  });

  it('puts every scene on plain path tiles: no wild grass, no water, nothing solid', () => {
    for (const e of STARWELL_ROUTE_EVENTS) {
      const a = area(e.areaId);
      const [rx, ry, rw, rh] = e.rect;
      for (let y = ry; y < ry + rh; y++)
        for (let x = rx; x < rx + rw; x++) {
          const flags = flagsAt(a, x, y);
          expect(flags, `${e.id} at ${x},${y}`).not.toContain('ENCOUNTER');
          expect(blocked(a, x, y), `${e.id} at ${x},${y}`).toBe(false);
          expect(
            (a.warps ?? []).some((w) => w.x === x && w.y === y),
            `${e.id} at ${x},${y}`,
          ).toBe(false);
        }
    }
  });

  it('names only people standing in the scene’s area, and plays once', () => {
    for (const e of STARWELL_ROUTE_EVENTS) {
      const a = area(e.areaId);
      for (const c of cmds(e.script))
        if (c.cmd === 'emote' || (c.cmd === 'moveActor' && c.actor !== 'player'))
          expect(
            (a.objects ?? []).some((o) => o.id === c.actor),
            `${e.id}: ${String(c.actor)}`,
          ).toBe(true);
    }
    for (const b of STARWELL_ROUTE_BEATS) {
      const set = b.script[0];
      expect(set).toEqual({ cmd: 'setFlag', flag: `starwell-beat-${b.areaId}` });
      expect(b.when.startsWith(`!starwell-beat-${b.areaId}`)).toBe(true);
    }
  });
});

describe('Starwell quests and route scenes in the script engine', () => {
  /** A runtime that logs what is said and given, and ends wild battles as `battle`. */
  function runtime(log: string[], battle: string): EventRuntime {
    const t = {
      say: async (s: string | undefined, l: readonly string[]) => void log.push(`${s ?? ''}: ${l.join(' ')}`),
      wildBattle: async () => battle,
      give: async (i: string, n: number) => void log.push(`give ${i} ${n}`),
      take: async () => true,
    };
    return new Proxy(t, {
      get: (o, k) => (k in o ? o[k as keyof typeof o] : async () => undefined),
    }) as unknown as EventRuntime;
  }
  const pack = regionPacks().get('starwell' as RegionId);
  const triggers = (pack?.triggers ?? []) as unknown as TriggerDef[];

  const RUNS: readonly [string, readonly (readonly [string, string])[], string][] = [
    [
      'stone-shover',
      [
        ['canyonmouth', 'yard-boss'],
        ['slot-canyon', 'rope-hand-rook'],
        ['canyonmouth', 'yard-boss'],
      ],
      'won',
    ],
    [
      'meadow-stray',
      [
        ['grassreach', 'herd-mother'],
        ['steppe-road', 'herd-boy'],
        ['grassreach', 'herd-mother'],
      ],
      'caught',
    ],
    [
      'lost-in-fog',
      [
        ['fogwharf', 'fisher-bram'],
        ['fog-coast', 'driftwood-girl'],
        ['fogwharf', 'fisher-bram'],
      ],
      'won',
    ],
    [
      'blast-count',
      [
        ['starwell-chart-room', 'seismograph-clerk'],
        ['ember-fields', 'claim-clerk'],
        ['salt-lake-shore', 'caravan-scribe'],
        ['starwell-chart-room', 'seismograph-clerk'],
      ],
      'won',
    ],
  ];

  it('loads every town quest into the region pack (the quest log reads it)', () => {
    const ids = (pack?.quests ?? []).map((q) => q.id);
    for (const q of TOWN_QUESTS) expect(ids).toContain(q.id);
  });

  for (const [id, steps, battle] of RUNS)
    it(`plays "${id}" from the giver to the reward, through every stage`, async () => {
      const log: string[] = [];
      const flags: FlagState = {};
      const e = new ScriptEngine({ runtime: runtime(log, battle), flags, quests: {}, triggers });
      for (const [a, n] of steps) {
        e.interact(a, n);
        await e.idle();
      }
      const def = TOWN_QUESTS.find((q) => q.id === `starwell-${id}`);
      expect(flags[`starwell-quest-${id}-done` as FlagId], log.join('\n')).toBe(true);
      expect(log.filter((l) => l.startsWith('give '))).toHaveLength(1);
      const reached = advanceQuests([def as never], {}, flags);
      expect(reached.progress[def?.id as never]).toBeUndefined();
      const started = advanceQuests([def as never], { [def?.id as string]: 0 } as never, flags);
      expect(started.progress[def?.id as never]).toBe(def?.stages.length);
    });

  it('finishes the catch quest only on a catch, and the battle quest not on running away', async () => {
    for (const [id, giver, stop, outcome] of [
      ['meadow-stray', ['grassreach', 'herd-mother'], ['steppe-road', 'herd-boy'], 'won'],
      ['stone-shover', ['canyonmouth', 'yard-boss'], ['slot-canyon', 'rope-hand-rook'], 'fled'],
    ] as const) {
      const flags: FlagState = {};
      const e = new ScriptEngine({ runtime: runtime([], outcome), flags, quests: {}, triggers });
      e.interact(giver[0], giver[1]);
      await e.idle();
      e.interact(stop[0], stop[1]);
      await e.idle();
      expect(flags[`starwell-quest-${id}-0` as FlagId], id).toBeUndefined();
    }
  });

  it('plays each route scene once, and keeps the stone pocket shut until the stone-shover is dealt with', async () => {
    const flags: FlagState = {};
    const e = new ScriptEngine({
      runtime: runtime([], 'won'),
      flags,
      quests: {},
      triggers: gameStoryTriggers(),
    });
    for (const b of STARWELL_ROUTE_BEATS) {
      const [x, y] = b.rect;
      expect(e.enterTile(b.areaId, x, y), b.id).toBe(1);
      await e.idle();
      expect(e.enterTile(b.areaId, x, y), b.id).toBe(0);
    }
    expect(e.enterTile('slot-canyon', 24, 22)).toBe(1);
    await e.idle();
    expect(e.enterTile('slot-canyon', 24, 22)).toBe(1);
    await e.idle();
    flags['starwell-quest-stone-shover-0' as FlagId] = true;
    expect(e.enterTile('slot-canyon', 24, 22)).toBe(0);
  });
});
