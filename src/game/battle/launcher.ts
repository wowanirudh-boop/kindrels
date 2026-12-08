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
 *   so each trainer's lead takes its own slot, and keeps the first trainer's class and Calls;
 *   on the player's cooperative side `owners` records whose each Kindrel is, so each trainer
 *   replaces only with its own.
 *
 * Classes (track T13b): a side's `classId` is looked up in `deps.classes` and becomes its
 * `trainerClass` (the passive's effect modifiers and the Call changes); the player's secondary
 * class arrives as progression's `SecondaryGrant` (passive already at half strength).
 */
import type {
  BattleClass,
  BattleData,
  BattleKindrel,
  BattleRequest,
  BattleRules,
  BattleSetup,
  ControllerId,
  SideSetup,
} from '../../contracts/battle';
import type { ContentDb } from '../../contracts/content';
import type { CallId, ClassId, ItemId, TrainerId } from '../../contracts/ids';
import type { ClassModifier, TrainerClassDef } from '../../contracts/trainer';
import type { WildEncounter } from '../../contracts/world';
import { rulesFor } from '../../engine/battle/features/presets';
import type { SecondaryGrant } from '../../engine/trainers/classes';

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
  /** The secondary class, as progression grants it (`secondaryGrant`). */
  secondary?: SecondaryGrant;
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
  /** The class catalog; a side's `classId` becomes its battle class. Without it no class acts. */
  classes?: ReadonlyMap<ClassId, TrainerClassDef>;
}

/** The battle passive of a class: its `effect` modifiers (the others act outside battle). */
function passiveEffects(mods: readonly ClassModifier[]) {
  return mods.flatMap((m) => (m.kind === 'effect' ? structuredClone(m.effects) : []));
}

/** A class as the battle applies it: its passive and its Call changes. */
export function battleClassOf(def: TrainerClassDef): BattleClass {
  return {
    classId: def.id,
    // The field perk's battle effects act for the primary class only (owner decision v0.68).
    passive: [...passiveEffects(def.passive), ...structuredClone(def.fieldPerkEffects ?? [])],
    callMods: structuredClone(def.callMods),
    enhancedCalls: [...def.enhancedCalls],
  };
}

/** A secondary class as the battle applies it: the half-strength passive and one Call's changes. */
export function battleClassOfGrant(grant: SecondaryGrant): BattleClass {
  return {
    classId: grant.classId,
    passive: passiveEffects(grant.passive),
    callMods: grant.callMods.length > 0 ? { [grant.enhancedCall]: structuredClone(grant.callMods) } : {},
    enhancedCalls: [grant.enhancedCall],
  };
}

/** The catalog data a battle reads, items included (contract `BattleData`). */
export function battleDataFrom(
  db: Pick<ContentDb, 'moves' | 'combos' | 'calls' | 'typeChart' | 'items'>,
): BattleData {
  return { moves: db.moves, combos: db.combos, calls: db.calls, typeChart: db.typeChart, items: db.items };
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

/** Who owns each entry of `interleave(a, b)`: 0 for the first trainer, 1 for the second. */
function interleavedOwners(a: number, b: number): number[] {
  const out: number[] = [];
  if (a > 0) out.push(0);
  if (b > 0) out.push(1);
  return [...out, ...Array<number>(Math.max(0, a - 1)).fill(0), ...Array<number>(Math.max(0, b - 1)).fill(1)];
}

function mergeSides(a: SideSetup, b: SideSetup, fallbackB: ControllerId, owned = false): SideSetup {
  const out: SideSetup = {
    roster: interleave(a.roster, b.roster),
    controllers: [controllerOf(a, 'ally'), controllerOf(b, fallbackB)],
    callIds: [...a.callIds],
  };
  // A cooperative side (the player and a partner, each with its own agent): each trainer
  // switches in and replaces only its own Kindrels (track ENDGAME). Two opposing trainers share
  // one AI agent, so their side stays unowned.
  if (owned) out.owners = interleavedOwners(a.roster.length, b.roster.length);
  if (a.trainerId !== undefined) out.trainerId = a.trainerId;
  if (a.classId !== undefined) out.classId = a.classId;
  if (a.items !== undefined) out.items = { ...a.items };
  if (a.trainerClass !== undefined) out.trainerClass = a.trainerClass;
  if (a.secondaryClass !== undefined) out.secondaryClass = a.secondaryClass;
  return out;
}

/** Fills a side's battle class from its `classId` when the side does not carry one. */
function withClass(side: SideSetup, classes: LaunchDeps['classes'], fail: (m: string) => never): SideSetup {
  if (side.trainerClass !== undefined || side.classId === undefined || !classes) return side;
  const def = classes.get(side.classId);
  if (!def) fail(`unknown class "${side.classId}"`);
  return { ...side, trainerClass: battleClassOf(def as TrainerClassDef) };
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
  if (p.secondary !== undefined) out.secondaryClass = battleClassOfGrant(p.secondary);
  return out;
}

/** The engine setup for a request. Throws `LaunchError` when the request cannot be met. */
export function buildBattleSetup(request: BattleRequest, deps: LaunchDeps): BattleSetup {
  const rules: BattleRules = { ...rulesFor(request.rulesPreset), ...deps.rules };
  const fail = (m: string): never => {
    throw new LaunchError(`${request.kind} battle: ${m}`);
  };
  if (deps.player.roster.length === 0) fail('the player has no Kindrels');

  let side0 = withClass(playerSetup(deps.player), deps.classes, fail);
  if (request.allyTrainerId !== undefined) {
    if (request.format !== 'doubles') fail('a cooperative battle needs the doubles format');
    const ally = withClass(deps.trainerSide(request.allyTrainerId, request), deps.classes, fail);
    side0 = mergeSides(side0, ally, `ally:${request.allyTrainerId}`, true);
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
    const [first, second] = ids.map((id) => withClass(deps.trainerSide(id, request), deps.classes, fail)) as [
      SideSetup,
      SideSetup?,
    ];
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
