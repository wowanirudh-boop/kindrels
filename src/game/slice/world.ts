/**
 * What the playable slice adds to the T21 areas (track I4): the campus healer and two route
 * trainers, with their scripts. The region lanes own `content/regions/` and the trainer track
 * owns real trainers, so these placements live here and are laid over the compiled area
 * sources at load time (`withSlicePlacements`). PLACEHOLDER: names, lines and teams are
 * functional stand-ins until the trainer and story tracks place the real ones.
 */

import type { AreaObjectSource } from '../../contracts/area';
import type { AreaId, FamilyId, FlagId, RegionId, TrainerId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import type { Direction } from '../../engine/world/format';
import { trainerDefeatedFlag } from '../../engine/world/travel';
import { hasRegionTrainers } from '../campaign/regions';

type AreaSourceLike = { objects?: readonly AreaObjectSource[] };

/** Set once the first partner is chosen (the Tidewater arrival's offer). */
export const STARTER_FLAG = 'slice-starter-chosen';

/**
 * The first line of every trainer's challenge (track FIX3a; playtest speedrun-f: talking to a
 * route trainer started a battle with no warning). The trainer's own intro follows it.
 */
export const CHALLENGE_LINE = 'Hey, you! Let’s battle!';

/** The script command a healer runs (registered by the slice on the script engine). */
export const HEAL_COMMAND = 'slice.heal';

/** A healer: where they stand and where a beaten player wakes up beside them. */
export interface HealerSpot {
  id: string;
  areaId: AreaId;
  x: number;
  y: number;
  facing: Direction;
  name: string;
  /** Where the player is put after a loss (a free tile next to the healer). */
  wake: { x: number; y: number; facing: Direction };
}

/**
 * The campus medic. Stiltmoor's healer, who stood on the boardwalk, moved into Stiltmoor's
 * mending house with the other region healers (track WD-CORE, owner direction v0.62).
 */
export const SLICE_HEALERS: readonly HealerSpot[] = [
  {
    id: 'slice-campus-medic',
    areaId: 'campus' as AreaId,
    x: 15,
    y: 16,
    facing: 'right',
    name: 'Campus healer',
    wake: { x: 16, y: 16, facing: 'left' },
  },
];

/** The healer a beaten player returns to: the one in their respawn area, else the campus medic. */
export function healerFor(areaId: AreaId | string | undefined): HealerSpot {
  return SLICE_HEALERS.find((h) => h.areaId === areaId) ?? (SLICE_HEALERS[0] as HealerSpot);
}

interface TrainerSpot {
  def: TrainerDef;
  areaId: AreaId;
  x: number;
  y: number;
  facing: Direction;
}

const region: RegionId = 'tidewater';
const trainer = (
  id: string,
  name: string,
  title: string,
  families: string[],
  intro: string,
  defeat: string,
  rel: readonly [number, number],
): TrainerDef => ({
  id: id as TrainerId,
  name,
  title,
  role: 'route',
  regionId: region,
  relLevel: rel,
  storyPos: 0,
  aiProfile: 'adaptive',
  team: { members: families.map((f) => ({ familyId: f as FamilyId })) },
  format: 'singles',
  intro: [intro],
  defeat: [defeat],
});

/**
 * The stand-in trainers (Wren, Pell) step aside once Tidewater has its own T24 trainers
 * (track I6: the region loader places those from content).
 */
export const STANDIN_TRAINERS_ACTIVE = !hasRegionTrainers('tidewater');

const STANDIN_SPOTS: readonly TrainerSpot[] = [
  {
    def: trainer(
      'slice-sparring-wren',
      'Wren',
      'Sparring student',
      ['nutgrub'],
      'You just got your first Kindrel? Let us spar. Losing costs you the prize, so mind your marks.',
      'Good match. The prize is yours.',
      [40, 80],
    ),
    areaId: 'campus' as AreaId,
    x: 28,
    y: 9,
    facing: 'left',
  },
  {
    def: trainer(
      'slice-angler-pell',
      'Pell',
      'Delta angler',
      ['puffwick', 'raggard'],
      'The delta toughens a Kindrel. Show me yours.',
      'You read the water well.',
      [80, 140],
    ),
    areaId: 'stiltmoor' as AreaId,
    x: 30,
    y: 14,
    facing: 'down',
  },
];

const TRAINER_SPOTS: readonly TrainerSpot[] = STANDIN_TRAINERS_ACTIVE ? STANDIN_SPOTS : [];

export const SLICE_TRAINERS: readonly TrainerDef[] = TRAINER_SPOTS.map((t) => t.def);

/** Shapes of the script engine's interact trigger (kept local; the engine takes them as they are). */
export interface SliceTrigger {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: RegionId | 'hub';
  script: readonly { cmd: string; [k: string]: unknown }[];
}

type Cmd = { cmd: string; [k: string]: unknown };
const say = (speaker: string, line: string): Cmd => ({ cmd: 'say', speaker, lines: [line] });
/** An `if` command (shorthand properties, as the hub scripts build it). */
function ifCmd(when: string, then: readonly Cmd[], otherwise: readonly Cmd[]): Cmd {
  return { cmd: 'if', when, then, else: otherwise };
}

function trainerTrigger(t: TrainerSpot): SliceTrigger {
  const speaker = `${t.def.title} ${t.def.name}`;
  const beaten = trainerDefeatedFlag(t.def.id) as FlagId;
  return {
    id: `slice-trainer-${t.def.id}`,
    on: 'interact',
    areaId: t.areaId,
    target: t.def.id,
    region: t.areaId === 'campus' ? 'hub' : region,
    script: [
      ifCmd(
        beaten,
        [say(speaker, 'You beat me fair. Heal up with items from your bag if you need to.')],
        [
          // No battle before a partner has chosen the player (story bible §3).
          ifCmd(
            STARTER_FLAG,
            [
              // One challenge box (BATTLE-INTRO): the trainer's own intro, the shout only without one.
              { cmd: 'say', speaker, lines: [t.def.intro.join(' ').trim() || CHALLENGE_LINE] },
              {
                cmd: 'battle',
                trainer: t.def.id,
                kind: 'trainer',
                format: 'singles',
                win: [say(speaker, t.def.defeat.join(' '))],
                lose: [say(speaker, 'Better luck next time.')],
              },
            ],
            [say(speaker, 'No partner yet? Come back once a Kindrel has chosen you, and we can spar.')],
          ),
        ],
      ),
    ],
  };
}

function healerTrigger(h: HealerSpot): SliceTrigger {
  return {
    id: `slice-healer-${h.id}`,
    on: 'interact',
    areaId: h.areaId,
    target: h.id,
    region: h.areaId === 'campus' ? 'hub' : region,
    script: [
      say(h.name, 'Hello! Tired Kindrels? Let me look after them.'),
      { cmd: HEAL_COMMAND },
      { cmd: 'setRespawn', area: h.areaId },
      say(h.name, 'All better! If a battle goes badly, you’ll wake up here.'),
    ],
  };
}

export const SLICE_TRIGGERS: readonly SliceTrigger[] = [
  ...SLICE_HEALERS.map(healerTrigger),
  ...TRAINER_SPOTS.map(trainerTrigger),
];

/** The NPC objects the slice stands in the areas. */
export function slicePlacements(): Map<
  string,
  { kind: 'npc'; id: string; x: number; y: number; facing: Direction }[]
> {
  const out = new Map<string, { kind: 'npc'; id: string; x: number; y: number; facing: Direction }[]>();
  const add = (areaId: string, id: string, x: number, y: number, facing: Direction) => {
    const list = out.get(areaId) ?? [];
    list.push({ kind: 'npc', id, x, y, facing });
    out.set(areaId, list);
  };
  for (const h of SLICE_HEALERS) add(h.areaId, h.id, h.x, h.y, h.facing);
  for (const t of TRAINER_SPOTS) add(t.areaId, t.def.id, t.x, t.y, t.facing);
  return out;
}

/** The area sources with the slice's NPCs added (sources are not changed in place). */
export function withSlicePlacements<S extends AreaSourceLike>(sources: Map<string, S>): Map<string, S> {
  const extra = slicePlacements();
  const out = new Map<string, S>();
  for (const [id, src] of sources) {
    const add = extra.get(id);
    out.set(id, add ? { ...src, objects: [...(src.objects ?? []), ...add] } : src);
  }
  return out;
}
