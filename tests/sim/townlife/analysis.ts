/**
 * Anti-sameness analysis (track TOWNLIFE-CORE, owner direction v0.69): the measures behind the
 * town-life checks, kept apart from the tests so the report test and the enforcing test read the
 * same numbers.
 *
 * 1. Town layouts: every pair of towns compared tile by tile (`layoutSimilarity`).
 * 2. Route beats: every route that lies between two towns carries a story trigger or a scripted
 *    beat (`routeBeats`).
 * 3. Quest givers: every town has someone who starts a quest (`townQuestGivers`).
 * 4. Service interiors: no two towns' mending houses (or stores) are the same room
 *    (`interiorClones`).
 */
import type { AreaSource } from '../../../src/contracts/area';
import type { AreaId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability } from '../../../src/contracts/world';
import { type CompiledArea, compileArea, DIR_DELTA, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { campaignWorldInputs } from '../../../src/game/campaign/play';
import { regionPacks } from '../../../src/game/campaign/regions';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { gameStoryTriggers } from '../../../src/game/story/triggers';
import { allAreas } from '../world/allAreas';

// ---- Areas ----------------------------------------------------------------------------------

const sourceMods = import.meta.glob<{ AREA: AreaSource }>('../../../content/regions/*/world/*.area.ts', {
  eager: true,
});

/** Every region area source by id (the hub is not a region). */
export function regionSources(): ReadonlyMap<string, AreaSource> {
  const out = new Map<string, AreaSource>();
  for (const m of Object.values(sourceMods)) out.set(m.AREA.id, m.AREA);
  return out;
}

const isRegionArea = (a: CompiledArea) => a.meta.regionId !== 'hub';

/** Every town of every region (areas of kind `town`), sorted by id. */
export function towns(): CompiledArea[] {
  return [...allAreas().values()]
    .filter((a) => isRegionArea(a) && a.meta.kind === 'town')
    .sort((a, b) => (a.meta.id < b.meta.id ? -1 : 1));
}

// ---- 1. Town layouts ------------------------------------------------------------------------

/**
 * A tile's layout class: water, a roofed building, other solid ground (trees, walls, cliffs),
 * wild grass, or open walkable ground. Tile art is ignored: two towns drawn with different tiles
 * on the same plan count as the same layout.
 */
export type LayoutClass = 'W' | 'B' | 'S' | 'G' | '.';

export function layoutClass(a: CompiledArea, i: number): LayoutClass {
  const f = a.flags[i] ?? 0;
  if (f & TILE_FLAGS.WATER) return 'W';
  if (f & TILE_FLAGS.SOLID) return (a.overhead[i] ?? 0) !== 0 ? 'B' : 'S';
  if (f & TILE_FLAGS.ENCOUNTER) return 'G';
  return '.';
}

/** The size both maps are resampled to before they are compared. */
export const GRID = 24;

/** The area's layout classes resampled (nearest tile) to `GRID` × `GRID`. */
export function layoutGrid(a: CompiledArea): LayoutClass[] {
  const out: LayoutClass[] = [];
  for (let gy = 0; gy < GRID; gy++)
    for (let gx = 0; gx < GRID; gx++) {
      const x = Math.min(a.width - 1, Math.floor(((gx + 0.5) * a.width) / GRID));
      const y = Math.min(a.height - 1, Math.floor(((gy + 0.5) * a.height) / GRID));
      out.push(layoutClass(a, y * a.width + x));
    }
  return out;
}

const flipped = (g: readonly LayoutClass[], fx: boolean, fy: boolean): LayoutClass[] =>
  g.map((_, i) => {
    const x = i % GRID;
    const y = Math.floor(i / GRID);
    return g[(fy ? GRID - 1 - y : y) * GRID + (fx ? GRID - 1 - x : x)] as LayoutClass;
  });

/**
 * Agreement between two layout grids beyond chance (Cohen's kappa): 1 for the same plan, about
 * 0 for plans that agree no more than their mix of water, buildings and ground would by chance.
 */
export function kappa(a: readonly LayoutClass[], b: readonly LayoutClass[]): number {
  const n = a.length;
  let same = 0;
  const ca = new Map<LayoutClass, number>();
  const cb = new Map<LayoutClass, number>();
  for (let i = 0; i < n; i++) {
    const x = a[i] as LayoutClass;
    const y = b[i] as LayoutClass;
    if (x === y) same++;
    ca.set(x, (ca.get(x) ?? 0) + 1);
    cb.set(y, (cb.get(y) ?? 0) + 1);
  }
  const po = same / n;
  let pe = 0;
  for (const [k, v] of ca) pe += (v / n) * ((cb.get(k) ?? 0) / n);
  return pe >= 1 ? 1 : (po - pe) / (1 - pe);
}

/**
 * How alike two towns' plans are, 0–1: the kappa of their resampled grids, taking the best of
 * the four mirrorings (a town flipped left to right is still the same town). Negative kappas
 * count as 0.
 */
export function layoutSimilarity(a: CompiledArea, b: CompiledArea): number {
  const ga = layoutGrid(a);
  const gb = layoutGrid(b);
  let best = 0;
  for (const fx of [false, true])
    for (const fy of [false, true]) best = Math.max(best, kappa(ga, flipped(gb, fx, fy)));
  return best;
}

/**
 * Above this two towns read as one layout. Calibrated on the 47 towns of 2026-12-09
 * (planning/townlife-core/BASELINE.md): a copy with new tiles scores 1; the median pair scored
 * 0.35; pairs above 0.55 were visibly one template (the same ring, road and building rows).
 */
export const LAYOUT_SIMILARITY_MAX = 0.55;

export interface SimilarPair {
  a: string;
  b: string;
  score: number;
}

/** Every pair of towns, most alike first. */
export function townPairs(list: readonly CompiledArea[] = towns()): SimilarPair[] {
  const grids = list.map((t) => ({ id: t.meta.id as string, t }));
  const out: SimilarPair[] = [];
  for (let i = 0; i < grids.length; i++)
    for (let j = i + 1; j < grids.length; j++) {
      const a = grids[i] as (typeof grids)[number];
      const b = grids[j] as (typeof grids)[number];
      out.push({ a: a.id, b: b.id, score: layoutSimilarity(a.t, b.t) });
    }
  return out.sort((x, y) => y.score - x.score);
}

/** The pairs above the threshold. */
export function similarTowns(list?: readonly CompiledArea[]): SimilarPair[] {
  return townPairs(list).filter((p) => p.score > LAYOUT_SIMILARITY_MAX);
}

// ---- Triggers -------------------------------------------------------------------------------

/** A trigger as the game runs it (any source). */
export interface AnyTrigger {
  id: string;
  on: string;
  areaId?: string;
  target?: string;
  role?: string;
  region?: string;
  script: readonly unknown[];
  [k: string]: unknown;
}

let triggerCache: AnyTrigger[] | undefined;

/** Every world trigger the game runs: region scripts, set-pieces, trainers and story scenes. */
export function gameTriggers(): AnyTrigger[] {
  triggerCache ??= [
    ...(campaignWorldInputs().triggers as unknown as AnyTrigger[]),
    ...(gameStoryTriggers() as unknown as AnyTrigger[]),
  ];
  return triggerCache;
}

/** Every command of a script, nested branches included. */
export function allCmds(script: readonly unknown[]): EventCmd[] {
  const out: EventCmd[] = [];
  const walk = (list: readonly unknown[]) => {
    for (const c of list) {
      if (typeof c !== 'object' || c === null) continue;
      const cmd = c as EventCmd & Record<string, unknown>;
      out.push(cmd);
      for (const key of ['then', 'else', 'script', 'win', 'lose', 'caught', 'fled']) {
        const v = cmd[key];
        if (Array.isArray(v)) walk(v);
      }
      if (Array.isArray(cmd.branches))
        for (const b of cmd.branches as unknown[]) if (Array.isArray(b)) walk(b);
      if (Array.isArray(cmd.options))
        for (const o of cmd.options as unknown[])
          if (typeof o === 'object' && o !== null && Array.isArray((o as { script?: unknown }).script))
            walk((o as { script: unknown[] }).script);
    }
  };
  walk(script);
  return out;
}

const startsQuest = (t: AnyTrigger) => allCmds(t.script).some((c) => c.cmd === 'quest');
const changesState = (t: AnyTrigger) =>
  allCmds(t.script).some((c) => c.cmd === 'quest' || c.cmd === 'setFlag' || c.cmd === 'give');
const isTrainerTrigger = (t: AnyTrigger) =>
  t.on === 'sight' ||
  /(^|-)trainer(-|$)|^campaign-|^championship-/.test(t.id) ||
  allCmds(t.script).every((c) => c.cmd === 'battle' || c.cmd === 'say' || c.cmd === 'if' || c.cmd === 'face');

/** The area a trigger plays in, if it names one. */
const areaOf = (t: AnyTrigger): string | undefined => (typeof t.areaId === 'string' ? t.areaId : undefined);

// ---- 2. Route beats -------------------------------------------------------------------------

/** The areas next to `a`: across its seams and through its warps (both ways). */
function neighbours(): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const link = (x: string, y: string) => {
    if (x === y) return;
    if (!out.has(x)) out.set(x, new Set());
    if (!out.has(y)) out.set(y, new Set());
    out.get(x)?.add(y);
    out.get(y)?.add(x);
  };
  for (const a of allAreas().values()) {
    const id = a.meta.id as string;
    for (const s of a.seams) link(id, s.areaId as string);
    for (const w of a.warps) link(id, w.to.areaId as string);
  }
  return out;
}

