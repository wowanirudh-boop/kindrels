/**
 * Terrain (combat draft §3.6). Terrain touches grounded Kindrels only: not Air-type and
 * without an `airborne` talent. It comes from the Area (ambient, the whole battle) or from
 * a move (an override for a few turns, then the ambient terrain returns).
 *
 * Who must be grounded: the attacker for a type boost or cut, the target for Mist's dragon
 * cut, Mindfield's priority block and the status blocks, the Kindrel itself for healing and
 * Speed.
 */
import { TERRAIN_IDS, type TerrainId } from '../../../contracts/battle';
import type { TypeId } from '../../../contracts/ids';
import type { MajorStatusId } from '../../../contracts/statuses';

export function isTerrainId(t: unknown): t is TerrainId {
  return typeof t === 'string' && (TERRAIN_IDS as readonly string[]).includes(t);
}

/** Turns a move-set terrain lasts before the ambient terrain returns. */
export const TERRAIN_OVERRIDE_TURNS = 5;

/** Grounded: not Air-type and not made airborne by a talent. */
export function isGrounded(types: readonly TypeId[], airborne: boolean): boolean {
  return !airborne && !types.includes('air');
}

/** Boosts and cuts on the attacker's move type, when the attacker is grounded. */
export const TERRAIN_TYPE_MUL: Readonly<Record<TerrainId, Partial<Record<TypeId, number>>>> = Object.freeze({
  overgrowth: { grass: 1.3 },
  charged: { electric: 1.3 },
  mist: {},
  mindfield: { psychic: 1.3 },
  shallows: { water: 1.2, fire: 0.8 },
});

/** Mist: dragon moves against grounded targets ×0.5. */
export const MIST_DRAGON_MUL = 0.5;
/** Overgrowth heals grounded Kindrels 1/16 of max HP at end of turn. */
export const OVERGROWTH_HEAL_DIVISOR = 16;
/** Shallows: grounded non-Water Kindrels' Speed ×0.85. */
export const SHALLOWS_SPEED_MUL = 0.85;

export function terrainDamageMul(
  terrain: TerrainId | null,
  moveType: TypeId | null,
  attackerGrounded: boolean,
  targetGrounded: boolean,
): number {
  if (terrain === null || moveType === null) return 1;
  let mul = 1;
  if (attackerGrounded) mul *= TERRAIN_TYPE_MUL[terrain][moveType] ?? 1;
  if (terrain === 'mist' && moveType === 'dragon' && targetGrounded) mul *= MIST_DRAGON_MUL;
  return mul;
}

/** Whether the terrain stops a new major status on this target. */
export function terrainBlocksStatus(
  terrain: TerrainId | null,
  status: MajorStatusId,
  targetGrounded: boolean,
): boolean {
  if (!targetGrounded) return false;
  if (terrain === 'mist') return true;
  return terrain === 'charged' && status === 'sleep';
}

/** Mindfield: moves with priority above 0 fail against grounded targets. */
export function terrainBlocksPriority(
  terrain: TerrainId | null,
  priority: number,
  targetGrounded: boolean,
): boolean {
  return terrain === 'mindfield' && priority > 0 && targetGrounded;
}

export function terrainSpeedMul(
  terrain: TerrainId | null,
  types: readonly TypeId[],
  grounded: boolean,
): number {
  return terrain === 'shallows' && grounded && !types.includes('water') ? SHALLOWS_SPEED_MUL : 1;
}

export function terrainHeals(terrain: TerrainId | null, grounded: boolean): boolean {
  return terrain === 'overgrowth' && grounded;
}
