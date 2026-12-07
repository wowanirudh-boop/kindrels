/**
 * Validation of the move catalog against `MoveDef` (REVIEW.md C5) and the catalog's own
 * rules: power ceilings by learn tier, tag–effect agreement, variant bounds, and coverage
 * of every type at every learn tier so level learnsets can be built for any type.
 */
import { ANATOMY_TAGS } from '../../../contracts/art';
import { CONTENT_ID_PATTERN, isTypeId, TYPE_IDS, type TypeId } from '../../../contracts/ids';
import {
  COMBO_ROLES,
  type EffectSpec,
  type LearnTier,
  MASTERY_TRACKS,
  MOVE_CATEGORIES,
  MOVE_TAGS,
  type MoveDef,
  STAMINA_TIERS,
  TARGETS,
} from '../../../contracts/move';
import { MIN_STAMINA_COST_MUL } from '../../battle/core/constants';
import { effectSpecProblems, HAZARD_SIDE_CONDITIONS } from './effectKinds';

export const MOVE_ISSUE_CODES = [
  'move-schema',
  'move-rule',
  'move-variant',
  'move-effect',
  'catalog-duplicate',
  'catalog-coverage',
] as const;
export type MoveIssueCode = (typeof MOVE_ISSUE_CODES)[number];

export interface MoveIssue {
  code: MoveIssueCode;
  moveId?: string;
  message: string;
}

export const LEARN_TIERS: readonly LearnTier[] = [1, 2, 3, 4, 5, 6];
/** The highest power a damaging move may have at each learn tier (I..VI). */
export const MAX_POWER_BY_LEARN_TIER: readonly number[] = Object.freeze([50, 65, 80, 95, 110, 140]);
/** The lowest power of a damaging move (multi-hit moves count per hit). */
export const MIN_POWER = 10;
/** Damaging moves of the `basic` stamina tier stay at or below this power. */
export const BASIC_MAX_POWER = 60;
/** `powerful` stamina moves start at this learn tier. */
export const POWERFUL_MIN_LEARN_TIER: LearnTier = 4;
/** Longest display name, for the move grid. */
export const MOVE_NAME_MAX = 20;
export const PRIORITY_RANGE = 5;
/** Variant bounds: at most +50% power, +20 accuracy; cost multiplier down to combat's floor. */
export const VARIANT_MAX_POWER_MUL = 1.5;
export const VARIANT_MAX_ACCURACY_ADD = 20;

/** Coverage: moves per type per learn tier, and how many of them need no anatomy. */
export const MIN_MOVES_PER_TYPE_TIER = 2;
export const MIN_UNRESTRICTED_PER_TYPE_TIER = 1;

/** Targets that cannot miss, so their status moves carry `accuracy: null`. */
const SELF_SIDE_TARGETS: readonly string[] = ['self', 'ally', 'selfOrAlly', 'ownSide', 'field'];

const inList = (list: readonly string[], v: unknown) => typeof v === 'string' && list.includes(v);
const hasKind = (effects: readonly EffectSpec[], kind: string) => effects.some((e) => e.kind === kind);