export interface RouteLeg {
  /** The route area. */
  route: string;
  region: string;
  /** The towns its stretch of road joins (two or more). */
  towns: readonly string[];
  /** What makes it a beat; empty when there is none. */
  beats: readonly string[];
}

/** The towns reached from a route by walking through other routes only (not through a town). */
function townsReached(route: string, kinds: ReadonlyMap<string, string>, near: Map<string, Set<string>>) {
  const found = new Set<string>();
  const seen = new Set([route]);
  const queue = [route];
  while (queue.length) {
    const cur = queue.shift() as string;
    for (const n of near.get(cur) ?? []) {
      if (seen.has(n)) continue;
      seen.add(n);
      const k = kinds.get(n);
      if (k === 'town') found.add(n);
      else if (k === 'route') queue.push(n);
    }
  }
  return [...found].sort();
}

/**
 * What counts as a beat in an area: a story scene or set-piece that plays there (an `enterArea`
 * or `enterTile` trigger), a person whose talk moves a quest or the story on (a trigger that
 * starts a quest, sets a flag or gives something), or a quest find lying there. Trainer
 * battles and plain chatter do not count.
 */
export function beatsIn(areaId: string): string[] {
  const out: string[] = [];
  for (const t of gameTriggers()) {
    if (areaOf(t) !== areaId) continue;
    if (t.on === 'enterArea' || t.on === 'enterTile') out.push(`${t.on}:${t.id}`);
    else if (t.on === 'interact' && !isTrainerTrigger(t) && changesState(t)) out.push(`talk:${t.id}`);
  }
  const a = allAreas().get(areaId as AreaId);
  for (const o of a?.objects ?? []) if (o.kind === 'item' && o.when !== undefined) out.push(`find:${o.id}`);
  return out;
}

