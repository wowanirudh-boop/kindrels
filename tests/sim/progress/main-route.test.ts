/**
 * The main route can be finished by a first-time player (track FIX-PROGRESS). Blind playtest
 * speedrun-canopy got hard-stuck after crest 2: the tracker said "First take the Grapple Line",
 * the ranger said "take a grapple line from the rack", and neither talking to the ranger nor
 * Confirm on the rack tile (where the tracker ended) gave the item; the Highbough vine ladder
 * then blocked the way to crest 3 without a word.
 *
 * For each of the eight regions, entered from the campus arch with nothing in the bag (any region
 * may be the first), it walks the main route: every hall master in story order, then the
 * championship registrar. Whenever the next target is out of reach, whatever blocks it (a field
 * obstacle needing a travel item, a gate or a roadblock waiting on a flag) must have a source
 * that is:
 *
 * - reachable from the region's start with what the route has granted so far (earlier gates
 *   open, earlier items held), so it lies before the block;
 * - interactable: the real overworld systems (`WorldSystems`) fire on Confirm there, the way
 *   the goal line leads the player (to the tile where it says "Right here"); and
 * - granting: the item is in the bag (and its pickup flag set), or the flag is set.
 *
 * Separately, every item a person hands over (`via: 'npc'`, the rack beside a giver) is given
 * when the player talks to that person, as their lines promise.
 */
import { describe, expect, it } from 'vitest';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import type { AreaId, ItemId, RegionId } from '../../../src/contracts/ids';
import { REGION_IDS } from '../../../src/contracts/ids';
import type { Capability, FlagState } from '../../../src/contracts/world';
import { evalScriptExpr } from '../../../src/engine/script/expr';
import { type CompiledArea, DIR_DELTA, TILE_FLAGS, warpArrival } from '../../../src/engine/world/format';
import { findRoute, guideTo, reaches } from '../../../src/engine/world/traversal';
import { registrarId } from '../../../src/game/campaign/championship';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { gameGoalData } from '../../../src/game/story/goalData';
import { contentAreaSources } from '../../../src/game/world/areas';
import { pickupFlag } from '../../../src/game/world/systems/pickupFlag';
import { HANDOVER_REACH } from '../../../src/game/world/systems/WorldSystems';
import { CAMPAIGN, type Facing, lookup, overworld } from './harness';

const AREA_IDS = [...contentAreaSources().keys()];
const data = gameGoalData((id) => lookup(id)?.meta.name, lookup);
const DIRS: readonly Facing[] = ['up', 'down', 'left', 'right'];
type Spot = { areaId: string; x: number; y: number };

/** Where the campus arch to a region puts the player. */
function arrival(region: string): Spot | undefined {
  const gate = CAMPUS.gates?.find((g) => g.leadsTo === region);
  if (!gate) return undefined;
  const a = warpArrival(gate.to as { areaId: AreaId; warpId: string }, (id) => lookup(id));
  return a ? { areaId: a.area.meta.id, x: a.x, y: a.y } : undefined;
}

/** A roadblock: an `enterTile` trigger that walks the player back while its `when` holds. */
interface Roadblock {
  id: string;
  areaId: string;
  rect: readonly [number, number, number, number];
  when: string;
  region: string;
}
type AnyTrigger = {
  id: string;
  on: string;
  areaId?: string;
  target?: string;
  rect?: readonly [number, number, number, number];
  when?: string;
  region?: string;
  script: readonly unknown[];
};
const TRIGGERS = CAMPAIGN.triggers as unknown as readonly AnyTrigger[];
const ROADBLOCKS: readonly Roadblock[] = TRIGGERS.filter(
  (t) =>
    t.on === 'enterTile' &&
    t.when !== undefined &&
    t.rect !== undefined &&
    JSON.stringify(t.script).includes('"actor":"player"') &&
    JSON.stringify(t.script).includes('moveActor'),
) as unknown as Roadblock[];

/**
 * The areas as the route sees them with `flags`: a roadblock's tiles are solid while it stands.
 * (Gates are handled by `gateOpen`.)
 */
function lookupWith(flags: FlagState) {
  const cache = new Map<string, CompiledArea | undefined>();
  return (id: string) => {
    if (cache.has(id)) return cache.get(id);
    const a = lookup(id);
    const blocks = a
      ? ROADBLOCKS.filter(
          (r) => r.areaId === id && evalScriptExpr(r.when, flags, a.meta.regionId as RegionId),
        )
      : [];
    let out = a;
    if (a && blocks.length > 0) {
      const f = new Uint16Array(a.flags);
      for (const b of blocks) {
        const [x0, y0, w, h] = b.rect;
        for (let y = y0; y < y0 + h; y++)
          for (let x = x0; x < x0 + w; x++) f[y * a.width + x] = (f[y * a.width + x] ?? 0) | TILE_FLAGS.SOLID;
      }
      out = { ...a, flags: f as never };
    }
    cache.set(id, out);
    return out;
  };
}