/** Problems with one move; empty when it is valid. */
export function moveIssues(m: MoveDef): MoveIssue[] {
  const out: MoveIssue[] = [];
  const at = `move "${m.id}"`;
  const schema = (msg: string) => out.push({ code: 'move-schema', moveId: m.id, message: `${at}: ${msg}` });
  const rule = (msg: string) => out.push({ code: 'move-rule', moveId: m.id, message: `${at}: ${msg}` });

  if (typeof m.id !== 'string' || !CONTENT_ID_PATTERN.test(m.id)) schema('id is not lower-case kebab case');
  if (typeof m.name !== 'string' || m.name.trim() === '' || m.name.length > MOVE_NAME_MAX)
    schema(`name must be 1–${MOVE_NAME_MAX} characters`);
  if (!isTypeId(m.type)) schema(`unknown type "${m.type}"`);
  if (!inList(MOVE_CATEGORIES, m.category)) schema(`unknown category "${m.category}"`);
  if (!inList(STAMINA_TIERS, m.staminaTier)) schema(`unknown stamina tier "${m.staminaTier}"`);
  if (!inList(TARGETS, m.target)) schema(`unknown target "${m.target}"`);
  if (!inList(COMBO_ROLES, m.comboRole)) schema(`unknown combo role "${m.comboRole}"`);
  if (!inList(MASTERY_TRACKS, m.masteryTrack)) schema(`unknown mastery track "${m.masteryTrack}"`);
  if (!LEARN_TIERS.includes(m.learnTier)) schema(`learn tier ${m.learnTier} is not 1–6`);
  if (!Number.isInteger(m.priority) || Math.abs(m.priority) > PRIORITY_RANGE)
    schema(`priority ${m.priority} is not an integer in −${PRIORITY_RANGE}..${PRIORITY_RANGE}`);
  if (m.accuracy !== null && !(Number.isInteger(m.accuracy) && m.accuracy >= 1 && m.accuracy <= 100))
    schema(`accuracy ${m.accuracy} is not null or an integer 1–100`);
  for (const t of m.tags) if (!inList(MOVE_TAGS, t)) schema(`unknown tag "${t}"`);
  if (new Set(m.tags).size !== m.tags.length) schema('repeats a tag');
  for (const a of m.requires) if (!inList(ANATOMY_TAGS, a)) schema(`unknown anatomy tag "${a}"`);
  if (new Set(m.requires).size !== m.requires.length) schema('repeats an anatomy tag');

  // Power and stamina.
  if (m.category === 'status') {
    if (m.power !== 0) rule('status moves have power 0');
    if (m.masteryTrack === 'power') rule('status moves cannot use the power mastery track');
    if (SELF_SIDE_TARGETS.includes(m.target) && m.accuracy !== null)
      rule(`a status move targeting ${m.target} cannot miss (accuracy null)`);
  } else {
    const max = MAX_POWER_BY_LEARN_TIER[m.learnTier - 1] ?? 0;
    if (!Number.isInteger(m.power) || m.power < MIN_POWER || m.power > max || m.power % 5 !== 0)
      rule(`power ${m.power} is not a multiple of 5 in ${MIN_POWER}–${max} for learn tier ${m.learnTier}`);
    if (m.staminaTier === 'basic' && m.power > BASIC_MAX_POWER)
      rule(`basic-tier moves have power ≤ ${BASIC_MAX_POWER}`);
    if (m.staminaTier === 'defensive') rule('damaging moves are not defensive-tier');
  }
  if (m.staminaTier === 'powerful' && m.learnTier < POWERFUL_MIN_LEARN_TIER)
    rule(`powerful moves start at learn tier ${POWERFUL_MIN_LEARN_TIER}`);
  if (m.masteryTrack === 'accuracy' && (m.accuracy === null || m.accuracy >= 100))
    rule('the accuracy mastery track needs a move that can miss');

  // Tags agree with effects.
  const tagged = (tag: string) => (m.tags as readonly string[]).includes(tag);
  const agree = (tag: string, has: boolean) => {
    if (tagged(tag) !== has) rule(`the "${tag}" tag and the move's effects disagree`);
  };
  agree('heal', hasKind(m.effects, 'heal'));
  agree('drain', hasKind(m.effects, 'drain'));
  agree('recoil', hasKind(m.effects, 'recoil'));
  agree('weather', hasKind(m.effects, 'weather'));
  agree('terrain', hasKind(m.effects, 'terrain'));
  agree(
    'hazard',
    m.effects.some((e) => e.kind === 'sideCondition' && HAZARD_SIDE_CONDITIONS.includes(e.id as string)),
  );
  // Priority attacks carry the tag; guard moves go first without it.
  if (tagged('priority') ? m.priority <= 0 : m.priority > 0 && m.category !== 'status')
    rule(`the "priority" tag and the move's priority disagree`);
  if (tagged('guard') && (m.category !== 'status' || m.staminaTier !== 'defensive'))
    rule('guard moves are defensive-tier status moves');
  if (tagged('contact') && m.category !== 'physical') rule('only physical moves make contact');

  for (const e of m.effects)
    for (const p of effectSpecProblems(e))
      out.push({ code: 'move-effect', moveId: m.id, message: `${at}: ${p}` });

  // Variants.
  const variantIds = new Set<string>();
  for (const v of m.variants) {
    const bad = (msg: string) =>
      out.push({ code: 'move-variant', moveId: m.id, message: `${at} variant "${v.id}": ${msg}` });
    if (!CONTENT_ID_PATTERN.test(v.id)) bad('id is not lower-case kebab case');
    if (variantIds.has(v.id)) bad('repeats a variant id');
    variantIds.add(v.id);
    if (!v.name?.trim()) bad('has no name');
    const changes = [v.powerMul, v.accuracyAdd, v.staminaCostMul].filter((x) => x !== undefined).length;
    if (changes === 0 && !v.effects?.length) bad('changes nothing');
    if (
      v.powerMul !== undefined &&
      (m.category === 'status' || v.powerMul <= 1 || v.powerMul > VARIANT_MAX_POWER_MUL)
    )
      bad(`powerMul must be in (1, ${VARIANT_MAX_POWER_MUL}] on a damaging move`);
    if (
      v.accuracyAdd !== undefined &&
      (m.accuracy === null ||
        !Number.isInteger(v.accuracyAdd) ||
        v.accuracyAdd < 1 ||
        v.accuracyAdd > VARIANT_MAX_ACCURACY_ADD)
    )
      bad(`accuracyAdd must be 1–${VARIANT_MAX_ACCURACY_ADD} on a move that can miss`);
    if (v.staminaCostMul !== undefined && (v.staminaCostMul < MIN_STAMINA_COST_MUL || v.staminaCostMul >= 1))
      bad(`staminaCostMul must be in [${MIN_STAMINA_COST_MUL}, 1)`);
    for (const e of v.effects ?? []) for (const p of effectSpecProblems(e)) bad(p);
  }
  return out;
}

