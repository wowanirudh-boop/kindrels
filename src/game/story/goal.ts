/**
 * The current goal (track STORY1): one short line the player can always see (the HUD's goal
 * pill) or recall (the menu), worked out from the save each time it is asked. Pure, so it is
 * tested without the game (tests/sim/story/goal.test.ts).
 *
 * The goal follows the game's spine, first match wins:
 *
 * 1. chapter 0's opening not played: talk to Professor Ashdown;
 * 2. no expedition under way: book a trip at the travel desk;
 * 3. an expedition, the player still on campus: go through that region's gate;
 * 4. in the region with no partner yet: the region's guide in its first town offers three
 *    (owner direction v0.63: the campus gives no Kindrel);
 * 6. a hall not yet won: win the next hall's crest (halls are taken in order);
 * 7. every crest won: enter the championship at the region's venue;
 * 8. the championship won: finish the region's story, else head back to campus.
 *
 * The region's story objective (the story's own "next" table, `nextObjective`) rides along as a
 * second line, so the story and the halls can both be followed.
 */
import { type FlagId, REGION_IDS, type RegionId, STANDARD_REGION_IDS } from '../../contracts/ids';
import type { ObjectiveDef } from '../../contracts/story';
import type { FlagState, WorldState } from '../../contracts/world';
import { nextObjective } from '../../engine/story/objectives';
import { championshipFlag, regionStatus } from '../../engine/world/travel/regions';
import type { Guidance } from '../../engine/world/traversal/route';

/** The flag chapter 0 sets at its end (content/story/hub/chapter0.ts). */
const CHAPTER_0_DONE = 'hub-chapter-0-done';

export interface Goal {
  /** A stable id for the goal's kind (changes when the goal changes kind). */
  key: string;
  /** The goal: one short sentence. */
  text: string;
  /** The story's own next step, or a helpful detail; may be absent. */
  detail?: string;
  /** An open side quest's current step (track NPC-CORE); may be absent. */
  side?: string;
  /** Where to go, when it is a place the HUD can point to (a campus spot, a hall, a venue). */
  target?: Target;
}

/** A place the goal points to: a tile, or a whole area (a hall with no master placed). */
export interface Target {
  areaId: string;
  x?: number;
  y?: number;
  /** Who or what stands at the tile, e.g. "Nell Garrow" (the way line ends "to …"). */
  label?: string;
}

/** A tile in an area. */
export interface Spot {
  areaId: string;
  x: number;
  y: number;
}

export interface GoalState {
  flags: FlagState;
  world: WorldState;
  hasPartner: boolean;
  /** The region of the area the player stands in ('hub' on campus). */
  here: RegionId | 'hub' | undefined;
  /**
   * The area the player stands in (track FIX-GUIDANCE; speedrun-terrace: "head to Mistcloister"
   * stayed up after the player got there). Optional: without it the story step reads as before.
   */
  areaId?: string;
}

/** What the goal reads from the game's data; injected so the goal stays pure. */
export interface GoalData {
  regionName(id: RegionId): string;
  /** The campus gate to a region, e.g. "Tidewater gate"; undefined when unknown. */
  gateTo(id: RegionId): string | undefined;
  /** Where that gate stands, e.g. "at the east end of the main path". */
  gateWhere?(id: RegionId): string | undefined;
  /** The gate's tile, for the HUD's pointer. */
  gateSpot?(id: RegionId): Spot | undefined;
  /** A campus place's tile: the travel desk, Professor Ashdown. */
  spot?(name: 'desk' | 'ashdown'): Spot | undefined;
  areaName(id: string): string | undefined;
  /** The region's halls in story order, with the area each stands in. */
  halls(id: RegionId, flags: FlagState): readonly { id: string; areaId: string; won: boolean }[];
  /**
   * A hall's readiness line (track FIX-GUIDANCE): the master's main type, the recommended level and
   * the player's eligible count. Optional: no readiness line without it.
   */
  hallReadiness?(hallId: string): string | undefined;
  /** Where a hall's master stands (track FIX3a: the goal line points inside the region too). */
  hallSpot?(hallId: string): Target | undefined;
  venue(id: RegionId): string | undefined;
  objectives(id: RegionId): readonly ObjectiveDef[];
  /**
   * The region's side quests (track NPC-CORE): the quest log's stages. A started, unfinished one
   * shows its current stage as a side goal. Optional: no side goals without it.
   */
  sideQuests?(id: RegionId): readonly SideQuestInfo[];
}

