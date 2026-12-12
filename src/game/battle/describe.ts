/**
 * Battle events as log lines (ui-ux draft §3.8: plain, short, at most two lines per event).
 * Every event kind the engine emits (core, effects, features) is listed; kinds that only move a
 * bar (stamina, regen) have no line. Unknown kinds have no line either, so a new engine event
 * never breaks the log.
 */
import type { BattleEvent, SideId } from '../../contracts/battle';
import type { ItemId, KindrelUid, MoveId } from '../../contracts/ids';
import type { MajorStatusId } from '../../contracts/statuses';
import { repeatsSaid } from '../ui/spoken';
import { t } from '../ui/strings';
import { bt } from './strings';

export interface DescribeContext {
  nameOf(uid: KindrelUid): string;
  moveName(id: MoveId): string;
  comboName(id: string): string;
  callName(id: string): string;
  itemName(id: ItemId): string;
  /** The Moves a Kindrel brought to the battle (a reveal names them); none when absent. */
  movesOf?(uid: KindrelUid): readonly MoveId[];
  /** The wild battle's foe has no trainer. */
  wild: boolean;
  trainerName: string;
  /**
   * What the world said just before this battle (the trainer's challenge, a cutscene's last
   * lines; track BATTLE-INTRO). The opening line is left out when it would repeat one of them.
   */
  said?: readonly string[];
}

/**
 * A trainer as the battle names it: "<Title> <Name>", the title left out when there is none or
 * when the name already says it ("Champion of the Delta", not "Champion Champion of the Delta";
 * track BATTLE-INTRO).
 */
export function titledName(t: { title?: string; name: string }): string {
  const title = (t.title ?? '').trim();
  const name = t.name.trim();
  if (!title) return name;
  const word = title.split(/\s+/).at(-1)?.toLowerCase() ?? '';
  const first = name.split(/\s+/)[0]?.toLowerCase() ?? '';
  return first === word || name.toLowerCase().startsWith(title.toLowerCase()) ? name : `${title} ${name}`;
}

/**
 * The battle screen's own opening line (track BATTLE-INTRO): a short framing line, "<Title>
 * <Name> wants to battle.", never the trainer's own words (those belong to the world's
 * dialogue, which says them once before the battle). None for a wild battle (its first
 * send-in says "A wild … appeared."), and none when the world has just said that sentence.
 */
export function battleOpening(ctx: Pick<DescribeContext, 'wild' | 'trainerName' | 'said'>): string[] {
  if (ctx.wild) return [];
  const line = bt('ev.battleStart.trainer', { trainer: ctx.trainerName || bt('side.foeName') });
  return repeatsSaid(line, ctx.said ?? []) ? [] : [line];
}

type W = { side: SideId; slot: number; uid: KindrelUid };

/** Every event kind the log knows (the coverage test lists the engine's kinds against it). */
export const DESCRIBED_KINDS = [
  'ability',
  'battleStart',
  'turnStart',
  'switchIn',
  'switchOut',
  'move',
  'tooTired',
  'hits',
  'strain',
  'rest',
  'stamina',
  'exhausted',
  'recovered',
  'noTarget',
  'miss',
  'immune',
  'damage',
  'recoil',
  'faint',
  'regen',
  'turnEnd',
  'battleEnd',
  'status',
  'statusFail',
  'statusDamage',
  'cure',
  'asleep',
  'wake',
  'paralysisStop',
  'flinched',
  'confusedHit',
  'volatile',
  'volatileFail',
  'volatileEnd',
  'stages',
  'heal',
  'effectDamage',
  'weather',
  'terrain',
  'sideCondition',
  'sideConditionFail',
  'sideConditionEnd',
  'blocked',
  'redirect',
  'guardAlly',
  'staminaChange',
  'revive',
  'call',
  'charge',
  'combo',
  'chargeInterrupted',
  'comboStopped',
  'item',
  'capture',
  'run',
  'brace',
  'reveal',
  'surcharge',
] as const;

const statusName = (s: MajorStatusId | 'bound'): string =>
  s === 'bound' ? bt('status.bound') : t(`status.${s}`).toLowerCase();