/** Every route that joins two or more towns, with its beats. */
export function routeLegs(): RouteLeg[] {
  const kinds = new Map<string, string>();
  for (const a of allAreas().values()) if (isRegionArea(a)) kinds.set(a.meta.id as string, a.meta.kind);
  const near = neighbours();
  const out: RouteLeg[] = [];
  for (const a of allAreas().values()) {
    if (!isRegionArea(a) || a.meta.kind !== 'route') continue;
    const id = a.meta.id as string;
    const t = townsReached(id, kinds, near);
    if (t.length < 2) continue;
    out.push({ route: id, region: a.meta.regionId as string, towns: t, beats: beatsIn(id) });
  }
  return out.sort((x, y) => (x.route < y.route ? -1 : 1));
}

/** Routes between towns with no beat. */
export function routesWithoutBeat(): RouteLeg[] {
  return routeLegs().filter((l) => l.beats.length === 0);
}

// ---- 3. Quest givers ------------------------------------------------------------------------

/** A town's interiors count as the town (a giver in the inn still lives in the town). */
export function townOfArea(areaId: string): string | undefined {
  const all = allAreas();
  const a = all.get(areaId as AreaId);
  if (!a) return undefined;
  if (a.meta.kind === 'town') return areaId;
  if (a.meta.kind !== 'interior') return undefined;
  for (const w of a.warps) {
    const to = all.get(w.to.areaId as AreaId);
    if (to?.meta.kind === 'town') return to.meta.id as string;
  }
  return undefined;
}

