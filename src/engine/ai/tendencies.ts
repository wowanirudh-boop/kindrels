/**
 * Adaptation memory (trainers-competition draft §3.2; tier 4 and named trainers on Master).
 * `PlayerTendencies` records the player's observed public behaviour: switch rate, lead
 * types, physical/special ratio, combo openers and Call frequency. It is updated from public
 * battles only (battle events the NPCs could watch, and the Kindrels that appeared on the
 * field), and it changes team selection and profile weights only, never stats.
 */
import type { BattleData, BattleEvent, BattleKindrel, SideId } from '../../contracts/battle';
import type { KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import { effectiveness } from '../battle/types';
import { ADAPT_LIMIT, type ProfileWeightKey, type ProfileWeights, scaleProfile } from './profiles';

export interface PlayerTendencies {
  battles: number;
  /** Player turns observed. */
  turns: number;
  /** Voluntary switches (Withdraw included). */
  switches: number;
  /** Lead types, counted once per battle per type. */
  leadTypes: Partial<Record<TypeId, number>>;
  physical: number;
  special: number;
  /** First components of the combos the player started. */
  comboOpeners: Partial<Record<MoveId, number>>;
  combos: number;
  calls: number;
}

export function emptyTendencies(): PlayerTendencies {
  return {
    battles: 0,
    turns: 0,
    switches: 0,
    leadTypes: {},
    physical: 0,
    special: 0,
    comboOpeners: {},
    combos: 0,
    calls: 0,
  };
}

export interface ObservedBattle {
  events: readonly BattleEvent[];
  /** The player's side in that battle. */
  side: SideId;
  /** The player's roster as the battle saw it (only Kindrels that appeared are read). */
  roster: readonly BattleKindrel[];
  data: BattleData;
}

interface Who {
  side: SideId;
  uid: KindrelUid;
}

/** The tendencies after one more public battle (a new object; the input is not changed). */
export function observeBattle(t: PlayerTendencies, b: ObservedBattle): PlayerTendencies {
  const out: PlayerTendencies = {
    ...t,
    leadTypes: { ...t.leadTypes },
    comboOpeners: { ...t.comboOpeners },
    battles: t.battles + 1,
  };
  const byUid = new Map(b.roster.map((k) => [k.uid, k]));
  const leadTypes = new Set<TypeId>();
  for (const e of b.events) {
    const who = e.who as Who | undefined;
    const mine = who?.side === b.side;
    switch (e.kind) {
      case 'turnStart':
        out.turns++;
        break;
      case 'switchIn':
        if (!mine) break;
        if (e.reason === 'lead') for (const ty of byUid.get((who as Who).uid)?.types ?? []) leadTypes.add(ty);
        else if (e.reason === 'switch') out.switches++;
        break;
      case 'move': {
        if (!mine || e.combo !== undefined) break;
        const m = b.data.moves.get(e.moveId as MoveId);
        if (m?.category === 'physical') out.physical++;
        else if (m?.category === 'special') out.special++;
        break;
      }
      case 'combo': {
        if (!mine) break;
        out.combos++;
        const k = byUid.get((who as Who).uid);
        const opener =
          k?.combos.find((c) => c.comboId === e.comboId)?.components[0] ??
          b.data.combos.get(e.comboId as never)?.components[0];
        if (opener) out.comboOpeners[opener] = (out.comboOpeners[opener] ?? 0) + 1;
        break;
      }
      case 'call':
        if (e.side === b.side) out.calls++;
        break;
      default:
        break;
    }
  }
  for (const ty of leadTypes) out.leadTypes[ty] = (out.leadTypes[ty] ?? 0) + 1;
  return out;
}

/** Derived rates (0 when nothing has been observed). */
export function tendencyRates(t: PlayerTendencies) {
  const turns = Math.max(1, t.turns);
  const attacks = t.physical + t.special;
  return {
    switchRate: t.switches / turns,
    physicalRatio: attacks > 0 ? t.physical / attacks : 0.5,
    comboRate: t.combos / turns,
    callRate: t.calls / turns,
  };
}

/** Battles of evidence for full-strength adaptation. */
export const ADAPT_CONFIDENCE_BATTLES = 3;

/**
 * Profile weights adapted to the player (design document §20 examples): punish frequent
 * switching with setup and pressure, answer physical-heavy teams with statuses (burn), and
 * frequent combo openers with Calls (Disrupt) and caution. Each weight moves at most
 * `ADAPT_LIMIT`× either way.
 */
export function adaptProfile(p: ProfileWeights, t: PlayerTendencies): ProfileWeights {
  if (t.battles === 0) return p;
  const conf = Math.min(1, t.battles / ADAPT_CONFIDENCE_BATTLES);
  const r = tendencyRates(t);
  const bound = (x: number) => Math.max(1 / ADAPT_LIMIT, Math.min(ADAPT_LIMIT, 1 + conf * (x - 1)));
  const mul: Partial<Record<ProfileWeightKey, number>> = {
    setup: bound(1 + Math.min(0.5, r.switchRate * 2)),
    aggression: bound(1 + Math.min(0.3, r.switchRate)),
    status: bound(1 + Math.max(0, Math.abs(r.physicalRatio - 0.5) - 0.1)),
    callUse: bound(1 + Math.min(0.5, r.comboRate * 3)),
    risk: bound(1 - Math.min(0.3, r.comboRate * 2)),
    switching: bound(1 + Math.min(0.3, r.callRate)),
  };
  return scaleProfile(p, mul);
}

/** How well a Kindrel answers the player's usual leads: resists them and hits them hard. */
export function leadScore(k: BattleKindrel, t: PlayerTendencies, data: BattleData): number {
  const leads = Object.entries(t.leadTypes) as [TypeId, number][];
  const total = leads.reduce((a, [, n]) => a + n, 0);
  if (total === 0) return 0;
  const r = tendencyRates(t);
  let score = 0;
  for (const [ty, n] of leads) {
    const w = n / total;
    const taken = effectiveness(data.typeChart, ty, k.types, k.ability);
    let dealt = 0;
    for (const em of k.moves) {
      const m = data.moves.get(em.moveId);
      if (m && m.category !== 'status') dealt = Math.max(dealt, effectiveness(data.typeChart, m.type, [ty]));
    }
    score += w * (dealt - taken);
  }
  // Physical-heavy players meet the sturdier defence.
  const def = k.stats.def / Math.max(1, k.stats.def + k.stats.spd);
  return score + (r.physicalRatio - 0.5) * (def - 0.5);
}

/** The roster index of the best lead against the player (tier 4: "picks its lead from scouting"). */
export function pickLead(roster: readonly BattleKindrel[], t: PlayerTendencies, data: BattleData): number {
  let best = 0;
  let bestScore = Number.NEGATIVE_INFINITY;
  roster.forEach((k, i) => {
    if (k.hp <= 0) return;
    const s = leadScore(k, t, data);
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  });
  return best;
}

/** The roster with the scouted lead first (the engine leads with the first able Kindrel). */
export function orderForLead(
  roster: readonly BattleKindrel[],
  t: PlayerTendencies,
  data: BattleData,
): BattleKindrel[] {
  const i = pickLead(roster, t, data);
  return [roster[i] as BattleKindrel, ...roster.filter((_, j) => j !== i)];
}

/** Team selection: the `size` candidates that answer the player best (stable for ties). */
export function selectTeam(
  candidates: readonly BattleKindrel[],
  size: number,
  t: PlayerTendencies,
  data: BattleData,
): BattleKindrel[] {
  return candidates
    .map((k, i) => ({ k, i, s: leadScore(k, t, data) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, size)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.k);
}