/** A side quest as the goal reads it: its id (the `world.quests` key), title and stage labels. */
export interface SideQuestInfo {
  id: string;
  title: string;
  stages: readonly { label: string }[];
}

/** The current stage of the region's first open side quest, as a line, or undefined. */
export function sideQuestStep(s: GoalState, d: GoalData, region: RegionId): string | undefined {
  for (const q of d.sideQuests?.(region) ?? []) {
    const stage = ((s.world.quests ?? {}) as Record<string, number | undefined>)[q.id];
    if (stage === undefined || stage >= q.stages.length) continue;
    const label = q.stages[stage]?.label;
    if (label) return label;
  }
  return undefined;
}

/** A region's story objective as a short line, or undefined. */
export function storyStep(s: GoalState, d: GoalData, region: RegionId): string | undefined {
  const o = nextObjective(d.objectives(region), s.flags, region);
  if (!o || /\.(championship|handoff)$/.test(o.text)) return undefined;
  const where = o.at ? d.areaName(o.at) : undefined;
  if (!where) return undefined;
  // Already there: the step is to look around, not to travel (track FIX-GUIDANCE).
  if (s.areaId !== undefined && s.areaId === o.at) return `you are in ${where}: talk to the people here.`;
  return /\.arrive$/.test(o.text) ? `arrive in ${where}.` : `head to ${where}.`;
}

function completeCount(world: WorldState): number {
  return REGION_IDS.filter((id) => regionStatus(world, id) === 'complete').length;
}

/** The goal with its target, when there is one. */
function at(goal: Goal, target: Target | undefined): Goal {
  return target ? { ...goal, target } : goal;
}

const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'] as const;
const WORDS = [
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west',
  'north',
  'north-east',
] as const;

/**
 * Which way to walk from `from` to `to` in the same area, as an arrow and words ("↗ 6 steps
 * north-east"), "Right here" when adjacent, or null in another area.
 */
export function pointer(from: Spot, to: Target): string | null {
  if (from.areaId !== to.areaId || to.x === undefined || to.y === undefined) return null;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.abs(dx) + Math.abs(dy);
  if (steps <= 1) return 'Right here';
  // Screen y grows downwards; 0 = east, counting clockwise in eighths.
  const i = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
  return `${ARROWS[i]} ${steps} steps ${WORDS[i]}`;
}

/** The goal for this save. */
export function currentGoal(s: GoalState, d: GoalData): Goal {
  const { flags, world } = s;
  if (flags[CHAPTER_0_DONE as FlagId] !== true && !s.hasPartner)
    return at({ key: 'intro', text: 'Talk to Professor Ashdown.' }, d.spot?.('ashdown'));

  const active = world.activeRegion;
  if (!active) {
    const done = completeCount(world);
    if (done === 0)
      return at(
        {
          key: 'first-trip',
          text: 'Book your first trip at the travel desk.',
          detail: s.hasPartner
            ? 'The desk is at the top of the plaza, north of the green.'
            : 'Your first Kindrel partner waits in the region you pick.',
        },
        d.spot?.('desk'),
      );
    if (done >= REGION_IDS.length)
      return { key: 'all-done', text: 'Every region is complete. The Atlas board has more.' };
    const standardLeft = STANDARD_REGION_IDS.filter((id) => regionStatus(world, id) !== 'complete').length;
    return at(
      {
        key: `next-trip-${done}`,
        text: 'Book your next trip at the travel desk.',
        detail:
          standardLeft > 0
            ? `${done} of ${STANDARD_REGION_IDS.length} open regions complete.`
            : `${done} of ${REGION_IDS.length} regions complete.`,
      },
      d.spot?.('desk'),
    );
  }

  const name = d.regionName(active);
  if (s.here === 'hub' || s.here === undefined) {
    const gate = d.gateTo(active);
    const where = d.gateWhere?.(active);
    const detail = s.hasPartner
      ? gate && where
        ? `The ${gate} is ${where}.`
        : undefined
      : 'Your first Kindrel partner waits there.';
    return at(
      {
        key: `go-${active}`,
        text: gate ? `Go through the ${gate} to the ${name}.` : `Travel to the ${name}.`,
        ...(detail ? { detail } : {}),
      },
      d.gateSpot?.(active),
    );
  }

  if (!s.hasPartner)
    return {
      key: `partner-${active}`,
      text: 'Meet the guide in the region’s first town. Your partner waits.',
    };

  // The hall or championship is the main goal; the story's next step rides along as a labelled
  // side goal (FIX2; playtests: "Story: head to …" read as a second, contradicting goal).
  const step = storyStep(s, d, active);
  // A side quest rides along where the story has nothing to add (track NPC-CORE).
  const quest = sideQuestStep(s, d, active);
  const side = quest ? `Side goal (quest): ${quest}` : undefined;
  const story = step ? `Side goal (story): ${step}` : side;
  const withSide = (g: Goal): Goal => (side ? { ...g, side } : g);
  const halls = d.halls(active, flags);
  const next = halls.find((h) => !h.won);
  if (next) {
    const won = halls.filter((h) => h.won).length;
    const where = d.areaName(next.areaId) ?? 'the next hall';
    const ready = d.hallReadiness?.(next.id);
    const more =
      story ??
      `Crests: ${won} of ${halls.length}. Halls are taken in order; a hall's master gives its crest, its other trainers are optional.`;
    return withSide(
      at(
        {
          key: `hall-${next.id}`,
          text: `Win the crest at ${where}.`,
          detail: ready ? `${ready} ${more}` : more,
        },
        d.hallSpot?.(next.id) ?? { areaId: next.areaId },
      ),
    );
  }
  if (flags[championshipFlag(active)] !== true) {
    const venue = d.venue(active);
    const where = venue ? (d.areaName(venue) ?? 'the venue') : 'the venue';
    return withSide(
      at(
        {
          key: `championship-${active}`,
          text: `Enter the ${name} championship at ${where}.`,
          ...(story ? { detail: story } : {}),
        },
        venue ? { areaId: venue } : undefined,
      ),
    );
  }
  if (step)
    return withSide({
      key: `story-${active}`,
      text: `Finish the story: ${step}`,
      ...(side ? { detail: side } : {}),
    });
  return withSide({
    key: `return-${active}`,
    text: 'Head back to campus. The travel desk books your next trip.',
    ...(side ? { detail: side } : {}),
  });
}

