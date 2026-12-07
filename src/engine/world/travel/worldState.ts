/**
 * The `world` save slice's data (`WorldState`, src/contracts/world.ts): a fresh state, a
 * structural check, the v1 → v2 and v2 → v3 migrations, the step count, dig ledger and
 * discoveries (slice v2; before, the first two lived in reserved `flags` keys) and the player's
 * look (slice v3). The slice definition itself is the game's (src/game/world/worldSlice.ts).
 */
import { REGION_STATUSES } from '../../../contracts/bands';
import { type AreaId, CONTENT_ID_PATTERN, type FlagId, isRegionId } from '../../../contracts/ids';
import {
  DISCOVERY_KINDS,
  type DiscoveryKind,
  type FlagState,
  type RegionState,
  type WorldState,
} from '../../../contracts/world';
import { DIRECTIONS } from '../format';

export function initialWorldState(start: {
  areaId: AreaId;
  x: number;
  y: number;
  facing?: WorldState['position']['facing'];
}): WorldState {
  return {
    regions: {},
    activeRegion: null,
    position: { areaId: start.areaId, x: start.x, y: start.y, facing: start.facing ?? 'down' },
    respawn: start.areaId,
    gameDay: 0,
    quests: {},
    stepsWalked: 0,
    digLedger: {},
    discoveries: {},
    playerLook: DEFAULT_PLAYER_LOOK,
  };
}

/**
 * The player look preset a save without one wears: the first of the player presets
 * (`PLAYER_LOOKS` in content/art/characters/looks.ts). Fixed here because the v2 → v3
 * migration writes it and a migration never changes after release.
 */
export const DEFAULT_PLAYER_LOOK = 'player-a';

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const isNat = (x: unknown): x is number => Number.isSafeInteger(x) && (x as number) >= 0;
const isId = (x: unknown): x is string => typeof x === 'string' && CONTENT_ID_PATTERN.test(x);

function isRegionState(x: unknown): x is RegionState {
  if (!isRecord(x)) return false;
  const band = x.band;
  return (
    (REGION_STATUSES as readonly unknown[]).includes(x.status) &&
    isNat(x.completedAtEntry) &&
    isRecord(band) &&
    isNat(band.lo) &&
    isNat(band.hi) &&
    (band.lo as number) <= (band.hi as number) &&
    Array.isArray(x.visitedAreas) &&
    x.visitedAreas.every(isId)
  );
}

export function isWorldState(x: unknown): x is WorldState {
  if (!isRecord(x)) return false;
  const { regions, activeRegion, position, respawn, gameDay, quests } = x;
  if (!isRecord(regions)) return false;
  let active = 0;
  for (const [k, v] of Object.entries(regions)) {
    if (!isRegionId(k) || !isRegionState(v)) return false;
    if (v.status === 'active') {
      active++;
      if (activeRegion !== k) return false;
    }
  }
  if (active > 1) return false;
  if (activeRegion !== null && !(typeof activeRegion === 'string' && isRegionId(activeRegion))) return false;
  if (activeRegion !== null && active !== 1) return false;
  if (!isRecord(position)) return false;
  if (!isId(position.areaId) || !Number.isSafeInteger(position.x) || !Number.isSafeInteger(position.y))
    return false;
  if (!(DIRECTIONS as readonly unknown[]).includes(position.facing)) return false;
  if (!isId(respawn) || !isNat(gameDay)) return false;
  if (!isRecord(quests)) return false;
  if (!Object.entries(quests).every(([k, v]) => isId(k) && isNat(v))) return false;
  const { stepsWalked, digLedger, discoveries, playerLook } = x;
  if (playerLook !== undefined && !isId(playerLook)) return false;
  if (stepsWalked !== undefined && !isNat(stepsWalked)) return false;
  if (digLedger !== undefined) {
    if (!isRecord(digLedger)) return false;
    if (!Object.entries(digLedger).every(([k, v]) => isId(k) && isNat(v))) return false;
  }
  if (discoveries !== undefined) {
    if (!isRecord(discoveries)) return false;
    for (const [k, v] of Object.entries(discoveries))
      if (!(DISCOVERY_KINDS as readonly string[]).includes(k) || !Array.isArray(v) || !v.every(isId))
        return false;
  }
  return true;
}

