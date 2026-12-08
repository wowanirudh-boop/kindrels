/**
 * Checks for Call, class and archetype data beyond what the content registry checks (shapes,
 * numbers and effect kinds). Each returns a list of problems; an empty list means valid.
 */
import { BATTLE_FORMATS, type CallDef } from '../../contracts/battle';
import type { CallId } from '../../contracts/ids';
import { TARGETS } from '../../contracts/move';
import { type ArchetypeDef, TALENT_ALLOWANCE } from '../../contracts/talent';
import type { TrainerClassDef } from '../../contracts/trainer';
import type { EffectRegistry } from '../battle/effects';
import { CP_RULES } from './calls';

/** Every class grants exactly this many passives and enhanced Calls (draft §3.3). */
export const CLASS_PASSIVES = 1;
export const CLASS_ENHANCED_CALLS = 2;

/** The effect source class passives are checked against (an always-on effect of the class). */
export const CLASS_PASSIVE_SOURCE = 'class';

export function validateCall(call: CallDef, effects: EffectRegistry): string[] {
  const at = `call ${call.id}`;
  const out: string[] = [];
  if (!call.name) out.push(`${at}: missing name`);
  if (!Number.isInteger(call.cpCost) || call.cpCost < 0 || call.cpCost > CP_RULES.max)
    out.push(`${at}: cpCost must be an integer in 0..${CP_RULES.max}`);
  if (call.timing !== 'command' && call.timing !== 'reaction') out.push(`${at}: bad timing`);
  if (call.timing === 'reaction' && !call.trigger) out.push(`${at}: a reaction needs a trigger`);
  if (!(TARGETS as readonly string[]).includes(call.target)) out.push(`${at}: bad target ${call.target}`);
  if (call.formats.length === 0) out.push(`${at}: legal in no format`);
  for (const f of call.formats)
    if (!(BATTLE_FORMATS as readonly string[]).includes(f)) out.push(`${at}: bad format ${f}`);
  if (new Set(call.formats).size !== call.formats.length) out.push(`${at}: repeated format`);
  out.push(...effects.validateAll(call.effects, 'call', at));
  return out;
}

export function validateClass(
  cls: TrainerClassDef,
  calls: ReadonlyMap<CallId, CallDef>,
  effects: EffectRegistry,
): string[] {
  const at = `class ${cls.id}`;
  const out: string[] = [];
  if (!cls.name) out.push(`${at}: missing name`);
  if (!cls.fieldPerk) out.push(`${at}: missing field perk`);
  if (cls.passive.length !== CLASS_PASSIVES) out.push(`${at}: needs exactly ${CLASS_PASSIVES} passive`);
  for (const [i, p] of cls.passive.entries()) {
    if (p.kind === 'extraTier4') {
      if (!Number.isInteger(p.count) || p.count < 1 || p.count > TALENT_ALLOWANCE.tier4)
        out.push(`${at}: passive[${i}] extraTier4 count must be in 1..${TALENT_ALLOWANCE.tier4}`);
    } else out.push(...effects.validateAll(p.effects, CLASS_PASSIVE_SOURCE, `${at} passive[${i}]`));
  }
  out.push(
    ...effects.validateAll(cls.fieldPerkEffects ?? [], CLASS_PASSIVE_SOURCE, `${at} fieldPerkEffects`),
  );
  if (cls.enhancedCalls.length !== CLASS_ENHANCED_CALLS)
    out.push(`${at}: needs exactly ${CLASS_ENHANCED_CALLS} enhanced Calls`);
  if (new Set(cls.enhancedCalls).size !== cls.enhancedCalls.length) out.push(`${at}: repeated enhanced Call`);
  for (const id of cls.enhancedCalls) if (!calls.has(id)) out.push(`${at}: unknown Call ${id}`);
  for (const [id, mods] of Object.entries(cls.callMods) as [CallId, CallDef['effects'] | undefined][]) {
    if (!cls.enhancedCalls.includes(id)) out.push(`${at}: callMods for ${id}, which is not enhanced`);
    out.push(...effects.validateAll(mods, 'call', `${at} callMods.${id}`));
  }
  return out;
}

/** Talent path costs per tier (creatures-progression draft §3.9). */
export const TALENT_TIER_COST: Readonly<Record<1 | 2 | 3 | 4 | 5, number>> = Object.freeze({
  1: 5,
  2: 15,
  3: 30,
  4: 60,
  5: 100,
});

export function validateArchetype(a: ArchetypeDef, effects: EffectRegistry): string[] {
  const at = `archetype ${a.id}`;
  const out: string[] = [];
  if (!a.name) out.push(`${at}: missing name`);
  if (a.nodes.length === 0) out.push(`${at}: no nodes`);
  const ids = new Set<string>();
  for (const n of a.nodes) {
    if (ids.has(n.id)) out.push(`${at}: repeated node ${n.id}`);
    ids.add(n.id);
    if (n.cost !== TALENT_TIER_COST[n.tier])
      out.push(`${at}: node ${n.id} tier ${n.tier} must cost ${TALENT_TIER_COST[n.tier]}`);
    if (n.effects.length === 0) out.push(`${at}: node ${n.id} has no effects`);
    out.push(...effects.validateAll(n.effects, 'talent', `${at} node ${n.id}`));
  }
  if (a.nodes.filter((n) => n.tier === 5).length > 1) out.push(`${at}: more than one capstone`);
  return out;
}