/** The facing from (x, y) toward the adjacent (tx, ty), or null when not adjacent. */
function facingTo(x: number, y: number, tx: number, ty: number): Facing | null {
  for (const d of DIRS) if (x + DIR_DELTA[d].dx === tx && y + DIR_DELTA[d].dy === ty) return d;
  return null;
}

interface Granted {
  ok: boolean;
  said: string[];
}

/** Confirm at `at` facing `facing`; did the item (and its pickup flag) or the flag arrive? */
async function confirmAt(
  region: string,
  at: Spot,
  facing: Facing,
  state: { flags: FlagState; items: string[] },
  wants: { item?: string; pickup?: string; flag?: string },
): Promise<Granted> {
  const w = overworld(region, { ...at, facing }, { flags: { ...state.flags }, items: [...state.items] });
  const said = await w.interact();
  const flags = w.flags.value as Record<string, unknown>;
  const ok =
    (wants.item === undefined || w.inventory.count(wants.item as ItemId) > 0) &&
    (wants.pickup === undefined || flags[wants.pickup] === true) &&
    (wants.flag === undefined || flags[wants.flag] === true);
  return { ok, said };
}

interface Leg {
  target: string;
  /** What had to be fetched first, in order. */
  fetched: string[];
}

/** Walks one region's main route; throws with the reason on the first dead end. */
async function walkMainRoute(region: RegionId): Promise<Leg[]> {
  const start = arrival(region);
  if (!start) throw new Error(`${region}: no campus arch`);
  const pack = regionPack(region);
  if (!pack) throw new Error(`${region}: no region pack`);
  const state = { flags: {} as FlagState, items: [] as string[] };
  const caps = new Set<Capability>();
  const capOf = new Map(CAMPAIGN.travelItems.map((t) => [String(t.itemId), t.capability]));
  const inScope = (a: CompiledArea) => a.meta.regionId === region;
  const gateOpen = (g: { opensWhen?: string }) =>
    g.opensWhen === undefined || (state.flags as Record<string, unknown>)[g.opensWhen] === true;

  const targets: { name: string; spot: Spot; won?: string }[] = [];
  for (const h of pack.def.hallIds) {
    const spot = data.hallSpot?.(String(h));
    if (!spot || spot.x === undefined || spot.y === undefined)
      throw new Error(`${region}: hall ${h} has no master tile`);
    targets.push({
      name: `hall ${h}`,
      spot: { areaId: spot.areaId, x: spot.x, y: spot.y },
      won: hallWonFlag(h),
    });
  }
  const venue = pack.def.venueArea ? lookup(String(pack.def.venueArea)) : undefined;
  const registrar = venue?.objects.find((o) => o.kind === 'npc' && o.id === registrarId(region));
  if (registrar)
    targets.push({
      name: 'the championship registrar',
      spot: { areaId: venue?.meta.id as string, x: registrar.x, y: registrar.y },
    });

  const legs: Leg[] = [];
  for (const t of targets) {
    const leg: Leg = { target: t.name, fetched: [] };
    for (let guard = 0; ; guard++) {
      if (guard > 8)
        throw new Error(`${region}: ${t.name}: still out of reach after ${leg.fetched.join(', ')}`);
      const lk = lookupWith(state.flags);
      const opts = { caps, inScope, gateOpen };
      if (findRoute(start, reaches(t.spot), lk, opts)) break;

      // A flag that would open the way: a closed gate's or a standing roadblock's.
      const flagSource = await openByFlag(region, start, t.spot, state, caps, inScope);
      if (flagSource) {
        leg.fetched.push(flagSource);
        continue;
      }

      // A travel item: the goal line names it and leads to it.
      const taken = (areaId: string, objectId: string) =>
        (state.flags as Record<string, unknown>)[pickupFlag(areaId, objectId)] === true;
      const g = guideTo(start, t.spot, lk, { ...opts, travelItems: CAMPAIGN.travelItems, taken });
      if (!g || g.kind !== 'item')
        throw new Error(`${region}: ${t.name} is out of reach and the goal line names no item to fetch`);
      const area = lookup(g.at.areaId) as CompiledArea;
      const obj = area.objects.find((o) => o.kind === 'item' && o.x === g.at.x && o.y === g.at.y);
      if (obj?.kind !== 'item')
        throw new Error(`${region}: no item object at the goal line's ${JSON.stringify(g.at)}`);
      const wants = { item: String(obj.itemId), pickup: pickupFlag(area.meta.id, obj.id) };
      const end = g.route.end;
      // Where the goal line ends ("Right here"): on the item, or beside it facing it.
      const faces =
        end.x === obj.x && end.y === obj.y ? DIRS : [facingTo(end.x, end.y, obj.x, obj.y) as Facing];
      const tries: string[] = [];
      let got = false;
      for (const f of faces) {
        const r = await confirmAt(region, end, f, state, wants);
        tries.push(`${f}: ${r.said.join(' / ') || '(nothing)'}`);
        if (r.ok) {
          got = true;
          break;
        }
      }
      if (!got)
        throw new Error(
          `${region}: ${t.name}: the goal line ends at ${end.areaId} ${end.x},${end.y} for ${obj.itemId} (${obj.id}), and Confirm there gives nothing:\n  ${tries.join('\n  ')}`,
        );
      // A player who walks onto the marked tile (speedrun-canopy: "I stood on the exact tile")
      // gets it there too: by stepping on it, or by Confirm facing open ground.
      if (
        ((area.flags[obj.y * area.width + obj.x] ?? 0) & TILE_FLAGS.SOLID) === 0 &&
        (end.x !== obj.x || end.y !== obj.y)
      ) {
        const onto = facingTo(end.x, end.y, obj.x, obj.y) as Facing;
        const open = DIRS.find((d) => {
          const x = obj.x + DIR_DELTA[d].dx;
          const y = obj.y + DIR_DELTA[d].dy;
          return !area.objects.some((o) => o.x === x && o.y === y && o.kind !== 'item');
        }) as Facing;
        const w = overworld(
          region,
          { ...end, facing: onto },
          { flags: { ...state.flags }, items: [...state.items] },
        );
        await w.step(onto);
        expect(`${w.sim.x},${w.sim.y}`, `${region}: steps onto ${obj.id}`).toBe(`${obj.x},${obj.y}`);
        let said: string[] = [];
        if (w.inventory.count(wants.item as ItemId) === 0) {
          w.sim.turn(open);
          said = await w.interact();
        }
        if (w.inventory.count(wants.item as ItemId) === 0)
          throw new Error(
            `${region}: ${t.name}: standing on ${obj.id} (${area.meta.id} ${obj.x},${obj.y}), Confirm facing ${open} gives nothing: ${said.join(' / ') || '(nothing)'}`,
          );
      }
      state.items.push(wants.item);
      (state.flags as Record<string, unknown>)[wants.pickup] = true;
      caps.add(capOf.get(wants.item) as Capability);
      leg.fetched.push(`${obj.itemId} (${area.meta.id} ${obj.x},${obj.y})`);
    }
    if (t.won) (state.flags as Record<string, unknown>)[t.won] = true;
    legs.push(leg);
  }
  return legs;
}

