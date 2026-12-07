/**
 * The battle launcher (REVIEW.md C9, C10): turns a game-level `BattleRequest` into the
 * engine's `BattleSetup` for every battle kind. The battle scene (track T17) plays it.
 *
 * Team building is not the launcher's: the caller passes builders for the player's side, an
 * NPC trainer's side (trainers-competition) and a wild Kindrel's side (world encounters), so
 * the launcher only arranges sides, controllers, rules and the environment.
 *
 * Arrangement:
 * - side 0 is the player (and, in a cooperative battle, the partner in slot 1);
 * - side 1 is the wild Kindrel, or the trainers named by the request (two trainers in doubles
 *   share side 1, one per slot);
 * - a two-trainer side interleaves the rosters (first lead, second lead, then the rest of each)
 *   so each trainer's lead takes its own slot.
 */
import type {
  BattleKindrel,
  BattleRequest,
  BattleRules,
  BattleSetup,
  ControllerId,
  SideSetup,
} from '../../contracts/battle';
import type { CallId, ClassId, ItemId, TrainerId } from '../../contracts/ids';
import type { WildEncounter } from '../../contracts/world';
import { rulesFor } from '../../engine/battle/features/presets';

/** The player's controller id (the UI's agent). */
export const PLAYER_CONTROLLER: ControllerId = 'player';

export interface PlayerSide {
  trainerId?: TrainerId;
  classId?: ClassId;
  /** The battle roster in party order (the first able Kindrel leads). */
  roster: BattleKindrel[];
  callIds: CallId[];
  /** Bag counts the battle may use (healing items and orbs). */
  items?: Partial<Record<ItemId, number>>;
}

export interface LaunchDeps {
  /** The battle's seed (the caller draws it from its own stream). */
  seed: number;
  player: PlayerSide;
  /** An NPC trainer's side for this format (trainers-competition's team builder). */
  trainerSide(id: TrainerId, request: BattleRequest): SideSetup;
  /** A wild encounter's side (one Kindrel, no trainer). */
  wildSide(encounter: WildEncounter, request: BattleRequest): SideSetup;
  /** Optional rule changes on top of the preset (e.g. a facility's own turn limit). */
  rules?: Partial<BattleRules>;
}

export class LaunchError extends Error {
  override name = 'LaunchError';
}

/** Two trainers' rosters on one side: lead A, lead B, then the rest of A, then the rest of B. */
function interleave(a: readonly BattleKindrel[], b: readonly BattleKindrel[]): BattleKindrel[] {
  const out: BattleKindrel[] = [];
  if (a[0]) out.push(a[0]);
  if (b[0]) out.push(b[0]);
  return [...out, ...a.slice(1), ...b.slice(1)];
}

function controllerOf(side: SideSetup, fallback: ControllerId): ControllerId {
  return side.controllers[0] ?? fallback;
}

function mergeSides(a: SideSetup, b: SideSetup, fallbackB: ControllerId): SideSetup {
  const out: SideSetup = {
    roster: interleave(a.roster, b.roster),
    controllers: [controllerOf(a, 'ally'), controllerOf(b, fallbackB)],
    callIds: [...a.callIds],
  };
  if (a.trainerId !== undefined) out.trainerId = a.trainerId;
  if (a.classId !== undefined) out.classId = a.classId;
  if (a.items !== undefined) out.items = { ...a.items };
  return out;
}

function playerSetup(p: PlayerSide): SideSetup {
  const out: SideSetup = {
    roster: p.roster.map((k) => structuredClone(k)),
    controllers: [PLAYER_CONTROLLER],
    callIds: [...p.callIds],
  };
  if (p.trainerId !== undefined) out.trainerId = p.trainerId;
  if (p.classId !== undefined) out.classId = p.classId;
  if (p.items !== undefined) out.items = { ...p.items };
  return out;
}

/** The engine setup for a request. Throws `LaunchError` when the request cannot be met. */
export function buildBattleSetup(request: BattleRequest, deps: LaunchDeps): BattleSetup {
  const rules: BattleRules = { ...rulesFor(request.rulesPreset), ...deps.rules };
  const fail = (m: string): never => {
    throw new LaunchError(`${request.kind} battle: ${m}`);
  };
  if (deps.player.roster.length === 0) fail('the player has no Kindrels');

  let side0 = playerSetup(deps.player);
  if (request.allyTrainerId !== undefined) {
    if (request.format !== 'doubles') fail('a cooperative battle needs the doubles format');
    const ally = deps.trainerSide(request.allyTrainerId, request);
    side0 = mergeSides(side0, ally, `ally:${request.allyTrainerId}`);
  }

  let side1: SideSetup;
  if (request.kind === 'wild') {
    if (!request.wild) fail('a wild battle needs an encounter');
    if (request.trainerIds?.length) fail('a wild battle has no trainers');
    side1 = deps.wildSide(request.wild as WildEncounter, request);
    if (side1.trainerId !== undefined) fail('a wild side has no trainer');
  } else {
    const ids = request.trainerIds ?? [];
    if (ids.length === 0) fail('needs at least one trainer');
    if (ids.length > 2 || (ids.length === 2 && request.format !== 'doubles'))
      fail('two trainers on one side need the doubles format, and no more than two');
    const [first, second] = ids.map((id) => deps.trainerSide(id, request)) as [SideSetup, SideSetup?];
    side1 = second ? mergeSides(first, second, `npc:${ids[1]}`) : first;
  }
  if (request.environment.weather === undefined) fail('the environment needs a weather');
  // Running and capture only make sense against a wild Kindrel.
  if (request.kind !== 'wild') {
    rules.canRun = false;
    rules.canCapture = false;
  }
  return {
    kind: request.kind,
    format: request.format,
    seed: deps.seed >>> 0,
    sides: [side0, side1],
    environment: structuredClone(request.environment),
    rules,
  };
}