/** The compass words for the way from `from` to (x, y), or null when it is the same tile. */
function bearing(from: Spot, x: number, y: number): { arrow: string; word: string } | null {
  const dx = x - from.x;
  const dy = y - from.y;
  if (dx === 0 && dy === 0) return null;
  const i = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
  return { arrow: ARROWS[i] as string, word: WORDS[i] as string };
}

/**
 * "↑ 9 steps north" (real steps, the bearing as the crow flies), or "Right here". `shown`, when
 * given, is the number shown instead (the steps left to the destination, FIX-PROGRESS), while the
 * bearing still points at (x, y), the next exit; standing on that exit shows the count alone.
 */
function leg(from: Spot, x: number, y: number, steps: number, shown?: number): string {
  const b = bearing(from, x, y);
  const n = shown ?? steps;
  if (n <= 1) return 'Right here';
  if (!b) return steps <= 1 && shown !== undefined ? `${n} steps` : 'Right here';
  if (steps <= 1 && shown === undefined) return 'Right here';
  return `${b.arrow} ${n} steps ${b.word}`;
}

/**
 * The goal's way line from a walking route (track FIX3a): steps and a compass direction to the
 * next door or area exit on the way, and what it leads to; or, when a travel item must be
 * fetched first, the way to that item. `name` gives an area's or an item's display name.
 */
export function wayFrom(
  here: Spot,
  target: Target,
  g: Guidance,
  name: { area(id: string): string | undefined; item(id: string): string },
  /** The steps left to the destination, shown in place of the steps to the next exit. */
  total?: number,
): string {
  const route = g.route;
  const dest = g.kind === 'item' ? g.at : target;
  let text: string;
  if (route.exit) {
    const e = route.exit;
    const toName = name.area(e.toAreaId);
    const into =
      e.toAreaId === dest.areaId && e.kind === 'door'
        ? `to the door of ${toName ?? 'it'}`
        : toName
          ? `toward ${toName}`
          : 'to the exit';
    text = `${leg(here, e.x, e.y, e.steps, total)}, ${into}`;
  } else {
    const x = dest.x ?? route.end.x;
    const y = dest.y ?? route.end.y;
    const label = g.kind === 'route' ? target.label : undefined;
    const l = leg(here, x, y, route.steps);
    text = label && l !== 'Right here' ? `${l}, to ${label}` : l;
  }
  if (g.kind !== 'item') return text;
  // Where the item lies, so walking away from the goal to fetch it makes sense (FIX-PROGRESS;
  // speedrun-canopy bug B: the count rose as the player walked toward the hall).
  const where = name.area(g.at.areaId);
  return `First take the ${name.item(g.itemId)}${where ? ` in ${where}` : ''}: ${text}`;
}