/**
 * When a closed gate or a standing roadblock is what keeps `target` out of reach: finds a
 * reachable person or object whose `interact` trigger sets a flag that opens it, fires it with
 * the real systems and checks the flag. Returns a description, or null when no flag is the block.
 */
async function openByFlag(
  region: RegionId,
  start: Spot,
  target: Spot,
  state: { flags: FlagState; items: string[] },
  caps: ReadonlySet<Capability>,
  inScope: (a: CompiledArea) => boolean,
): Promise<string | null> {
  const f = state.flags as Record<string, unknown>;
  const allOpen = { caps, inScope, gateOpen: () => true };
  // Would the way open with every gate open and no roadblock? If not, no flag is the block.
  if (!findRoute(start, reaches(target), (id) => lookup(id), allOpen)) return null;
  const wanted = new Set<string>();
  for (const id of new Set(TRIGGERS.map((t) => t.areaId).filter(Boolean)))
    for (const g of lookup(id as string)?.gates ?? [])
      if (g.opensWhen && f[g.opensWhen] !== true) wanted.add(g.opensWhen);
  for (const r of ROADBLOCKS)
    if (r.region === region && evalScriptExpr(r.when, state.flags, region))
      for (const m of r.when.matchAll(/[a-z0-9][a-z0-9-]*/g)) wanted.add(m[0]);
  const lk = lookupWith(state.flags);
  const gateOpen = (g: { opensWhen?: string }) => g.opensWhen === undefined || f[g.opensWhen] === true;
  for (const t of TRIGGERS) {
    if (t.on !== 'interact' || t.region !== region || !t.areaId || !t.target) continue;
    const sets = [...JSON.stringify(t.script).matchAll(/"cmd":"setFlag","flag":"([^"]+)"/g)].map(
      (m) => m[1] as string,
    );
    const flag = sets.find((s) => wanted.has(s) && f[s] !== true);
    if (!flag) continue;
    const area = lookup(t.areaId);
    const obj = area?.objects.find((o) => o.id === t.target);
    if (!area || !obj) continue;
    const r = findRoute(
      start,
      (a, x, y) => a.meta.id === area.meta.id && Math.abs(x - obj.x) + Math.abs(y - obj.y) === 1,
      lk,
      { caps, inScope, gateOpen },
    );
    if (!r) continue;
    const facing = facingTo(r.end.x, r.end.y, obj.x, obj.y) as Facing;
    const got = await confirmAt(region, r.end, facing, state, { flag });
    if (got.ok) {
      f[flag] = true;
      return `flag ${flag} (${t.id})`;
    }
  }
  throw new Error(
    `${region}: the way to ${target.areaId} waits on ${[...wanted].join(', ')}, and no reachable person sets it`,
  );
}

