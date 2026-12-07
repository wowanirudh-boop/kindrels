/**
 * The regional championship in the game (track I6): a registrar at each region's venue and the
 * `campaign.championship { region }` command it runs. The state machine glue is headless, in
 * `./championshipRun.ts`; this module only places the registrar and wires the command to the
 * world systems (battles, dialogue, saves, region completion).
 *
 * The registrar's tile is computed from the venue's area source, not authored: the nearest
 * open tile to the area's spawn (see `registrarTile`).
 */
import type { RegionId } from '../../contracts/ids';
import {
  type AreaSource,
  type CompiledArea,
  compileArea,
  inRect,
  TILE_FLAGS,
} from '../../engine/world/format';
import { STARTER_FLAG } from '../slice/world';
import { talkToRegistrar } from './championshipRun';
import type { CampaignDeps } from './play';
import { regionPacks } from './regions';
import type { CampaignTrigger, NpcObject } from './trainers';

/** The command the registrar's trigger runs. */
export const CHAMPIONSHIP_COMMAND = 'campaign.championship';

/** The registrar's NPC id at a region's venue. */
export function registrarId(regionId: RegionId | string): string {
  return `${regionId}-championship-registrar`;
}

const REGISTRAR_SPEAKER = 'Registrar';

type Cmd = { cmd: string; [k: string]: unknown };
const ifCmd = (when: string, then: readonly Cmd[], otherwise: readonly Cmd[]): Cmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
const NO_PARTNER = 'No partner yet? The championship is for trainers with Kindrels.';

/** Every region with a venue (the registrar stands there whether or not the field is ready). */
function venues(): { region: RegionId; areaId: string }[] {
  return [...regionPacks().values()]
    .filter((p) => typeof p.def.venueArea === 'string' && p.def.venueArea !== '')
    .map((p) => ({ region: p.id, areaId: p.def.venueArea as string }));
}

/** Extra triggers (the registrar at each venue). */
export function championshipTriggers(): CampaignTrigger[] {
  return venues().map(({ region, areaId }) => ({
    id: `campaign-championship-${region}`,
    on: 'interact',
    areaId,
    target: registrarId(region),
    region,
    script: [
      ifCmd(
        STARTER_FLAG,
        [{ cmd: CHAMPIONSHIP_COMMAND, region }],
        [{ cmd: 'say', speaker: REGISTRAR_SPEAKER, lines: [NO_PARTNER] }],
      ),
    ],
  }));
}

/** Tile flags a registrar may not stand on (everything but `NO_RUN`). */
const BAD_FLAGS = Object.values(TILE_FLAGS).reduce((m, f) => m | f, 0) & ~TILE_FLAGS.NO_RUN;

const STEPS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
] as const;

/**
 * A free tile near the spawn for an NPC, deterministic for the area: found by a breadth-first
 * walk from the spawn over plain tiles at the spawn's elevation, the first tile at least two
 * steps away whose whole 3×3 neighbourhood is plain and at that elevation (so the NPC never
 * closes a path), off the area's border, with no warp, gate, habitat zone or object on or next
 * to it. Undefined when the area has none.
 */