/** Each town's quest givers: people in the town (or its interiors) whose talk starts a quest. */
export function townQuestGivers(): Map<string, string[]> {
  const out = new Map<string, string[]>(towns().map((t) => [t.meta.id as string, []]));
  for (const t of gameTriggers()) {
    if (t.on !== 'interact' || !startsQuest(t)) continue;
    const area = areaOf(t);
    const town = area ? townOfArea(area) : undefined;
    if (town && out.has(town)) out.get(town)?.push(t.id);
  }
  // Quests whose definition names its giver (content/_lib quests) count too.
  for (const p of regionPacks().values())
    for (const q of p.quests) {
      const g = (q as { giver?: { area?: string } }).giver;
      const town = g?.area ? townOfArea(g.area) : undefined;
      if (town && out.has(town) && !out.get(town)?.some((x) => x.endsWith(q.id)))
        out.get(town)?.push(`quest:${q.id}`);
    }
  return out;
}

export function townsWithoutQuestGiver(): string[] {
  return [...townQuestGivers()]
    .filter(([, g]) => g.length === 0)
    .map(([t]) => t)
    .sort();
}

// ---- 4. Service interiors -------------------------------------------------------------------

export type ServiceRoom = 'mending-house' | 'store';

/**
 * The room's layout without what names it: the map, the legend's tiles and flags, where each
 * object stands and what it is. Two towns with the same fingerprint have the same room.
 */
export function roomFingerprint(a: AreaSource): string {
  const legend = Object.entries(a.legend)
    .map(([ch, e]) => `${ch}=${e.tile}:${[...(e.flags ?? [])].sort().join('+')}`)
    .sort();
  const objects = (a.objects ?? []).map((o) => `${o.kind}:${o.id}@${o.x},${o.y}`).sort();
  return JSON.stringify({ ground: a.ground, overhead: a.overhead ?? null, legend, objects });
}

export interface CloneGroup {
  room: ServiceRoom;
  /** The towns sharing one room. */
  towns: readonly string[];
}

/** Groups of two or more towns whose mending house (or store) is the same room. */
export function interiorClones(): CloneGroup[] {
  const out: CloneGroup[] = [];
  for (const room of ['mending-house', 'store'] as const) {
    const by = new Map<string, string[]>();
    for (const [id, src] of regionSources()) {
      if (src.kind !== 'interior' || !id.endsWith(`-${room}`)) continue;
      const fp = roomFingerprint(src);
      by.set(fp, [...(by.get(fp) ?? []), id.slice(0, -room.length - 1)]);
    }
    for (const list of by.values()) if (list.length > 1) out.push({ room, towns: list.sort() });
  }
  return out;
}

/** How many towns share a room with another town. */
export const cloneCount = (groups: readonly CloneGroup[]): number =>
  groups.reduce((n, g) => n + g.towns.length, 0);

// ---- 1b. Town templates ---------------------------------------------------------------------

/** Where a thing sits in a 3 × 3 grid over the map: `top-centre`, `middle-left`… */
export function zoneOf(a: CompiledArea, x: number, y: number): string {
  const col = ['left', 'centre', 'right'][Math.min(2, Math.floor((x * 3) / a.width))];
  const row = ['top', 'middle', 'bottom'][Math.min(2, Math.floor((y * 3) / a.height))];
  return `${row}-${col}`;
}

/** The zone of the town's hall door (a warp into a `hall` area), or `none`. */
export function hallZone(a: CompiledArea): string {
  const all = allAreas();
  const door = a.warps.find((w) => all.get(w.to.areaId as AreaId)?.meta.kind === 'hall');
  return door ? zoneOf(a, door.x, door.y) : 'none';
}

/** Share of a line's tiles that must be open ground for it to count as a road band. */
export const BAND_SHARE = 0.9;

/**
 * Full-length road bands through the middle half of the map: `h` (a row of open ground across
 * at least 90% of the width), `v` (a column down the height), `hv` (both) or `none`.
 */