/** Moves per type and learn tier: `[type][tier − 1]`, all moves and those needing no anatomy. */
export function catalogCoverage(
  moves: Iterable<MoveDef>,
): Record<TypeId, { all: number[]; unrestricted: number[] }> {
  const out = Object.fromEntries(
    TYPE_IDS.map((t) => [t, { all: [0, 0, 0, 0, 0, 0], unrestricted: [0, 0, 0, 0, 0, 0] }]),
  ) as Record<TypeId, { all: number[]; unrestricted: number[] }>;
  for (const m of moves) {
    const row = out[m.type];
    if (!row || !LEARN_TIERS.includes(m.learnTier)) continue;
    row.all[m.learnTier - 1] = (row.all[m.learnTier - 1] ?? 0) + 1;
    if (m.requires.length === 0)
      row.unrestricted[m.learnTier - 1] = (row.unrestricted[m.learnTier - 1] ?? 0) + 1;
  }
  return out;
}

/** Every move's problems plus catalog-wide ones: duplicate names and variant ids, and coverage. */
export function moveCatalogIssues(moves: Iterable<MoveDef>): MoveIssue[] {
  const list = [...moves];
  const out = list.flatMap(moveIssues);
  const names = new Map<string, string>();
  const variants = new Map<string, string>();
  for (const m of list) {
    const key = m.name.trim().toLowerCase();
    const prev = names.get(key);
    if (prev)
      out.push({
        code: 'catalog-duplicate',
        moveId: m.id,
        message: `"${m.name}" is also the name of "${prev}"`,
      });
    else names.set(key, m.id);
    for (const v of m.variants) {
      const owner = variants.get(v.id);
      if (owner && owner !== m.id)
        out.push({
          code: 'catalog-duplicate',
          moveId: m.id,
          message: `variant id "${v.id}" is also used by "${owner}"`,
        });
      else variants.set(v.id, m.id);
    }
  }
  const cov = catalogCoverage(list);
  for (const t of TYPE_IDS)
    for (const tier of LEARN_TIERS) {
      const all = cov[t].all[tier - 1] ?? 0;
      const free = cov[t].unrestricted[tier - 1] ?? 0;
      if (all < MIN_MOVES_PER_TYPE_TIER || free < MIN_UNRESTRICTED_PER_TYPE_TIER)
        out.push({
          code: 'catalog-coverage',
          message: `${t} has ${all} move(s) at learn tier ${tier} (${free} without anatomy needs); needs ${MIN_MOVES_PER_TYPE_TIER} (${MIN_UNRESTRICTED_PER_TYPE_TIER})`,
        });
    }
  return out;
}
