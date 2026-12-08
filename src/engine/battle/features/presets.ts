/**
 * Rules presets (REVIEW.md C10, P6; gate M1c). One preset per battle kind, plus the format
 * variants (endurance, guard an ally, survive). A `BattleRequest` names a preset; the
 * launcher copies it into the `BattleSetup`.
 *
 * Gate M1c, items in battle (recommended default, combat Q3 option A): unlimited in wild
 * battles, `ITEM_CAP_PER_BATTLE` per battle elsewhere, and using one takes the action. The
 * owner's answer changes only the `ItemPolicy` values below.
 */
import type { BattleKind, BattleRules, CpRules, ItemPolicy } from '../../../contracts/battle';
import { BATTLE_KINDS } from '../../../contracts/battle';
import { type RulesPresetId, rulesPresetId } from '../../../contracts/ids';
import { CP_RULES } from '../../trainers/calls';
import { DEFAULT_TURN_LIMIT } from '../core/constants';

/** Gate M1c: items per battle outside wild battles. */
export const ITEM_CAP_PER_BATTLE = 2;
export const ITEMS_WILD: ItemPolicy = Object.freeze({ kind: 'unlimited' });
export const ITEMS_CAPPED: ItemPolicy = Object.freeze({ kind: 'capped', perBattle: ITEM_CAP_PER_BATTLE });

/** The CP economy is trainers-competition's data (`CP_RULES`; one definition). */
export const DEFAULT_CP: Readonly<CpRules> = CP_RULES;

/** A boss side acts this many times per turn by default (trainers-competition sets real bosses). */
export const BOSS_ACTIONS_PER_TURN = 2;
/** Turns a default survive objective lasts. */
export const SURVIVE_TURNS = 5;

const base: BattleRules = Object.freeze({
  turnLimit: DEFAULT_TURN_LIMIT,
  canRun: false,
  canCapture: false,
  itemPolicy: ITEMS_CAPPED,
  cp: DEFAULT_CP,
  teamPreview: false,
  actionsPerTurn: 1,
  objective: Object.freeze({ kind: 'defeatAll' }),
  carryStamina: false,
  // Owner direction v0.64: every game battle limits voluntary switches and offers a switch.
  switchLimits: true,
  switchOffer: true,
}) as BattleRules;

const rules = (more: Partial<BattleRules>): BattleRules => Object.freeze({ ...base, ...more }) as BattleRules;

/** The preset for each battle kind. */
export const KIND_RULES: Readonly<Record<BattleKind, BattleRules>> = Object.freeze({
  wild: rules({ canRun: true, canCapture: true, itemPolicy: ITEMS_WILD }),
  trainer: rules({}),
  hall: rules({ teamPreview: true }),
  championship: rules({ teamPreview: true }),
  rival: rules({}),
  story: rules({}),
  boss: rules({ actionsPerTurn: BOSS_ACTIONS_PER_TURN }),
  facility: rules({ teamPreview: true }),
});

/** Format variants on top of the kind presets (§17 v0.35; REVIEW P6, N2). */
export const VARIANT_RULES = Object.freeze({
  /** High Council and final stage battles: HP, status and stamina carry over (N2). */
  'championship-endurance': rules({ teamPreview: true, carryStamina: true }),
  /** Keep the Kindrel in side 0's second slot standing (doubles; the ward is the partner's lead). */
  'story-guard-ally': rules({
    objective: Object.freeze({ kind: 'guardAlly', side: 0, slot: 1 }) as BattleRules['objective'],
  }),
  /** Side 0 wins by lasting `SURVIVE_TURNS` turns with a Kindrel standing. */
  'story-survive': rules({
    objective: Object.freeze({ kind: 'survive', turns: SURVIVE_TURNS }) as BattleRules['objective'],
  }),
} satisfies Record<string, BattleRules>);

/** Every preset by id: each battle kind's id is the kind's name. */
export const RULES_PRESETS: ReadonlyMap<RulesPresetId, BattleRules> = new Map([
  ...BATTLE_KINDS.map((k) => [rulesPresetId(k), KIND_RULES[k]] as const),
  ...Object.entries(VARIANT_RULES).map(([id, r]) => [rulesPresetId(id), r] as const),
]);

/** The default preset id for a battle kind. */
export function presetIdFor(kind: BattleKind): RulesPresetId {
  return rulesPresetId(kind);
}

export class UnknownPresetError extends Error {
  override name = 'UnknownPresetError';
}

/** A fresh, mutable copy of a preset's rules. */
export function rulesFor(id: RulesPresetId): BattleRules {
  const r = RULES_PRESETS.get(id);
  if (!r) throw new UnknownPresetError(`unknown rules preset "${id}"`);
  return structuredClone(r) as BattleRules;
}