export function roadBand(a: CompiledArea): 'h' | 'v' | 'hv' | 'none' {
  const open = (x: number, y: number) => layoutClass(a, y * a.width + x) === '.';
  let h = false;
  for (let y = Math.floor(a.height / 4); y < Math.ceil((a.height * 3) / 4) && !h; y++) {
    let n = 0;
    for (let x = 0; x < a.width; x++) if (open(x, y)) n++;
    h = n >= a.width * BAND_SHARE;
  }
  let v = false;
  for (let x = Math.floor(a.width / 4); x < Math.ceil((a.width * 3) / 4) && !v; x++) {
    let n = 0;
    for (let y = 0; y < a.height; y++) if (open(x, y)) n++;
    v = n >= a.height * BAND_SHARE;
  }
  return h && v ? 'hv' : h ? 'h' : v ? 'v' : 'none';
}

/** A town's plan in two features: where its hall stands and its road band. */
export const townTemplate = (a: CompiledArea): string => `hall ${hallZone(a)} · road ${roadBand(a)}`;

/** At most this many towns may share one template. */
export const TEMPLATE_SHARE_MAX = 3;

export interface TemplateGroup {
  template: string;
  towns: readonly string[];
}

/** Every template with its towns, most used first. */
export function townTemplates(list: readonly CompiledArea[] = towns()): TemplateGroup[] {
  const by = new Map<string, string[]>();
  for (const t of list) {
    const k = townTemplate(t);
    by.set(k, [...(by.get(k) ?? []), t.meta.id as string]);
  }
  return [...by]
    .map(([template, ts]) => ({ template, towns: ts.sort() }))
    .sort((x, y) => y.towns.length - x.towns.length);
}

/** Towns in a template shared by more than `TEMPLATE_SHARE_MAX` towns. */
export function overusedTemplates(list?: readonly CompiledArea[]): TemplateGroup[] {
  return townTemplates(list).filter((g) => g.towns.length > TEMPLATE_SHARE_MAX);
}

/** The regions' gate villages (each region's `hubArea`). */
export function gateVillages(): CompiledArea[] {
  const ids = new Set([...regionPacks().values()].map((p) => p.def.hubArea as string));
  return towns().filter((t) => ids.has(t.meta.id as string));
}

/**
 * Gate villages are held to a stricter bar (the regions' first impression; the audit of
 * 2026-12-09 found the eight built on one template).
 */
export const GATE_SIMILARITY_MAX = 0.4;

export function similarGateVillages(): SimilarPair[] {
  return townPairs(gateVillages()).filter((p) => p.score > GATE_SIMILARITY_MAX);
}

/** Towns with a hall whose hall door sits in the top third of the map. */
export function hallsAtTop(list: readonly CompiledArea[] = towns()): string[] {
  return list
    .filter((t) => hallZone(t).startsWith('top-'))
    .map((t) => t.meta.id as string)
    .sort();
}

// ---- 5. Reachable doors ---------------------------------------------------------------------

const allSourceMods = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/hub/world/*.area.ts', '../../../content/regions/*/world/*.area.ts'],
  { eager: true },
);

let placedCache: Map<AreaId, CompiledArea> | undefined;

/**
 * Every area as the game lays it out: authored objects plus the placed region trainers and
 * championship staff (`withCampaignPlacements`), so a trainer standing in a doorway counts.
 */
export function placedAreas(): ReadonlyMap<AreaId, CompiledArea> {
  if (placedCache) return placedCache;
  const sources = new Map<string, AreaSource>();
  for (const m of Object.values(allSourceMods)) sources.set(m.AREA.id, m.AREA);
  const out = new Map<AreaId, CompiledArea>();
  for (const [id, src] of withCampaignPlacements(sources)) {
    const { area } = compileArea(src);
    if (area) out.set(id as AreaId, area);
  }
  placedCache = out;
  return out;
}

const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig', 'dive']);

export interface BlockedDoor {
  area: string;
  /** What is cut off: `warp <id>`, `gate <id>`, `arrival <id>` or `giver <npc>`. */
  what: string;
  x: number;
  y: number;
}

