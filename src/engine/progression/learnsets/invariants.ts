/**
 * Learnset invariants (creatures-progression draft §3.7; REVIEW.md N5), checked for every
 * form: level range and band coverage (the merged validator), each slot's tier window, a
 * tier IV+ move by level 180, known moves, no repeats, ascending levels, and moves the form
 * can use.
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { FormId } from '../../../contracts/ids';
import type { MoveDef } from '../../../contracts/move';
import { canUse } from '../library/library';
import { learnsetIssues as bandIssues } from '../validators/learnsets';
import { HIGH_TIER, HIGH_TIER_BY_LEVEL, inTierWindow, tierWindow } from './tiers';

export const LEARNSET_ISSUE_CODES = [
  'learnset-band-coverage',
  'learnset-level-range',
  'learnset-tier-window',
  'learnset-high-tier',
  'learnset-unknown-move',
  'learnset-repeat',
  'learnset-order',
  'learnset-incompatible',
] as const;
export type LearnsetIssueCode = (typeof LEARNSET_ISSUE_CODES)[number];

export interface LearnsetIssue {
  code: LearnsetIssueCode;
  formId: FormId;
  message: string;
}

type Moves = ReadonlyMap<string, MoveDef>;

/** Every learnset problem of one form. */
export function learnsetInvariantIssues(form: FormDef, moves: Moves): LearnsetIssue[] {
  const out: LearnsetIssue[] = bandIssues(form).map((i) => ({
    code: i.code as LearnsetIssueCode,
    formId: form.id,
    message: i.message,
  }));
  const add = (code: LearnsetIssueCode, message: string) => out.push({ code, formId: form.id, message });
  const seen = new Set<string>();
  let prev = 0;
  let highTierEarly = false;
  for (const { level, moveId } of form.learnset) {
    if (level < prev) add('learnset-order', `${form.id}: level ${level} comes after level ${prev}`);
    prev = Math.max(prev, level);
    if (seen.has(moveId)) add('learnset-repeat', `${form.id} learns ${moveId} twice`);
    seen.add(moveId);
    const move = moves.get(moveId);
    if (!move) {
      add('learnset-unknown-move', `${form.id} learns unknown move ${moveId}`);
      continue;
    }
    if (!inTierWindow(level, move.learnTier)) {
      const w = tierWindow(level);
      add(
        'learnset-tier-window',
        `${form.id} learns ${moveId} (tier ${move.learnTier}) at level ${level}, which takes tier ${w.lo}–${w.hi}`,
      );
    }
    if (!canUse(form, move))
      add('learnset-incompatible', `${form.id} cannot use ${moveId} (needs ${move.requires.join(', ')})`);
    if (level <= HIGH_TIER_BY_LEVEL && move.learnTier >= HIGH_TIER) highTierEarly = true;
  }
  if (!highTierEarly)
    add('learnset-high-tier', `${form.id} learns no tier ${HIGH_TIER}+ move by level ${HIGH_TIER_BY_LEVEL}`);
  return out;
}

/** Learnset problems of every form in the database. */
export function validateAllLearnsets(db: Pick<ContentDb, 'forms' | 'moves'>): LearnsetIssue[] {
  return [...db.forms.values()].flatMap((f) => learnsetInvariantIssues(f, db.moves));
}
