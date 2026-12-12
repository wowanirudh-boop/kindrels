import type { Reaction } from '../../../contracts/abilities';
import type { StageStat } from '../../../contracts/battle';
import type { TypeId } from '../../../contracts/ids';
import type { MoveDef } from '../../../contracts/move';
import { reactionFor } from '../../progression/ability';
import type { EffectRuntime } from '../effects/runtime';
import { currentTerrain, currentWeather } from '../field/state';
import { WEATHER_TO_FIELD } from '../field/weather';
import type { CoreEvent, SwitchReason } from './events';
import {
  activeKindrels,
  allyOf,
  type BattleState,
  isAble,
  type KindrelState as K,
  maxHp,
  STAGE_STATS,
  slotOf,
} from './state';

const drops: Partial<Record<Reaction[1], StageStat>> = {
  foeDef: 'def',
  foeSpe: 'spe',
  foeAim: 'accuracy',
  foeAtk: 'atk',
  foeSpa: 'spa',
  foeSpd: 'spd',
};
const boosts: Partial<Record<Reaction[1], StageStat>> = {
  def: 'def',
  spe: 'spe',
  aim: 'accuracy',
  atk: 'atk',
  spa: 'spa',
  spd: 'spd',
};

function ready(k: K) {
  return !k.k.abilityUsed && isAble(k) ? reactionFor(k.k.ability) : undefined;
}

/** Deterministic effects. The public spent flag belongs to this battle copy, so switching never resets it. */
export class Abilities {
  constructor(
    private state: BattleState,
    private fx: EffectRuntime,
    private emit: (event: CoreEvent) => void,
  ) {}
  announce(k: K, slot = slotOf(this.state, k)) {
    if (k.k.ability)
      this.emit({
        kind: 'ability',
        who: { side: k.side, slot, uid: k.k.uid },
        ability: k.k.ability,
      });
  }

  trigger(k: K, when: Reaction[0], other?: K) {
    const r = ready(k);
    if (r?.[0] === when) this.apply(k, r[1], other);
  }

  enter(k: K, reason: SwitchReason) {
    k.abilityEntry = this.state.turn;
    delete k.shootTurn;
    if (reason === 'lead') return;
    this.trigger(k, 'enter');
    this.trigger(k, 'flock', allyOf(this.state, k) ?? k);
    if (reason === 'replacement') this.trigger(k, 'replace');
  }

  end(k: K) {
    const r = ready(k);
    if (!r) return;
    const [when, reward] = r;
    const field = this.state.field;
    const match = () => {
      switch (when) {
        case 'low':
          return k.k.hp * 3 < maxHp(k);
        case 'round':
          return true;
        case 'second':
          return k.turnsActive === 2;
        case 'slowed':
          return k.stages.spe < 0;
        case 'windEnd':
          return field.sides[k.side].followingWind?.turnsLeft === 1;
        case 'grove':
          return currentTerrain(field) === 'overgrowth' && this.fx.isGrounded(k);
        case 'delay':
          if (k.k.hp * 2 > maxHp(k)) {
            delete k.shootTurn;
            return false;
          }
          k.shootTurn ??= this.state.turn + 1;
          return this.state.turn >= k.shootTurn;
        default:
          return when.startsWith('sky ') && when.slice(4) === WEATHER_TO_FIELD[currentWeather(field)];
      }
    };
    if (match()) this.apply(k, reward);
  }

  shield(target: K, eff: number) {
    if (
      target.k.ability !== 'Glacial Vault' ||
      target.k.abilityUsed ||
      target.k.hp !== maxHp(target) ||
      eff <= 1
    )
      return 1;
    this.apply(target, 'frost');
    return 0.75;
  }

  hit(user: K, target: K, type: TypeId | null, physical: boolean, eff: number, move: MoveDef | null) {
    if (user.side === target.side || !move) return;
    const sky = currentWeather(this.state.field);
    const out = ready(user);
    if (out) {
      const [when, reward] = out;
      const matches =
        when === `deal ${type}` ||
        (when.startsWith('tag ') && move.tags.some((t) => t === when.slice(4))) ||
        (when === 'physical' && physical) ||
        (when === 'special' && !physical) ||
        (when === 'strong' && eff > 1) ||
        (when === 'resisted' && eff < 1) ||
        (when === 'weak' && target.k.hp * 2 < maxHp(target)) ||
        (when === 'ambush' && (user.abilityEntry ?? 0) > 0) ||
        (when === 'faster' && user.k.stats.spe < target.k.stats.spe) ||
        (when === 'slower' && user.k.stats.spe > target.k.stats.spe) ||
        (when === 'stormHit' && type === 'electric' && sky === 'storm') ||
        (when === 'galeHit' && type === 'water' && sky === 'gale') ||
        (when === 'groveHit' && type === 'terra' && this.state.field.terrainOverride?.id === 'overgrowth');
      if (matches) this.apply(user, reward, target);
    }
    const incoming = ready(target);
    if (!incoming) return;
    const [when, reward] = incoming;
    if (reward === 'frost') return;
    const matches =
      when === `take ${type}` ||
      (when === 'struck' && physical) ||
      (when === 'blasted' && !physical) ||
      (when === 'touched' && move.tags.includes('contact')) ||
      (when === 'resist' && eff < 1) ||
      (when === 'vulnerable' && eff > 1) ||
      (when === 'arrivalBlast' && !physical && (target.abilityEntry ?? 0) > 0) ||
      (when === 'twice' && target.lastHitTurn === this.state.turn);
    if (when === 'twice') target.lastHitTurn = this.state.turn;
    if (matches) this.apply(target, reward, user);
  }