// ---- Slice v2: steps walked, the dig ledger and discoveries ------------------------------

/** World slice v1 → v2: adds the step count, the dig ledger and discoveries, empty. */
export function migrateWorldV1toV2(old: unknown): unknown {
  if (!isRecord(old)) throw new Error('world v1 is not an object');
  return {
    ...old,
    stepsWalked: isNat(old.stepsWalked) ? old.stepsWalked : 0,
    digLedger: isRecord(old.digLedger) ? old.digLedger : {},
    discoveries: isRecord(old.discoveries) ? old.discoveries : {},
  };
}

// ---- Slice v3: the player's look ---------------------------------------------------------

/** World slice v2 → v3: adds the player's look preset, the default one. Never edited after release. */
export function migrateWorldV2toV3(old: unknown): unknown {
  if (!isRecord(old)) throw new Error('world v2 is not an object');
  return { ...old, playerLook: isId(old.playerLook) ? old.playerLook : 'player-a' };
}

/** The player's look preset id (absent reads as the default). */
export function playerLookOf(w: WorldState): string {
  return w.playerLook ?? DEFAULT_PLAYER_LOOK;
}

/**
 * The flag that counted every step walked before world slice v2. Kept only so an older
 * save's count can be adopted (`adoptLegacyWorldFlags`); nothing writes it any more.
 */
export const LEGACY_STEPS_WALKED_FLAG = 'world-steps-walked' as FlagId;
/** Dig spot keys (`digSpotKey`) start with this; before v2 their numbers lived in `flags`. */
export const DIG_SPOT_PREFIX = 'dig-';

export function stepsWalkedOf(w: WorldState): number {
  return w.stepsWalked ?? 0;
}

export function addSteps(w: WorldState, distance: number): WorldState {
  return { ...w, stepsWalked: stepsWalkedOf(w) + Math.max(0, Math.floor(distance)) };
}

/** The step count at a dig spot's last dig, if it was ever dug. */
export function lastDugAt(w: WorldState, spot: string): number | undefined {
  return w.digLedger?.[spot];
}

export function recordDig(w: WorldState, spot: string, atStep: number): WorldState {
  return { ...w, digLedger: { ...w.digLedger, [spot]: atStep } };
}

export function isDiscovered(w: WorldState, kind: DiscoveryKind, id: string): boolean {
  return w.discoveries?.[kind]?.includes(id) ?? false;
}

/** Records a discovery; `first` is false (and the state unchanged) when it was already known. */
export function recordDiscovery(
  w: WorldState,
  kind: DiscoveryKind,
  id: string,
): { world: WorldState; first: boolean } {
  if (isDiscovered(w, kind, id)) return { world: w, first: false };
  const discoveries = { ...w.discoveries, [kind]: [...(w.discoveries?.[kind] ?? []), id] };
  return { world: { ...w, discoveries }, first: true };
}

/**
 * Moves the pre-v2 step count and dig ledger out of the `flags` slice into the world state.
 * A slice migration sees only its own slice (REVIEW.md C15), so the game calls this once
 * after loading. Returns the inputs unchanged when the flags hold none of those keys. A
 * dig spot already in the world ledger keeps its value; the step count takes the larger.
 */
export function adoptLegacyWorldFlags(
  world: WorldState,
  flags: FlagState,
): { world: WorldState; flags: FlagState; adopted: boolean } {
  const rest: Record<string, boolean | number> = {};
  const dug: Record<string, number> = {};
  let steps: number | undefined;
  for (const [k, v] of Object.entries(flags)) {
    if (v === undefined) continue;
    if (k === LEGACY_STEPS_WALKED_FLAG && typeof v === 'number') steps = v;
    else if (k.startsWith(DIG_SPOT_PREFIX) && typeof v === 'number') dug[k] = v;
    else rest[k] = v;
  }
  if (steps === undefined && Object.keys(dug).length === 0) return { world, flags, adopted: false };
  const out: WorldState = {
    ...world,
    stepsWalked: Math.max(stepsWalkedOf(world), Math.max(0, Math.floor(steps ?? 0))),
    digLedger: { ...dug, ...world.digLedger },
  };
  return { world: out, flags: rest as FlagState, adopted: true };
}
