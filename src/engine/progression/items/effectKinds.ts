/**
 * Effect kinds that only items use outside a battle's effect runtime (track T14; REVIEW.md
 * P4, P12). They register in the one effect registry (src/engine/battle/effects) so item data
 * validates like every other effect; none has a battle hook. Healing items use the shared
 * `heal`, `cure`, `revive` and `restoreStamina` kinds; held items use the talent kinds that
 * accept the `item` source.
 *
 *   captureQuality   { quality }             an orb's quality multiplier (≥ 1) in the capture odds
 *   captureSpecialty { types?, climates?, periods?, weathers?, statused? }
 *                                            when the orb's specialty fits (every given field must
 *                                            match the encounter), the odds get the specialty bonus
 *   teachMove        { moveId }              a move manual: teaches this move (reusable key item)
 *   encounterRateMul { mul }                 while the item is active, wild encounter rates ×mul
 *                                            (the Hush Charm: 0)
 */

import { CONTENT_ID_PATTERN, TYPE_IDS } from '../../../contracts/ids';
import { CLIMATES, FIELD_WEATHERS, PERIODS } from '../../../contracts/world';
import { type Check, checks, known } from '../../battle/effects/checks';
import type { EffectKindDef } from '../../battle/effects/registry';

/** The highest orb quality (a top orb is ×3 before the specialty bonus). */
export const MAX_ORB_QUALITY = 3;

const listOf =
  (key: string, allowed: readonly string[]): Check =>
  (s) => {
    const v = s[key];
    if (v === undefined) return null;
    if (!Array.isArray(v) || v.length === 0) return `${key} must be a non-empty list`;
    const bad = v.filter((x) => !allowed.includes(x as string));
    return bad.length ? `${key} has unknown value(s) ${bad.join(', ')}` : null;
  };

const SPECIALTY_KEYS = ['types', 'climates', 'periods', 'weathers', 'statused'] as const;

export const ITEM_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'captureQuality',
    sources: ['item'],
    order: 100,
    validate: checks(known('quality'), (s) =>
      typeof s.quality === 'number' && s.quality >= 1 && s.quality <= MAX_ORB_QUALITY
        ? null
        : `quality must be a number in [1, ${MAX_ORB_QUALITY}]`,
    ),
  },
  {
    kind: 'captureSpecialty',
    sources: ['item'],
    order: 101,
    validate: checks(
      known(...SPECIALTY_KEYS),
      listOf('types', TYPE_IDS),
      listOf('climates', CLIMATES),
      listOf('periods', PERIODS),
      listOf('weathers', FIELD_WEATHERS),
      (s) => (s.statused === undefined || s.statused === true ? null : 'statused must be true when given'),
      (s) => (SPECIALTY_KEYS.some((k) => s[k] !== undefined) ? null : 'a specialty needs at least one field'),
    ),
  },
  {
    kind: 'teachMove',
    sources: ['item'],
    order: 102,
    validate: checks(known('moveId'), (s) =>
      typeof s.moveId === 'string' && CONTENT_ID_PATTERN.test(s.moveId) ? null : 'moveId must be a move id',
    ),
  },
  {
    kind: 'encounterRateMul',
    sources: ['item'],
    order: 103,
    validate: checks(known('mul'), (s) =>
      typeof s.mul === 'number' && s.mul >= 0 && s.mul <= 2 ? null : 'mul must be a number in [0, 2]',
    ),
  },
];
