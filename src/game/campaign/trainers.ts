/**
 * Every region's trainers in the world (track I6): T24's placements become NPC objects laid
 * over the compiled areas, and each placed trainer gets an interact trigger, as the slice does
 * for its stand-ins (`../slice/world.ts`).
 *
 * - Route, town, faction and hall trainers battle once (`trainer` battles); a beaten trainer
 *   stays beaten (`trainer-<id>-defeated`).
 * - A hall master runs `campaign.hall { hall }`, which the game registers
 *   (`./halls.ts`): it checks the hall order and the hall party, battles (`hall` kind) and
 *   awards the crest.
 * - No battle starts before a partner has chosen the player (story bible §3).
 * - Sight lines: every placed trainer but a hall master challenges a player who steps into
 *   its line of sight (`sight` triggers, `campaignSightTriggers`): straight ahead in its
 *   authored facing, up to `SIGHT_RANGE` tiles, stopping at the first wall or the area's edge.
 *   A hall master waits on the dais to be talked to (the hall order and party checks).
 * - No rematches: a beaten trainer stays beaten (design document §10 and §23: trainer
 *   rematches are deferred to New Game Plus; T24 defines none).
 */
import type { FlagId, RegionId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import { type CompiledArea, DIR_DELTA, flagsAt, inBounds, TILE_FLAGS } from '../../engine/world/format';
import { trainerDefeatedFlag } from '../../engine/world/travel';
import { titledName } from '../battle/describe';
import { CHALLENGE_LINE, STARTER_FLAG } from '../slice/world';
import { trainerWhen } from './difficultyFlags';
import { allHalls, hallOfTrainer, regionPack, regionPacks, type TrainerPlacement } from './regions';

/** The command a hall master's trigger runs (registered by `registerHallCommands`). */
export const HALL_COMMAND = 'campaign.hall';

/** The flag set when a hall's master is beaten: the crest is won. */
export function hallWonFlag(hallId: string): FlagId {
  return `hall-${hallId}-won` as FlagId;
}

type Cmd = { cmd: string; [k: string]: unknown };
const say = (speaker: string, line: string): Cmd => ({ cmd: 'say', speaker, lines: [line] });
const ifCmd = (when: string, then: readonly Cmd[], otherwise: readonly Cmd[]): Cmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

export interface CampaignTrigger {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: RegionId | 'hub';
  script: readonly Cmd[];
}

/** The area object a trainer stands as: its own NPC, or the world's person it is. */
export const npcOf = (trainerId: string, p: Pick<TrainerPlacement, 'npcId'>): string => p.npcId ?? trainerId;

/** The speaker label: the same "<Title> <Name>" the battle screen uses (`titledName`). */
export const speakerOf = (t: Pick<TrainerDef, 'title' | 'name'>): string => titledName(t);

const NO_PARTNER = 'No partner yet? Come back once a Kindrel has chosen you.';

/**
 * A trainer's challenge (track FIX3a; playtest speedrun-f: talking to Angler Merle started a
 * battle with no warning): one box before the battle. Since BATTLE-INTRO it is the trainer's own
 * intro; the generic `CHALLENGE_LINE` only stands in for a trainer with none. The battle then
 * opens with its framing line ("<Title> <Name> wants to battle."), so the fight is announced
 * once in the world and once by the battle, never twice in the world.
 */
export { CHALLENGE_LINE };

/** The lines of a trainer's challenge box (`challenge`). */
export function challengeLines(def: Pick<TrainerDef, 'intro'>): string[] {
  const own = def.intro.join(' ').trim();
  return [own || CHALLENGE_LINE];
}

function challenge(speaker: string, def: TrainerDef): Cmd {
  return { cmd: 'say', speaker, lines: challengeLines(def) };
}

/** Set once the player has been told how a double battle works (PERFBAL). */
export const DOUBLES_EXPLAINED_FLAG = 'doubles-explained';

/**
 * Said before the player's first double battle with a trainer (PERFBAL, integrator follow-up;
 * speedrun-g: Upriver Mill Hall opened with double battles and no word on how they work).
 */
export const DOUBLES_INTRO: readonly string[] = [
  'A double battle: two Kindrels on each side at once.',
  'Pick a move for each of yours, then a target. Tags show which foe a move hits hard.',
];

/** The doubles explanation, once, before a doubles trainer's battle; nothing for singles. */
function doublesIntro(def: Pick<TrainerDef, 'format'>): Cmd[] {
  if (def.format !== 'doubles') return [];
  return [
    ifCmd(
      DOUBLES_EXPLAINED_FLAG,
      [],
      [
        { cmd: 'say', lines: [...DOUBLES_INTRO] },
        { cmd: 'setFlag', flag: DOUBLES_EXPLAINED_FLAG },
      ],
    ),
  ];
}

/** An area id as a place name: `delta-crown-arena` → `Delta Crown Arena`. */
function placeName(areaId: string): string {
  return areaId
    .split('-')
    .map((w) => (w ? w[0]?.toUpperCase() + w.slice(1) : w))
    .join(' ');
}

/**
 * What a hall master says once beaten, when its data gives no `after` (track NPC-CORE): where
 * to go next, the region's next hall in story order, or its championship venue after the last.
 */
export function hallMasterAfter(hallId: string): string {
  const hall = allHalls().find((h) => h.id === hallId);
  const pack = hall ? regionPack(hall.regionId) : undefined;
  const order = (pack?.def.hallIds ?? []).map(String);
  const nextId = order[order.indexOf(hallId) + 1];
  const next = nextId ? allHalls().find((h) => h.id === nextId) : undefined;
  if (next) return `You hold this hall’s crest. The next hall is ${placeName(String(next.areaId))}.`;
  const venue = pack?.def.venueArea;
  return venue
    ? `You hold this hall’s crest. The championship at ${placeName(String(venue))} is next.`
    : 'You hold this hall’s crest. The next hall is waiting.';
}

/**
 * What a beaten trainer says when talked to again (track NPC-CORE): its own `after` line, else
 * its defeat line; a hall master without one points to the next place. Never a generic line.
 */
export function afterLine(def: Pick<TrainerDef, 'id' | 'defeat' | 'after'>): string {
  if (def.after && def.after.length > 0) return def.after.join(' ');
  const hall = hallOfTrainer(def.id);
  if (hall?.hallMasterId === def.id) return hallMasterAfter(String(hall.id));
  return def.defeat.join(' ');
}

/** Wraps a script so it runs only while the trainer exists on the difficulty (v0.76). */
function onItsDifficulties(def: TrainerDef, script: readonly Cmd[]): readonly Cmd[] {
  const when = trainerWhen(def);
  return when === undefined ? script : [ifCmd(when, script, [])];
}

function trainerTrigger(def: TrainerDef, p: TrainerPlacement, region: RegionId): CampaignTrigger {
  const speaker = speakerOf(def);
  const hall = hallOfTrainer(def.id);
  const master = hall?.hallMasterId === def.id;
  const beaten = trainerDefeatedFlag(def.id) as string;
  const fight: Cmd[] = master
    ? [...doublesIntro(def), { cmd: HALL_COMMAND, hall: hall?.id }]
    : [
        challenge(speaker, def),
        ...doublesIntro(def),
        {
          cmd: 'battle',
          trainer: def.id,
          kind: 'trainer',
          format: def.format,
          win: [say(speaker, def.defeat.join(' '))],
          lose: [say(speaker, 'Better luck next time.')],
        },
      ];
  const after = afterLine(def);
  return {
    id: `campaign-trainer-${def.id}`,
    on: 'interact',
    areaId: p.areaId,
    target: npcOf(def.id, p),
    region,
    script: onItsDifficulties(def, [
      ifCmd(beaten, [say(speaker, after)], [ifCmd(STARTER_FLAG, fight, [say(speaker, NO_PARTNER)])]),
    ]),
  };
}

interface Placed {
  def: TrainerDef;
  placement: TrainerPlacement;
  region: RegionId;
}

/** Every placed trainer with its definition (placements naming no known trainer are skipped). */
export function placedTrainers(): Placed[] {
  const out: Placed[] = [];
  for (const pack of regionPacks().values()) {
    const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
    for (const p of pack.placements) {
      const def = byId.get(p.trainerId);
      if (def) out.push({ def, placement: p, region: pack.id });
    }
  }
  return out;
}

/** The interact triggers of every placed region trainer. */
export function campaignTrainerTriggers(): CampaignTrigger[] {
  return placedTrainers().map((t) => trainerTrigger(t.def, t.placement, t.region));
}

export type NpcObject = {
  kind: 'npc';
  id: string;
  x: number;
  y: number;
  facing: TrainerPlacement['facing'];
  /** Present only while it holds: a difficulty-only trainer's difficulties (v0.76, `trainerWhen`). */
  when?: string;
};

/** Finds a free tile in an area for a trainer the data placed by area only. */
export type TileFinder = (
  areaId: string,
  taken: readonly { x: number; y: number }[],
) => { x: number; y: number; facing: NpcObject['facing'] } | undefined;

/**
 * The NPC objects of every placed region trainer, by area. Trainers placed by area only get a
 * tile from `tileFor` (skipped without one, or when the area has no free tile).
 */
export function campaignPlacements(tileFor?: TileFinder): Map<string, NpcObject[]> {
  const out = new Map<string, NpcObject[]>();
  const placed = placedTrainers();
  const add = (areaId: string, o: NpcObject) => out.set(areaId, [...(out.get(areaId) ?? []), o]);
  // A difficulty-only trainer (v0.76) is present only on its difficulties.
  const when = (def: TrainerDef) => {
    const w = trainerWhen(def);
    return w === undefined ? {} : { when: w };
  };
  // A trainer the world already placed as a person (`npcId`) needs no NPC of its own.
  for (const { def, placement: p } of placed)
    if (!p.npcId && p.x !== undefined && p.y !== undefined)
      add(p.areaId, { kind: 'npc', id: p.trainerId, x: p.x, y: p.y, facing: p.facing, ...when(def) });
  if (tileFor)
    for (const { def, placement: p } of placed) {
      if (p.npcId || (p.x !== undefined && p.y !== undefined)) continue;
      const tile = tileFor(p.areaId, out.get(p.areaId) ?? []);
      if (tile) add(p.areaId, { kind: 'npc', id: p.trainerId, ...tile, ...when(def) });
    }
  return out;
}

/** How far a trainer sees, in tiles (T24 gives no ranges; track I6 decision 19). */
export const SIGHT_RANGE = 4;

/**
 * The tiles a trainer at (x, y) facing `facing` sees: straight ahead, up to `SIGHT_RANGE`,
 * stopping before the first solid tile or the area's edge. Its length is the sight range used.
 */
export function sightLine(
  area: CompiledArea,
  o: { x: number; y: number; facing: NpcObject['facing'] },
): { x: number; y: number }[] {
  const { dx, dy } = DIR_DELTA[o.facing];
  const out: { x: number; y: number }[] = [];
  for (let i = 1; i <= SIGHT_RANGE; i++) {
    const x = o.x + dx * i;
    const y = o.y + dy * i;
    if (!inBounds(area, x, y) || (flagsAt(area, x, y) & TILE_FLAGS.SOLID) !== 0) break;
    out.push({ x, y });
  }
  return out;
}

export interface SightTrigger {
  id: string;
  on: 'sight';
  areaId: string;
  actor: string;
  range: number;
  region: RegionId | 'hub';
  when: string;
  script: readonly Cmd[];
}

/**
 * The sight triggers of every placed trainer that challenges on sight, read from the compiled
 * areas (so a trainer the game placed itself, such as the Fjord Isles', sees from where it
 * stands). Ready only while the trainer is unbeaten and the player has a partner.
 */
export function campaignSightTriggers(lookup: (areaId: string) => CompiledArea | undefined): SightTrigger[] {
  const out: SightTrigger[] = [];
  for (const { def, placement, region } of placedTrainers()) {
    if (hallOfTrainer(def.id)?.hallMasterId === def.id) continue;
    const area = lookup(placement.areaId);
    const actor = npcOf(def.id, placement);
    const o = area?.objects.find((x) => x.kind === 'npc' && x.id === actor);
    if (!area || o?.kind !== 'npc') continue;
    const range = sightLine(area, { x: o.x, y: o.y, facing: o.facing ?? 'down' }).length;
    if (range === 0) continue;
    const speaker = speakerOf(def);
    out.push({
      id: `campaign-sight-${def.id}`,
      on: 'sight',
      areaId: placement.areaId,
      actor,
      range,
      region,
      when: `!${trainerDefeatedFlag(def.id)} && ${STARTER_FLAG}${
        trainerWhen(def) === undefined ? '' : ` && (${trainerWhen(def)})`
      }`,
      script: [
        { cmd: 'emote', actor, emote: '!' },
        challenge(speaker, def),
        ...doublesIntro(def),
        {
          cmd: 'battle',
          trainer: def.id,
          kind: 'trainer',
          format: def.format,
          win: [say(speaker, def.defeat.join(' '))],
          lose: [say(speaker, 'Better luck next time.')],
        },
      ],
    });
  }
  return out;
}

/**
 * The trainers that stand as a person the world placed (`npcId`), as the actor stage's
 * `registerTrainers` takes them: under the area object's id, so it dresses that person as the
 * trainer (C1's stage resolves trainers by NPC id).
 */
export function aliasedTrainers(): { def: TrainerDef; npcId: string }[] {
  return placedTrainers().flatMap(({ def, placement }) =>
    placement.npcId ? [{ def, npcId: placement.npcId }] : [],
  );
}