  private apply(k: K, reward: Reaction[1], other?: K) {
    const fx = this.fx,
      field = this.state.field,
      own = field.sides[k.side],
      foe = field.sides[k.side === 0 ? 1 : 0];
    const relay = reactionFor(k.k.ability)?.[0] === 'relay';
    const who = k.k.ability === 'Flock Call' || relay ? other : k;
    if (!who || !isAble(who)) return;
    const drop = drops[reward],
      boost = boosts[reward];
    if ((drop || reward === 'drain' || reward === 'strip') && (!other || !isAble(other))) return;
    if (drop && other && other.stages[drop] <= -6) return;
    if (boost && who.stages[boost] >= 6) return;
    if (reward === 'energy' && who.k.stamina >= who.k.staminaMax) return;
    if (reward === 'drain' && !other?.k.stamina) return;
    if ((reward === 'heal' || reward === 'regrow') && who.k.hp >= maxHp(who)) return;
    if (reward === 'cure' && !who.k.status) return;
    if (reward === 'strip' && (!other || other.stages.def <= 0)) return;
    if (reward === 'clearHazard' && !own.shards && !own.caltrops) return;
    if (reward === 'screen' && !foe.barrier && !foe.ward) return;
    if (reward === 'clearWind' && !foe.followingWind) return;
    const allies = () => activeKindrels(this.state).filter((a) => a.side === k.side);
    const negative = (a: K) => STAGE_STATS.find((s) => a.stages[s] < 0);
    if (reward === 'teamCure' && !allies().some((a) => a.k.status)) return;
    if (reward === 'teamClean' && !allies().some(negative)) return;
    if (reward === 'clearDrops' && !negative(k)) return;
    if (reward === 'teamEnergy' && !allies().some((a) => a.k.stamina < a.k.staminaMax)) return;
    k.k.abilityUsed = true;
    this.announce(k, slotOf(this.state, relay ? who : k));
    if (drop && other) return fx.changeStage(other, drop, -1);
    if (boost) return fx.changeStage(who, boost, 1);
    switch (reward) {
      case 'energy':
        fx.changeStamina(who, 10);
        break;
      case 'drain':
        if (other) fx.changeStamina(other, -10);
        break;
      case 'heal':
      case 'regrow':
        fx.heal(who, Math.max(1, Math.floor(maxHp(who) / (reward === 'heal' ? 12 : 8))));
        break;
      case 'cure':
        fx.cure(who);
        break;
      case 'sluice':
        fx.changeStage(k, 'def', -1);
        fx.changeStage(k, 'spe', 2);
        break;
      case 'cool':
        fx.changeStage(k, 'spe', -1);
        fx.changeStage(k, 'def', 2);
        break;
      case 'teamCure': {
        const a = allies().find((a) => a.k.status);
        if (a) fx.cure(a);
        break;
      }
      case 'teamEnergy':
        for (const a of allies()) fx.changeStamina(a, 10);
        break;
      case 'teamSpd':
      case 'teamAim':
        for (const a of allies()) fx.changeStage(a, reward === 'teamSpd' ? 'spd' : 'accuracy', 1);
        break;
      case 'clearDrops':
      case 'teamClean':
        for (const a of reward === 'teamClean' ? allies() : [k]) {
          const s = negative(a);
          if (s) fx.changeStage(a, s, 1);
        }
        break;
      case 'tireFoes':
      case 'slowFoes':
        for (const a of activeKindrels(this.state))
          if (a.side !== k.side) {
            if (reward === 'tireFoes') fx.changeStamina(a, -5);
            else fx.changeStage(a, 'spe', -1);
          }
        break;
      case 'strip':
        if (other) fx.changeStage(other, 'def', -1);
        break;
      case 'clearWind':
        delete foe.followingWind;
        break;
      case 'clearHazard':
        if (own.shards) delete own.shards;
        else if (own.caltrops && --own.caltrops.layers === 0) delete own.caltrops;
        break;
      case 'screen':
        if (foe.barrier) delete foe.barrier;
        else delete foe.ward;
        break;
      case 'extend':
        if (field.terrainOverride) field.terrainOverride.turnsLeft++;
        break;
    }
  }
}