describe.each([...REGION_IDS])('%s: the main route has a source before every block', (region) => {
  it('reaches every hall master and the registrar, fetching what the goal line names', async () => {
    const legs = await walkMainRoute(region);
    if (process.env.PRINT_ROUTE) console.log(region, JSON.stringify(legs));
    expect(legs.length).toBe(
      (regionPack(region)?.def.hallIds.length ?? 0) + (legs.at(-1)?.target.includes('registrar') ? 1 : 0),
    );
  }, 60_000);
});

describe('items a person hands over', () => {
  const handed: { region: string; areaId: string; id: string; itemId: string; x: number; y: number }[] = [];
  for (const region of REGION_IDS)
    for (const a of regionAreas(region))
      for (const o of a.objects)
        if (o.kind === 'item' && o.via === 'npc')
          handed.push({ region, areaId: a.meta.id, id: o.id, itemId: String(o.itemId), x: o.x, y: o.y });

  it('exist in every region that has them', () => {
    expect(handed.length).toBeGreaterThan(10);
  });

  it.each(handed.map((h) => [`${h.areaId}/${h.id}`, h] as const))(
    '%s is given when the player talks to the person beside it',
    async (_name, h) => {
      const area = lookup(h.areaId) as CompiledArea;
      const npcs = area.objects.filter((o) => o.kind === 'npc');
      const d = (o: { x: number; y: number }) => Math.abs(o.x - h.x) + Math.abs(o.y - h.y);
      const giver = [...npcs].sort((p, q) => d(p) - d(q))[0];
      expect(giver, 'a person beside the rack').toBeDefined();
      if (!giver) return;
      expect(d(giver), `${giver.id} within reach of the rack`).toBeLessThanOrEqual(HANDOVER_REACH);
      // Talk to the giver from a free tile beside them.
      const spot = DIRS.map((dir) => ({
        x: giver.x + DIR_DELTA[dir].dx,
        y: giver.y + DIR_DELTA[dir].dy,
      })).find(
        (p) =>
          p.x >= 0 &&
          p.y >= 0 &&
          p.x < area.width &&
          p.y < area.height &&
          ((area.flags[p.y * area.width + p.x] ?? 1) & TILE_FLAGS.SOLID) === 0 &&
          !area.objects.some((o) => (o.kind === 'npc' || o.kind === 'sign') && o.x === p.x && o.y === p.y),
      );
      expect(spot, `a free tile beside ${giver.id}`).toBeDefined();
      if (!spot) return;
      const facing = facingTo(spot.x, spot.y, giver.x, giver.y) as Facing;
      const r = await confirmAt(
        h.region,
        { areaId: h.areaId, ...spot },
        facing,
        { flags: {}, items: [] },
        {
          item: h.itemId,
          pickup: pickupFlag(h.areaId, h.id),
        },
      );
      expect(r.ok, `talking to ${giver.id}: ${r.said.join(' / ')}`).toBe(true);
    },
  );
});

/** The compiled areas of a region. */
function regionAreas(region: string): CompiledArea[] {
  const out: CompiledArea[] = [];
  for (const id of AREA_IDS) {
    const a = lookup(id);
    if (a && a.meta.regionId === region) out.push(a);
  }
  return out;
}
