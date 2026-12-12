/**
 * What the battle view shows, slot by slot (REVIEW C13): rebuilt from the player's side view at
 * every prompt, and moved forward event by event while a turn plays, so bars and badges change
 * when the log says they do. Only public information is shown for the foe: its bars have no
 * numbers, and its stamina and HP are shown as fractions.
 */
import type {
  BattleEvent,
  BattleKindrel,
  BattleSetup,
  PublicKindrelView,
  SideId,
  SideView,
  StageStat,
} from '../../contracts/battle';
import type { FormId, KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import type { MajorStatusId, VolatileStatusId } from '../../contracts/statuses';

export interface SlotDisplay {
  ability?: BattleKindrel['ability'];
  abilityUsed?: boolean;
  uid: KindrelUid;
  formId: FormId;
  name: string;
  level: number;
  types: readonly TypeId[];
  hp: number;
  maxHp: number;
  stamina: number;
  staminaMax: number;
  status: MajorStatusId | null;
  stages: Partial<Record<StageStat, number>>;
  volatiles: VolatileStatusId[];
  /** Expertise bonus against the opposing side, as a fraction (C8), or null. */
  expertise: number | null;
  expertiseTypes: readonly TypeId[];
  revealedMoves: MoveId[];
  fainted: boolean;
}

export type PartyPip = 'ok' | 'status' | 'fainted';

export interface SideDisplay {
  slots: (SlotDisplay | null)[];
  cp: number;
  party: PartyPip[];
}

export interface DisplayState {
  turn: number;
  sides: [SideDisplay, SideDisplay];
}

type W = { side: SideId; slot: number; uid: KindrelUid };

/** The roster facts the view may show: the form, level and types of a Kindrel once it is seen. */
export class Roster {
  private readonly byUid = new Map<KindrelUid, { k: BattleKindrel; side: SideId; index: number }>();
  constructor(
    readonly setup: BattleSetup,
    readonly nameOfForm: (id: FormId) => string,
  ) {
    setup.sides.forEach((s, side) => {
      s.roster.forEach((k, index) => {
        this.byUid.set(k.uid, { k, side: side as SideId, index });
      });
    });
  }
  get(uid: KindrelUid) {
    return this.byUid.get(uid);
  }
  name(uid: KindrelUid): string {
    const e = this.byUid.get(uid);
    return e ? this.nameOfForm(e.k.formId) : String(uid);
  }
  size(side: SideId): number {
    return this.setup.sides[side].roster.length;
  }
}

export class BattleDisplay {
  readonly state: DisplayState;
  /** HP, status and stamina of every Kindrel by uid (for the party pips and switch-ins). */
  private readonly hp = new Map<KindrelUid, number>();
  private readonly status = new Map<KindrelUid, MajorStatusId | null>();

  constructor(private readonly roster: Roster) {
    const side = (s: SideId): SideDisplay => ({
      slots: [],
      cp: roster.setup.rules.cp.start,
      party: roster.setup.sides[s].roster.map(() => 'ok'),
    });
    this.state = { turn: 0, sides: [side(0), side(1)] };
    for (const s of roster.setup.sides)
      for (const k of s.roster) {
        this.hp.set(k.uid, k.hp);
        this.status.set(k.uid, k.status);
      }
    this.pips();
  }

  slot(side: SideId, slot: number): SlotDisplay | null {
    return this.state.sides[side].slots[slot] ?? null;
  }

  private fresh(uid: KindrelUid): SlotDisplay | null {
    const e = this.roster.get(uid);
    if (!e) return null;
    const k = e.k;
    return {
      uid,
      formId: k.formId,
      ...(k.ability && { ability: k.ability }),
      name: this.roster.name(uid),
      level: k.level,
      types: k.types,
      hp: this.hp.get(uid) ?? k.hp,
      maxHp: k.stats.hp,
      stamina: k.stamina,
      staminaMax: k.staminaMax,
      status: this.status.get(uid) ?? null,
      stages: {},
      volatiles: [],
      expertise: null,
      expertiseTypes: [],
      revealedMoves: [],
      fainted: (this.hp.get(uid) ?? k.hp) <= 0,
    };
  }

  private find(uid: KindrelUid): SlotDisplay | null {
    for (const s of this.state.sides) for (const d of s.slots) if (d?.uid === uid) return d;
    return null;
  }

  private pips(): void {
    this.roster.setup.sides.forEach((s, side) => {
      this.state.sides[side as SideId].party = s.roster.map((k) => {
        const hp = this.hp.get(k.uid) ?? k.hp;
        if (hp <= 0) return 'fainted';
        return this.status.get(k.uid) ? 'status' : 'ok';
      });
    });
  }

  /** Rebuilds from the player's view (authoritative at each prompt). */
  sync(view: SideView): void {
    this.state.turn = view.field.turn;
    const own = this.state.sides[view.side];
    own.cp = view.own.cp;
    own.slots = view.own.active.map((k) => {
      if (!k) return null;
      const d = this.fresh(k.uid);
      if (!d) return null;
      this.hp.set(k.uid, k.kindrel.hp);
      this.status.set(k.uid, k.status);
      return {
        ...d,
        abilityUsed: !!k.abilityUsed,
        hp: k.kindrel.hp,
        maxHp: k.kindrel.stats.hp,
        stamina: k.kindrel.stamina,
        staminaMax: k.kindrel.staminaMax,
        status: k.status,
        stages: { ...k.stages },
        volatiles: [...k.volatiles],
        expertise: k.expertiseBonus || null,
        expertiseTypes: this.foeTypes(view),
        revealedMoves: [...k.revealedMoves],
        fainted: k.kindrel.hp <= 0,
      };
    });
    for (const b of view.own.bench) {
      this.hp.set(b.uid, b.kindrel.hp);
      this.status.set(b.uid, b.status);
    }
    const foe = this.state.sides[view.side === 0 ? 1 : 0];
    foe.cp = view.foe.cp;
    foe.slots = view.foe.active.map((k) => (k ? this.fromPublic(k, view) : null));
    this.pips();
  }

  private foeTypes(view: SideView): TypeId[] {
    const f = view.foe.active.find((k) => k && k.hpPct > 0);
    return f ? [...f.types] : [];
  }

  private fromPublic(k: PublicKindrelView, view: SideView): SlotDisplay | null {
    const d = this.fresh(k.uid);
    if (!d) return null;
    const hp = Math.round((k.hpPct / 100) * d.maxHp);
    this.hp.set(k.uid, k.hpPct > 0 ? Math.max(1, hp) : 0);
    this.status.set(k.uid, k.status);
    const own = view.own.active.find((o) => o && o.kindrel.hp > 0);
    return {
      ...d,
      abilityUsed: !!k.abilityUsed,
      hp: k.hpPct > 0 ? Math.max(1, hp) : 0,
      stamina: Math.round((k.staminaPct / 100) * d.staminaMax),
      status: k.status,
      stages: { ...k.stages },
      volatiles: [...k.volatiles],
      expertise: k.expertiseBonus || null,
      expertiseTypes: own ? [...own.types] : [],
      revealedMoves: [...k.revealedMoves],
      fainted: k.hpPct <= 0,
    };
  }

  /** Moves the display one event forward. Returns the uids whose plates changed. */
  apply(e: BattleEvent): KindrelUid[] {
    const who = e.who as W | undefined;
    const setHp = (w: W | undefined, hp: unknown) => {
      if (!w || typeof hp !== 'number') return [];
      this.hp.set(w.uid, hp);
      const d = this.find(w.uid);
      if (d) {
        d.hp = hp;
        d.fainted = hp <= 0;
      }
      this.pips();
      return [w.uid];
    };
    const onWho = (fn: (d: SlotDisplay) => void): KindrelUid[] => {
      if (!who) return [];
      const d = this.find(who.uid);
      if (d) fn(d);
      return [who.uid];
    };
    switch (e.kind) {
      case 'turnStart':
        this.state.turn = e.turn as number;
        return [];
      case 'switchIn': {
        if (!who) return [];
        const d = this.fresh(who.uid);
        if (d) {
          d.hp = e.hp as number;
          d.stamina = e.stamina as number;
          d.fainted = d.hp <= 0;
          this.hp.set(who.uid, d.hp);
        }
        this.state.sides[who.side].slots[who.slot] = d;
        this.pips();
        return [who.uid];
      }
      case 'switchOut':
        if (who) this.state.sides[who.side].slots[who.slot] = null;
        return who ? [who.uid] : [];
      case 'damage':
        return setHp(e.target as W, e.hp);
      case 'recoil':
      case 'statusDamage':
      case 'confusedHit':
      case 'effectDamage':
      case 'heal':
      case 'revive':
        return setHp(who, e.hp);
      case 'faint':
        return setHp(who, 0);
      case 'stamina':
      case 'staminaChange':
        return onWho((d) => {
          d.stamina = e.stamina as number;
        });
      case 'regen': {
        const uid = e.uid as KindrelUid;
        const d = this.find(uid);
        if (d) d.stamina = e.stamina as number;
        return [uid];
      }
      case 'status':
        if (who) this.status.set(who.uid, e.status as MajorStatusId);
        this.pips();
        return onWho((d) => {
          d.status = e.status as MajorStatusId;
        });
      case 'cure':
        if (who) this.status.set(who.uid, null);
        this.pips();
        return onWho((d) => {
          d.status = null;
        });
      case 'volatile':
        return onWho((d) => {
          const s = e.status as VolatileStatusId;
          if (!d.volatiles.includes(s)) d.volatiles.push(s);
        });
      case 'volatileEnd':
        return onWho((d) => {
          d.volatiles = d.volatiles.filter((v) => v !== e.status);
        });
      case 'stages':
        return onWho((d) => {
          d.stages = { ...d.stages, [e.stat as StageStat]: e.stage as number };
        });
      case 'move':
        return onWho((d) => {
          const id = e.moveId as MoveId;
          if (!d.revealedMoves.includes(id)) d.revealedMoves.push(id);
          d.volatiles = d.volatiles.filter((v) => v !== 'windup');
        });
      // A charge (shown with the 'windup' badge) ends when it resolves or breaks.
      case 'charge':
        return onWho((d) => {
          if (!d.volatiles.includes('windup')) d.volatiles.push('windup');
        });
      case 'combo':
      case 'chargeInterrupted':
      case 'comboStopped':
        return onWho((d) => {
          d.volatiles = d.volatiles.filter((v) => v !== 'windup');
        });
      case 'call': {
        const side = e.side as SideId;
        this.state.sides[side].cp = e.cp as number;
        return [];
      }
      default:
        return [];
    }
  }
}