/**
 * Doors and people the player cannot get to once every sign, NPC and trainer stands in place
 * (track TOWNLIFE-CORE, after Highbough Hall's door was boxed in by its sign and a trainer):
 *
 * - in every town and route, each warp (hall, service and house doors, stairs) and gate must be
 *   reached from the region's gate village (all travel capabilities held);
 * - arriving through a warp must not leave the player boxed in: from its arrival tile, the area
 *   must lead somewhere else (another warp or gate, or a map edge);
 * - every quest giver (in a town, route or interior) must have a reached tile beside it.
 */
export function blockedDoors(areas: ReadonlyMap<AreaId, CompiledArea> = placedAreas()): BlockedDoor[] {
  const out: BlockedDoor[] = [];
  for (const pack of regionPacks().values()) {
    const region = pack.id as string;
    const hub = areas.get(pack.def.hubArea as AreaId);
    if (!hub) continue;
    const reached = floodFill(
      { areaId: hub.meta.id as AreaId, x: hub.spawn.x, y: hub.spawn.y },
      areas,
      ALL_CAPS,
      (a) => a.meta.regionId === region,
    );
    const has = (a: CompiledArea, x: number, y: number) =>
      reached.get(a.meta.id as AreaId)?.has(y * a.width + x) ?? false;
    const beside = (a: CompiledArea, x: number, y: number) =>
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => has(a, x + (dx as number), y + (dy as number)));
    for (const a of areas.values()) {
      if (a.meta.regionId !== region || (a.meta.kind !== 'town' && a.meta.kind !== 'route')) continue;
      const id = a.meta.id as string;
      for (const w of a.warps) {
        if (!has(a, w.x, w.y)) out.push({ area: id, what: `warp ${w.id}`, x: w.x, y: w.y });
        const arrival = { x: w.x + DIR_DELTA[w.exit].dx, y: w.y + DIR_DELTA[w.exit].dy };
        if (!leadsOn(a, arrival, w.id, areas))
          out.push({ area: id, what: `arrival ${w.id}`, x: arrival.x, y: arrival.y });
      }
      for (const g of a.gates) {
        const [gx, gy, gw, gh] = g.rect;
        let ok = false;
        for (let y = gy; y < gy + gh && !ok; y++)
          for (let x = gx; x < gx + gw && !ok; x++) ok = has(a, x, y) || beside(a, x, y);
        if (!ok) out.push({ area: id, what: `gate ${g.id}`, x: gx, y: gy });
      }
    }
    for (const t of gameTriggers()) {
      if (t.on !== 'interact' || t.region !== region || !startsQuest(t) || !t.areaId || !t.target) continue;
      const a = areas.get(t.areaId as AreaId);
      const o = a?.objects.find((x) => x.kind === 'npc' && x.id === t.target);
      if (!a || !o || (o.kind === 'npc' && o.when !== undefined)) continue;
      if (!beside(a, o.x, o.y)) out.push({ area: t.areaId, what: `giver ${t.target}`, x: o.x, y: o.y });
    }
  }
  return out.sort((x, y) => (x.area < y.area ? -1 : x.area > y.area ? 1 : x.what < y.what ? -1 : 1));
}

/**
 * Whether a player arriving on `at` can get anywhere: within the area alone, they reach another
 * warp or a gate, or a map edge (a seam), or the area's spawn.
 */
function leadsOn(
  a: CompiledArea,
  at: { x: number; y: number },
  via: string,
  areas: ReadonlyMap<AreaId, CompiledArea>,
): boolean {
  if (at.x < 0 || at.y < 0 || at.x >= a.width || at.y >= a.height) return false;
  const set =
    floodFill(
      { areaId: a.meta.id as AreaId, x: at.x, y: at.y },
      areas,
      ALL_CAPS,
      (b) => b.meta.id === a.meta.id,
    ).get(a.meta.id as AreaId) ?? new Set<number>();
  const hit = (x: number, y: number) => set.has(y * a.width + x);
  if (hit(a.spawn.x, a.spawn.y)) return true;
  if (a.warps.some((w) => w.id !== via && hit(w.x, w.y))) return true;
  if (a.gates.some((g) => hit(g.rect[0], g.rect[1]))) return true;
  for (const i of set) {
    const x = i % a.width;
    const y = Math.floor(i / a.width);
    if (x === 0 || y === 0 || x === a.width - 1 || y === a.height - 1) return true;
  }
  return false;
}
