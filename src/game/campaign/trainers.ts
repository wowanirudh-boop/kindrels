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
 */
import type { FlagId, RegionId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import { trainerDefeatedFlag } from '../../engine/world/travel';
import { STARTER_FLAG } from '../slice/world';
import { hallOfTrainer, regionPacks, type TrainerPlacement } from './regions';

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

export const speakerOf = (t: Pick<TrainerDef, 'title' | 'name'>): string =>
  t.title ? `${t.title} ${t.name}` : t.name;

const NO_PARTNER = 'No partner yet? Come back once a Kindrel has chosen you.';

function trainerTrigger(def: TrainerDef, p: TrainerPlacement, region: RegionId): CampaignTrigger {
  const speaker = speakerOf(def);
  const hall = hallOfTrainer(def.id);
  const master = hall?.hallMasterId === def.id;
  const beaten = trainerDefeatedFlag(def.id) as string;
  const fight: Cmd[] = master
    ? [{ cmd: HALL_COMMAND, hall: hall?.id }]
    : [
        say(speaker, def.intro.join(' ')),
        {
          cmd: 'battle',
          trainer: def.id,
          kind: 'trainer',
          format: def.format,
          win: [say(speaker, def.defeat.join(' '))],
          lose: [say(speaker, 'Better luck next time.')],
        },
      ];
  const after = master
    ? 'You hold this hall’s crest. The next hall is waiting.'
    : 'You beat me fair. Good luck out there.';
  return {
    id: `campaign-trainer-${def.id}`,
    on: 'interact',
    areaId: p.areaId,
    target: def.id,
    region,
    script: [ifCmd(beaten, [say(speaker, after)], [ifCmd(STARTER_FLAG, fight, [say(speaker, NO_PARTNER)])])],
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

export type NpcObject = { kind: 'npc'; id: string; x: number; y: number; facing: TrainerPlacement['facing'] };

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
  for (const { placement: p } of placed)
    if (p.x !== undefined && p.y !== undefined)
      add(p.areaId, { kind: 'npc', id: p.trainerId, x: p.x, y: p.y, facing: p.facing });
  if (tileFor)
    for (const { placement: p } of placed) {
      if (p.x !== undefined && p.y !== undefined) continue;
      const tile = tileFor(p.areaId, out.get(p.areaId) ?? []);
      if (tile) add(p.areaId, { kind: 'npc', id: p.trainerId, ...tile });
    }
  return out;
}
