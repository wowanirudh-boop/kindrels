/**
 * Capture orbs (design document §22 v0.40; REVIEW.md P1, P4). An orb's `captureQuality`
 * becomes the odds' `orbQuality`, and its `captureSpecialty` decides `orbSpecialtyFits`
 * (progression's capture odds, track T8). `captureResolver` builds the battle's
 * `CaptureResolver` (track T13) from the item catalog and the wild encounter.
 */
import type { BattleKindrel } from '../../../contracts/battle';
import type { ItemId, TypeId } from '../../../contracts/ids';
import type { ItemDef } from '../../../contracts/item';
import type { EffectSpec } from '../../../contracts/move';
import type { MajorStatusId } from '../../../contracts/statuses';
import type { WildEncounter } from '../../../contracts/world';
import type { CaptureResolver, CaptureStaticFactors } from '../../battle/features/options';
import type { CaptureKnowledge } from '../capture/odds';

/** What a specialty is checked against. */
export interface OrbTarget {
  types: readonly TypeId[];
  status: MajorStatusId | null;
  encounter?: Pick<WildEncounter, 'climate' | 'weather' | 'period'>;
}

/** True when every field the specialty gives matches the target. */
export function specialtyFits(spec: EffectSpec, t: OrbTarget): boolean {
  const has = (key: string, value: string | undefined) => {
    const list = spec[key] as readonly string[] | undefined;
    return list === undefined || (value !== undefined && list.includes(value));
  };
  const types = spec.types as readonly string[] | undefined;
  if (types !== undefined && !t.types.some((x) => types.includes(x))) return false;
  if (!has('climates', t.encounter?.climate)) return false;
  if (!has('periods', t.encounter?.period)) return false;
  if (!has('weathers', t.encounter?.weather)) return false;
  if (spec.statused === true && t.status === null) return false;
  return true;
}

/** The orb's part of the odds, or null when the item is not an orb. */
export function orbFactors(
  orb: ItemDef | undefined,
  t: OrbTarget,
): Pick<CaptureStaticFactors, 'orbQuality' | 'orbSpecialtyFits'> | null {
  if (orb?.kind !== 'orb') return null;
  const q = orb.effects.find((e) => e.kind === 'captureQuality');
  const s = orb.effects.find((e) => e.kind === 'captureSpecialty');
  return {
    orbQuality: typeof q?.quality === 'number' ? q.quality : 1,
    orbSpecialtyFits: s !== undefined && specialtyFits(s, t),
  };
}

/** The trainer and creature parts of the odds that do not depend on the orb. */
export interface CaptureTrainerFactors {
  /** The form's capture resistance (`FormDef.captureResistance`). */
  resistanceOf(target: BattleKindrel): number;
  /** The trainer's class bonus (Naturalist), a fraction ≥ 0. */
  classBonus: number;
  trainerCapability: number;
  knowledgeOf(target: BattleKindrel): CaptureKnowledge;
}

/** The battle's capture resolver: an orb from the catalog, the encounter, and the trainer's factors. */
export function captureResolver(
  items: ReadonlyMap<ItemId, ItemDef>,
  encounter: Pick<WildEncounter, 'climate' | 'weather' | 'period'> | undefined,
  trainer: CaptureTrainerFactors,
): CaptureResolver {
  return ({ orbId, target }) => {
    const orb = orbFactors(items.get(orbId), {
      types: target.types,
      status: target.status,
      ...(encounter ? { encounter } : {}),
    });
    if (!orb) return null;
    return {
      resistance: trainer.resistanceOf(target),
      classBonus: trainer.classBonus,
      trainerCapability: trainer.trainerCapability,
      knowledge: trainer.knowledgeOf(target),
      ...orb,
    };
  };
}