export function registrarTile(
  area: CompiledArea,
  extraObjects: readonly { x: number; y: number }[] = [],
  /**
   * Loose: the walk also crosses water (the region's travel items reach it), habitat zones may
   * cover the tile (encounter tiles never do: `plain`), and only the tile itself must be plain
   * and clear, with at least three of its four neighbours plain and free, so a path past it
   * stays open (track I6: trainers placed by area only, in areas with no fully open 3×3 patch,
   * such as the Fjord Isles' sounds).
   */
  loose = false,
): { x: number; y: number; facing: NpcObject['facing'] } | undefined {
  const { width: w, height: h, spawn } = area;
  const idx = (x: number, y: number) => y * w + x;
  const level = area.elevation[idx(spawn.x, spawn.y)] ?? 0;
  const taken = new Set<number>([...area.objects, ...extraObjects].map((o) => idx(o.x, o.y)));
  const warps = new Set(area.warps.map((o) => idx(o.x, o.y)));
  const plain = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < w &&
    y < h &&
    ((area.flags[idx(x, y)] ?? 0) & BAD_FLAGS) === 0 &&
    (area.elevation[idx(x, y)] ?? 0) === level;
  const clear = (x: number, y: number) =>
    !taken.has(idx(x, y)) &&
    !warps.has(idx(x, y)) &&
    !area.gates.some((g) => inRect(g.rect, x, y)) &&
    (loose || !area.habitats.some((z) => inRect(z.rect, x, y)));
  const walkable = (x: number, y: number) =>
    loose
      ? x >= 0 && y >= 0 && x < w && y < h && ((area.flags[idx(x, y)] ?? 0) & TILE_FLAGS.SOLID) === 0
      : plain(x, y);
  const fits = (x: number, y: number) => {
    if (x < 1 || y < 1 || x > w - 2 || y > h - 2) return false;
    if (Math.abs(x - spawn.x) + Math.abs(y - spawn.y) < 2) return false;
    if (loose) {
      if (!plain(x, y) || !clear(x, y)) return false;
      const open = STEPS.filter(([dx, dy]) => plain(x + dx, y + dy) && !taken.has(idx(x + dx, y + dy)));
      return open.length >= 3;
    }
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) if (!plain(x + dx, y + dy) || !clear(x + dx, y + dy)) return false;
    return true;
  };
  const seen = new Set<number>([idx(spawn.x, spawn.y)]);
  const queue: [number, number][] = [[spawn.x, spawn.y]];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i] as [number, number];
    if (fits(x, y)) {
      const dx = spawn.x - x;
      const dy = spawn.y - y;
      const facing = Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : dx < 0 ? 'left' : 'right';
      return { x, y, facing };
    }
    for (const [sx, sy] of STEPS) {
      const nx = x + sx;
      const ny = y + sy;
      if (!walkable(nx, ny) || seen.has(idx(nx, ny)) || taken.has(idx(nx, ny))) continue;
      seen.add(idx(nx, ny));
      queue.push([nx, ny]);
    }
  }
  return undefined;
}

export const isAreaSource = (x: unknown): x is AreaSource =>
  typeof x === 'object' && x !== null && Array.isArray((x as AreaSource).ground) && 'legend' in x;

/**
 * The registrar NPC by venue area, placed on the venue's own area source. `taken` lists other
 * NPCs laid over the areas (the region trainers), which the registrar avoids too.
 */
export function championshipPlacements(
  sources: ReadonlyMap<string, unknown>,
  taken: ReadonlyMap<string, readonly { x: number; y: number }[]> = new Map(),
): Map<string, NpcObject[]> {
  const out = new Map<string, NpcObject[]>();
  for (const { region, areaId } of venues()) {
    const src = sources.get(areaId);
    if (!isAreaSource(src)) continue;
    const area = compileArea(src).area;
    if (!area) continue;
    const tile = registrarTile(area, taken.get(areaId) ?? []);
    if (!tile) continue;
    out.set(areaId, [...(out.get(areaId) ?? []), { kind: 'npc', id: registrarId(region), ...tile }]);
  }
  return out;
}

/** Registers the championship's command (`campaign.championship { region }`). */
export function registerChampionship(d: CampaignDeps): void {
  const { game, systems: s, ui } = d;
  s.scripts.registerCommand(CHAMPIONSHIP_COMMAND, async (c) => {
    const region = String(c.region) as RegionId;
    await talkToRegistrar(
      {
        game,
        say: (speaker, lines) => ui.say(speaker, lines),
        choose: (speaker, lines, options) => ui.choose(speaker, lines, options),
        battle: (id, kind, format) => s.trainerBattle(id, kind, format),
        save: () => {
          s.requestSave();
        },
        complete: (r) => s.onChampionshipComplete(r),
      },
      region,
    );
  });
}