/** The log lines for one event (none, one or two). */
export function describeEvent(e: BattleEvent, ctx: DescribeContext): string[] {
  const who = e.who as W | undefined;
  const name = who ? ctx.nameOf(who.uid) : '';
  const target = e.target as W | undefined;
  const sideWord = (s: SideId) => (s === 0 ? bt('side.you') : bt('side.foe'));
  const sideName = (s: SideId) => (s === 0 ? bt('side.youName') : bt('side.foeName'));
  switch (e.kind) {
    case 'ability':
      return [`${name} · ${e.ability}`];
    case 'battleStart':
      return battleOpening(ctx);
    case 'switchIn':
      if (!who) return [];
      if (who.side === 0) return [bt('ev.sendInYou', { name })];
      return ctx.wild
        ? [bt('ev.battleStart.wild', { name })]
        : [bt('ev.sendIn', { side: ctx.trainerName, name })];
    case 'switchOut':
      return [bt('ev.switchOut', { name })];
    case 'move':
      return e.combo
        ? [
            bt('ev.comboPart', {
              name,
              move: ctx.moveName(e.moveId as MoveId),
              combo: ctx.comboName(e.combo as string),
            }),
          ]
        : [bt('ev.move', { name, move: ctx.moveName(e.moveId as MoveId) })];
    case 'tooTired':
      return [bt('ev.tooTired', { name, move: ctx.moveName(e.moveId as MoveId) })];
    case 'hits':
      return (e.count as number) > 1 ? [bt('ev.hits', { count: e.count as number })] : [];
    case 'strain':
      return [bt('ev.strain', { name })];
    case 'rest':
      return [bt('ev.rest', { name })];
    case 'exhausted':
      return [bt('ev.exhausted', { name })];
    case 'recovered':
      return [bt('ev.recovered', { name })];
    case 'noTarget':
      return [bt('ev.noTarget')];
    case 'miss':
      return [bt('ev.miss', { name })];
    case 'immune':
      return [bt('ev.immune', { target: target ? ctx.nameOf(target.uid) : '' })];
    case 'damage': {
      const out: string[] = [];
      const eff = e.effectiveness as number;
      if (e.crit) out.push(bt('ev.crit'));
      if (eff > 1) out.push(bt('ev.strong'));
      else if (eff > 0 && eff < 1) out.push(bt('ev.weak'));
      return out.slice(0, 2);
    }
    case 'recoil':
      return [bt('ev.recoil', { name })];
    case 'faint':
      return [bt('ev.faint', { name })];
    case 'battleEnd': {
      const reason = e.reason as string;
      if (reason === 'run') return [bt('ev.battleEnd.run')];
      if (reason === 'capture') return [];
      if (e.winner === 'draw') return [bt('ev.battleEnd.draw')];
      return [e.winner === 0 ? bt('ev.battleEnd.win') : bt('ev.battleEnd.lose')];
    }
    case 'status':
      return [bt('ev.status', { name, status: statusName(e.status as MajorStatusId) })];
    case 'statusFail':
      return [bt('ev.statusFail', { name, status: statusName(e.status as MajorStatusId) })];
    case 'statusDamage':
      return [bt('ev.statusDamage', { name, status: statusName(e.status as MajorStatusId) })];
    case 'cure':
      return [bt('ev.cure', { name, status: statusName(e.status as MajorStatusId) })];
    case 'asleep':
      return [bt('ev.asleep', { name })];
    case 'wake':
      return [bt('ev.wake', { name })];
    case 'paralysisStop':
      return [bt('ev.paralysisStop', { name })];
    case 'flinched':
      return [bt('ev.flinched', { name })];
    case 'confusedHit':
      return [bt('ev.confusedHit', { name })];
    case 'volatile':
      return e.status === 'windup' ? [] : [bt('ev.volatile', { name, status: volatileName(e.status) })];
    case 'volatileFail':
      return [bt('ev.volatileFail', { name })];
    case 'volatileEnd':
      return e.status === 'windup' || e.status === 'flinch'
        ? []
        : [bt('ev.volatileEnd', { name, status: volatileName(e.status).toLowerCase() })];
    case 'stages': {
      const by = e.by as number;
      const stat = t(`stat.${e.stat as 'atk'}`);
      if (by > 0) return [bt('ev.stageUp', { name, stat, count: by })];
      if (by < 0) return [bt('ev.stageDown', { name, stat, count: -by })];
      return [bt('ev.stageNone', { name, stat })];
    }
    case 'heal':
      return [bt('ev.heal', { name })];
    case 'effectDamage':
      return [bt('ev.effectDamage', { name, cause: bt(`cause.${e.cause as 'weather'}`) })];
    case 'weather':
      return [bt('ev.weather', { weather: bt(`weather.${e.weather as 'none'}`) })];
    case 'terrain':
      return e.terrain
        ? [bt('ev.terrain', { terrain: bt(`terrain.${e.terrain as 'mist'}`) })]
        : [bt('ev.terrainEnd')];
    case 'sideCondition':
      return [
        bt('ev.sideCondition', {
          condition: bt(`condition.${e.condition as 'barrier'}`),
          side: sideWord(e.side as SideId).toLowerCase(),
        }),
      ];
    case 'sideConditionFail':
      return [bt('ev.sideConditionFail', { condition: bt(`condition.${e.condition as 'barrier'}`) })];
    case 'sideConditionEnd':
      return [
        bt('ev.sideConditionEnd', {
          condition: bt(`condition.${e.condition as 'barrier'}`),
          side: sideWord(e.side as SideId).toLowerCase(),
        }),
      ];
    case 'blocked':
      return [bt('ev.blocked', { target: target ? ctx.nameOf(target.uid) : '' })];
    case 'redirect':
      return [bt('ev.redirect', { to: ctx.nameOf((e.to as W).uid) })];
    case 'guardAlly':
      return [bt('ev.guardAlly', { name })];
    case 'staminaChange':
      return [(e.amount as number) >= 0 ? bt('ev.staminaUp', { name }) : bt('ev.staminaDown', { name })];
    case 'revive':
      return [bt('ev.revive', { name })];
    case 'call':
      return [bt('ev.call', { side: sideName(e.side as SideId), call: ctx.callName(e.callId as string) })];
    case 'charge': {
      const what = e.comboId ? ctx.comboName(e.comboId as string) : ctx.moveName(e.moveId as MoveId);
      return [bt('ev.charge', { name, what })];
    }
    case 'combo':
      return [bt('ev.combo', { name, combo: ctx.comboName(e.comboId as string) })];
    case 'chargeInterrupted':
      return [bt('ev.chargeInterrupted', { name })];
    case 'comboStopped':
      return [bt('ev.comboStopped', { name })];
    case 'item':
      return [
        bt('ev.item', {
          side: sideName(e.side as SideId),
          item: ctx.itemName(e.itemId as ItemId),
          // An item event names its target (the Kindrel it was used on), not a `who`.
          name: target ? ctx.nameOf(target.uid) : name,
        }),
      ];
    case 'capture': {
      const n = target ? ctx.nameOf(target.uid) : '';
      if (e.caught) return [bt('ev.captureYes', { name: n })];
      // The odds of the throw (parts per million), as a hint after a miss (track curve1).
      const odds = typeof e.odds === 'number' ? e.odds : null;
      if (odds === null || odds <= 0) return [bt('ev.captureNo', { name: n })];
      return [bt('ev.captureNoOdds', { name: n, pct: String(Math.max(1, Math.round(odds / 10_000))) })];
    }
    case 'run':
      return [e.escaped ? bt('ev.runYes') : bt('ev.runNo')];
    case 'brace':
      return [bt('ev.brace', { name })];
    case 'reveal': {
      // Name the Moves in the line itself, so the reveal shows in the ticker and the log (FIX1).
      const moves = e.moves && who ? (ctx.movesOf?.(who.uid) ?? []) : [];
      return [
        moves.length
          ? bt('ev.revealMoves', { name, moves: moves.map((m) => ctx.moveName(m)).join(', ') })
          : bt('ev.reveal', { name }),
      ];
    }
    case 'surcharge':
      return [bt('ev.surcharge', { name })];
    default:
      return [];
  }
}

function volatileName(s: unknown): string {
  const key = `volatile.${String(s)}` as 'volatile.confused';
  return key in VOLATILE_KEYS ? bt(key) : String(s);
}
const VOLATILE_KEYS = {
  'volatile.confused': 1,
  'volatile.flinch': 1,
  'volatile.bound': 1,
  'volatile.provoked': 1,
  'volatile.guarding': 1,
  'volatile.windup': 1,
  'volatile.drawFire': 1,
  'volatile.focused': 1,
};
