/**
 * The shell model (track T20): the game state the screens read, and the commands they send.
 * Every rule lives in the engine (library, talents, evolution, items); the model only keeps
 * the state, applies a command's result and tells the screens to redraw. A refused command
 * returns the engine's `LockReason`, which the screens show.
 */

import type { ContentDb } from '../../../contracts/content';
import type {
  ClassId,
  ComboId,
  FormId,
  ItemId,
  KindrelUid,
  MoveId,
  RegionId,
  TalentId,
  VariantId,
} from '../../../contracts/ids';
import type { Inventory } from '../../../contracts/item';
import type { Kindrel, Loadout } from '../../../contracts/kindrel';
import { LEVEL_CAP } from '../../../contracts/kindrel';
import type { PlayerCombo } from '../../../contracts/move';
import type { PartyPreset } from '../../../contracts/save';
import { TALENT_ALLOWANCE, type TalentAllowance } from '../../../contracts/talent';
import type { ChampionshipProgress, TrainerState } from '../../../contracts/trainer';
import type { LockReason, Result, Settings } from '../../../contracts/ui';
import { newWallet, type WalletState } from '../../../engine/economy/wallet';
import {
  type ComboContext,
  type ComboRequest,
  createCombo,
  ownedTalentNodes,
} from '../../../engine/progression/combos';
import {
  type EvoContext,
  eligibleEdges,
  evolve,
  unmetConditions,
} from '../../../engine/progression/evolution';
import { teachFromManual, useHealingItem } from '../../../engine/progression/items';
import { formOf } from '../../../engine/progression/kindrel';
import {
  chooseVariant,
  equip,
  type LibraryContext,
  LOADOUT_SLOTS,
  libraryContext,
  libraryEntry,
  loadoutLock,
} from '../../../engine/progression/library';
import { allocate, respec } from '../../../engine/progression/talents';
import { comboTierEarly, extraTier4Of } from '../../../engine/trainers/classes';
import { emptyLedger } from '../../../engine/trainers/ledger';

/** Longest nickname, in characters. */
export const NICKNAME_MAX = 12;

/** The party size (design document R10). */
export const PARTY_SIZE = 8;

export interface Profile {
  name: string;
  /** One of the eight look presets. */
  look: number;
  primaryClass: ClassId | null;
  secondaryClass: ClassId | null;
  /** The Beastmaster's designated Kindrel (track CLASS), if any. */
  designated?: KindrelUid | null;
  /** Play time in minutes. */
  playMinutes: number;
  crests: number;
}

/** Where the player is: decides locks, the hall filter and the region accent. */
export interface ShellContext {
  inBattle: boolean;
  championship: Pick<ChampionshipProgress, 'locked' | 'stage'> | null;
  /** The region of the current area, or 'hub'. */
  regionId: RegionId | 'hub';
  /** Inside a hall of this region (dims Kindrels caught elsewhere). */
  hallRegion: RegionId | null;
}

export interface Presets {
  expedition: PartyPreset[];
  championship: PartyPreset[];
}

export interface ShellState {
  db: ContentDb;
  party: Kindrel[];
  storage: Kindrel[];
  presets: Presets;
  inventory: Inventory;
  settings: Settings;
  profile: Profile;
  trainer: TrainerState;
  ctx: ShellContext;
  gameDay: number;
  /** The wallet (T28's slice); the Bag shows its balance. */
  wallet: WalletState;
  /**
   * Where the player stands (track EVO): habitat, climate, underground and weather, for
   * conditional evolution. Absent outside the world (fixtures, the gallery).
   */
  place?: Omit<EvoContext, 'inventory'>;
}

export const DEFAULT_SETTINGS: Settings = Object.freeze({
  difficulty: 'normal',
  textSpeed: 1,
  battleSpeed: 1,
  motion: 'full',
  shake: true,
  flashes: true,
  textScale: 1,
  highContrast: false,
  effectivenessHints: 'learned',
  confirmCommit: false,
  music: 70,
  sfx: 80,
  bindings: {},
  touchLayout: 'stick',
  leftHanded: false,
  alwaysDay: false,
}) as Settings;

export const DEFAULT_PROFILE: Profile = Object.freeze({
  name: '',
  look: 0,
  primaryClass: null,
  secondaryClass: null,
  playMinutes: 0,
  crests: 0,
}) as Profile;

export const DEFAULT_CONTEXT: ShellContext = Object.freeze({
  inBattle: false,
  championship: null,
  regionId: 'hub',
  hallRegion: null,
}) as ShellContext;

type Listener = () => void;
const ok = <T>(value: T): Result<T, LockReason> => ({ ok: true, value });
const refuse = <T>(code: LockReason['code'], text: string): Result<T, LockReason> => ({
  ok: false,
  error: { code, text },
});

/** Why the party cannot be edited now (reorder, deposit, presets), or null. */
export function partyLock(ctx: ShellContext): LockReason | null {
  if (ctx.championship?.locked)
    return { code: 'championshipStage', text: 'The team is locked until this stage is over.' };
  if (ctx.inBattle) return { code: 'inBattle', text: 'The team cannot be changed during a battle.' };
  return null;
}

/** Why the difficulty cannot change now (R01: any time outside active battle), or null. */
export function difficultyLock(ctx: ShellContext): LockReason | null {
  return ctx.inBattle ? { code: 'inBattle', text: 'Difficulty cannot change during a battle.' } : null;
}

/** Why the game cannot be saved now, or null (ui-ux §3.5: not in battle or an endurance stage). */
export function saveLock(ctx: ShellContext): LockReason | null {
  if (ctx.inBattle) return { code: 'inBattle', text: 'Saving is not possible during a battle.' };
  if (ctx.championship?.locked)
    return { code: 'championshipStage', text: 'Saving is locked inside this stage.' };
  return null;
}

/** The display name of a Kindrel. */
export const kindrelName = (k: Kindrel, db: ContentDb): string => k.nickname ?? formOf(db, k.formId).name;

export class ShellModel {
  private readonly listeners = new Set<Listener>();
  /** The live state; replace it only through `update`. */
  state: ShellState;
  /** Team slots: the design's eight (R10), or fewer where a host keeps a smaller party. */
  readonly partySize: number;
  /** False where the host keeps no team presets (the playable loop's menu): the Team hides them. */
  readonly presets: boolean;

  constructor(state: ShellState, o: { partySize?: number; presets?: boolean } = {}) {
    this.state = state;
    this.partySize = o.partySize ?? PARTY_SIZE;
    this.presets = o.presets ?? true;
  }

  onChange(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  update(fn: (s: ShellState) => ShellState): void {
    this.state = fn(this.state);
    for (const l of [...this.listeners]) l();
  }

  get db(): ContentDb {
    return this.state.db;
  }

  libraryCtx(): LibraryContext {
    const c = this.state.ctx;
    return libraryContext(c.championship ? { locked: c.championship.locked } : null, c.inBattle);
  }

  /** The loadout and talent lock right now. */
  editLock(): LockReason | null {
    return loadoutLock(this.libraryCtx());
  }

  kindrel(uid: KindrelUid): Kindrel | undefined {
    return this.state.party.find((k) => k.uid === uid) ?? this.state.storage.find((k) => k.uid === uid);
  }

  private replace(k: Kindrel): void {
    this.update((s) => ({
      ...s,
      party: s.party.map((x) => (x.uid === k.uid ? k : x)),
      storage: s.storage.map((x) => (x.uid === k.uid ? k : x)),
    }));
  }

  private apply(r: Result<Kindrel, LockReason>): Result<Kindrel, LockReason> {
    if (r.ok) this.replace(r.value);
    return r;
  }

  // ---- moves and combos ----------------------------------------------------------------

  setLoadout(uid: KindrelUid, loadout: Loadout): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    return this.apply(equip(k, loadout, this.libraryCtx(), this.db));
  }

  /**
   * Equips a library move ("relearning", owner answer M1a) into `slot`, or the first empty
   * slot. A move already equipped moves to the new slot.
   */
  equipMove(uid: KindrelUid, moveId: MoveId, slot?: number): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    const moves = [...k.loadout.moves];
    while (moves.length < LOADOUT_SLOTS.moves) moves.push(null);
    const at = slot ?? moves.indexOf(null);
    if (at < 0 || at >= LOADOUT_SLOTS.moves)
      return refuse('insufficient', `All ${LOADOUT_SLOTS.moves} move slots are full. Pick one to replace.`);
    const from = moves.indexOf(moveId);
    if (from >= 0) moves[from] = moves[at] ?? null;
    moves[at] = moveId;
    return this.setLoadout(uid, { ...k.loadout, moves: moves.slice(0, LOADOUT_SLOTS.moves) });
  }

  unequipMove(uid: KindrelUid, slot: number): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    const moves = k.loadout.moves.map((m, i) => (i === slot ? null : m));
    return this.setLoadout(uid, { ...k.loadout, moves });
  }

  equipCombo(uid: KindrelUid, comboId: ComboId, slot?: number): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    const combos = [...k.loadout.combos];
    while (combos.length < LOADOUT_SLOTS.combos) combos.push(null);
    const at = slot ?? combos.indexOf(null);
    if (at < 0 || at >= LOADOUT_SLOTS.combos)
      return refuse('insufficient', `All ${LOADOUT_SLOTS.combos} combo slots are full. Pick one to replace.`);
    const from = combos.indexOf(comboId);
    if (from >= 0) combos[from] = combos[at] ?? null;
    combos[at] = comboId;
    return this.setLoadout(uid, { ...k.loadout, combos: combos.slice(0, LOADOUT_SLOTS.combos) });
  }

  unequipCombo(uid: KindrelUid, slot: number): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    const combos = k.loadout.combos.map((c, i) => (i === slot ? null : c));
    return this.setLoadout(uid, { ...k.loadout, combos });
  }

  /**
   * The context the combo gates read (track gap-combos): the loadout lock, whether the screen
   * was opened at a combo workshop, and the Kindrel's owned talent nodes.
   */
  comboCtx(k: Kindrel, atFacility: boolean): ComboContext {
    return {
      ...this.libraryCtx(),
      atFacility,
      talents: ownedTalentNodes(k, this.db),
      // Track CLASS: the Combat Specialist's field perk.
      ...(comboTierEarly(this.state.profile.primaryClass) ? { earlyTier: true } : {}),
    };
  }

  /**
   * Creates a combo (GDD §15 v0.33: basic recipes anywhere outside battle; custom, reactive and
   * signature combos at a workshop, named by the player), records it in the Kindrel's history
   * and equips it into the first free combo slot, if any.
   */
  createCombo(uid: KindrelUid, req: ComboRequest, atFacility: boolean): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    const r = createCombo(k, req, this.comboCtx(k, atFacility), this.db);
    if (!r.ok) return r;
    const made = r.value.combos[r.value.combos.length - 1] as PlayerCombo;
    let next: Kindrel = {
      ...r.value,
      history: {
        ...r.value.history,
        combosCreated: [
          ...r.value.history.combosCreated,
          { comboId: made.comboId, gameDay: this.state.gameDay },
        ],
      },
    };
    const slots = [...next.loadout.combos];
    while (slots.length < LOADOUT_SLOTS.combos) slots.push(null);
    const free = slots.indexOf(null);
    if (free >= 0 && free < LOADOUT_SLOTS.combos) {
      slots[free] = made.comboId;
      const equipped = equip(next, { ...next.loadout, combos: slots }, this.libraryCtx(), this.db);
      if (equipped.ok) next = equipped.value;
    }
    return this.apply(ok(next));
  }

  renameCombo(uid: KindrelUid, comboId: ComboId, name: string): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    if (this.state.ctx.inBattle) return refuse('inBattle', 'Combos cannot be renamed during a battle.');
    const trimmed = name.trim();
    if (!trimmed) return refuse('incompatible', 'A combo needs a name.');
    return this.apply(
      ok({ ...k, combos: k.combos.map((c) => (c.comboId === comboId ? { ...c, name: trimmed } : c)) }),
    );
  }

  setVariant(uid: KindrelUid, moveId: MoveId, variantId: VariantId | null): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    const move = this.db.moves.get(moveId);
    const entry = k && libraryEntry(k, moveId);
    if (!k || !move || !entry) return refuse('incompatible', 'That move is not in the library.');
    const lock = this.editLock();
    if (lock) return { ok: false, error: lock };
    try {
      const next = chooseVariant(entry, move, variantId);
      return this.apply(ok({ ...k, library: k.library.map((e) => (e.moveId === moveId ? next : e)) }));
    } catch (e) {
      return refuse('insufficient', e instanceof Error ? e.message : String(e));
    }
  }

  // ---- talents --------------------------------------------------------------------------

  allocateTalent(uid: KindrelUid, id: TalentId): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    return this.apply(allocate(k, id, this.db, this.libraryCtx(), this.talentAllowance(k)));
  }

  /**
   * The Kindrel's talent allowance (track CLASS): the default, plus the Beastmaster's extra
   * tier-4 nodes on the designated Kindrel (half, rounded up, for a secondary Beastmaster).
   */
  talentAllowance(k: Pick<Kindrel, 'uid'>): TalentAllowance {
    const p = this.state.profile;
    const extra =
      p.designated && p.designated === k.uid
        ? extraTier4Of(this.db.classes, p.primaryClass, p.secondaryClass)
        : 0;
    return { ...TALENT_ALLOWANCE, tier4: TALENT_ALLOWANCE.tier4 + extra };
  }

  respecTalents(uid: KindrelUid): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    return this.apply(respec(k, this.libraryCtx()));
  }

  // ---- evolution ------------------------------------------------------------------------

  evoContext(): EvoContext {
    return { ...(this.state.place ?? {}), inventory: this.state.inventory };
  }

  /** Why the Kindrel cannot take the edge to `to` now (EP, conditions, locks), or null. */
  evolveProblem(uid: KindrelUid, to: FormId): string | null {
    const k = this.kindrel(uid);
    if (!k) return 'That Kindrel is not here.';
    if (this.state.ctx.inBattle) return 'Evolution waits until the battle is over.';
    if (this.state.ctx.championship?.locked) return 'Evolution is locked until this stage is over.';
    const edge = formOf(this.db, k.formId).evolutions.find((e) => e.to === to);
    if (!edge) return 'No such branch.';
    if (k.ep < edge.ep) return `Needs ${edge.ep} EP (has ${k.ep}).`;
    if (unmetConditions(k, edge, this.evoContext()).length) return 'A condition is not met yet.';
    return null;
  }

  canEvolve(k: Kindrel): boolean {
    return (
      !this.state.ctx.inBattle &&
      !this.state.ctx.championship?.locked &&
      eligibleEdges(k, this.db, this.evoContext()).length > 0
    );
  }

  evolveTo(uid: KindrelUid, to: FormId): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    const problem = this.evolveProblem(uid, to);
    if (!k || problem) return refuse('insufficient', problem ?? 'That Kindrel is not here.');
    const regionId: RegionId =
      this.state.ctx.regionId === 'hub' ? k.capture.regionId : this.state.ctx.regionId;
    const r = evolve(k, to, this.db, this.evoContext(), { regionId, gameDay: this.state.gameDay });
    this.update((s) => ({ ...s, inventory: r.inventory }));
    this.replace(r.kindrel);
    return ok(r.kindrel);
  }

  // ---- items ------------------------------------------------------------------------------

  useItemOn(uid: KindrelUid, item: ItemId): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    const def = this.db.items.get(item);
    if (!k || !def) return refuse('incompatible', 'Nothing to use.');
    const ctx = this.libraryCtx();
    if (def.kind === 'manual')
      return this.apply(teachFromManual(k, item, this.state.inventory, this.db, ctx));
    const r = useHealingItem(k, item, this.state.inventory, this.db, ctx);
    if (!r.ok) return r;
    this.update((s) => ({ ...s, inventory: r.value.inventory }));
    this.replace(r.value.kindrel);
    return ok(r.value.kindrel);
  }

  // ---- party and storage --------------------------------------------------------------------

  swapParty(a: number, b: number): Result<Kindrel[], LockReason> {
    const lock = partyLock(this.state.ctx);
    if (lock) return { ok: false, error: lock };
    const party = [...this.state.party];
    const ka = party[a];
    const kb = party[b];
    if (!ka || !kb) return refuse('incompatible', 'Pick two Kindrels.');
    party[a] = kb;
    party[b] = ka;
    this.update((s) => ({ ...s, party }));
    return ok(party);
  }

  deposit(uid: KindrelUid): Result<Kindrel[], LockReason> {
    const lock = partyLock(this.state.ctx);
    if (lock) return { ok: false, error: lock };
    if (this.state.party.length <= 1) return refuse('insufficient', 'The team needs at least one Kindrel.');
    const k = this.state.party.find((x) => x.uid === uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not in the team.');
    this.update((s) => ({ ...s, party: s.party.filter((x) => x !== k), storage: [...s.storage, k] }));
    return ok(this.state.party);
  }

  /** Why a stored Kindrel cannot join the team now, or null. */
  withdrawProblem(): string | null {
    const lock = partyLock(this.state.ctx);
    if (lock) return lock.text;
    if (this.state.party.length >= this.partySize) return `The team is full (${this.partySize}).`;
    return null;
  }

  /** Why a stored Kindrel cannot swap places with a team member now, or null. */
  swapProblem(): string | null {
    const lock = partyLock(this.state.ctx);
    if (lock) return lock.text;
    if (!this.state.party.length) return 'The team is empty.';
    return null;
  }

  /** A stored Kindrel takes a team member's slot; the team member goes into storage. */
  swapWithStored(partyUid: KindrelUid, storedUid: KindrelUid): Result<Kindrel[], LockReason> {
    const problem = this.swapProblem();
    if (problem) return refuse('insufficient', problem);
    const out = this.state.party.find((x) => x.uid === partyUid);
    const inn = this.state.storage.find((x) => x.uid === storedUid);
    if (!out || !inn) return refuse('incompatible', 'Pick a team member and a stored Kindrel.');
    this.update((s) => ({
      ...s,
      party: s.party.map((x) => (x === out ? inn : x)),
      storage: s.storage.map((x) => (x === inn ? out : x)),
    }));
    return ok(this.state.party);
  }

  /** Gives a Kindrel a nickname; an empty name goes back to the form's name. */
  renameKindrel(uid: KindrelUid, name: string): Result<Kindrel, LockReason> {
    const k = this.kindrel(uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not here.');
    if (this.state.ctx.inBattle) return refuse('inBattle', 'Kindrels cannot be renamed during a battle.');
    const trimmed = name.trim().slice(0, NICKNAME_MAX);
    const { nickname: _old, ...rest } = k;
    return this.apply(ok(trimmed ? { ...rest, nickname: trimmed } : rest));
  }

  withdraw(uid: KindrelUid): Result<Kindrel[], LockReason> {
    const problem = this.withdrawProblem();
    if (problem) return refuse('insufficient', problem);
    const k = this.state.storage.find((x) => x.uid === uid);
    if (!k) return refuse('incompatible', 'That Kindrel is not in storage.');
    this.update((s) => ({ ...s, storage: s.storage.filter((x) => x !== k), party: [...s.party, k] }));
    return ok(this.state.party);
  }

  savePreset(kind: keyof Presets, name: string): Result<PartyPreset, LockReason> {
    const lock = partyLock(this.state.ctx);
    if (lock) return { ok: false, error: lock };
    const preset: PartyPreset = { name, uids: this.state.party.map((k) => k.uid) };
    this.update((s) => ({ ...s, presets: { ...s.presets, [kind]: [...s.presets[kind], preset] } }));
    return ok(preset);
  }

  /** Makes a preset the team: its Kindrels move out of storage, the others move in. */
  loadPreset(kind: keyof Presets, index: number): Result<Kindrel[], LockReason> {
    const lock = partyLock(this.state.ctx);
    if (lock) return { ok: false, error: lock };
    const preset = this.state.presets[kind][index];
    if (!preset) return refuse('incompatible', 'No such preset.');
    const all = [...this.state.party, ...this.state.storage];
    const party = preset.uids
      .map((u) => all.find((k) => k.uid === u))
      .filter((k): k is Kindrel => !!k)
      .slice(0, this.partySize);
    if (!party.length) return refuse('incompatible', 'None of that preset’s Kindrels are here.');
    const storage = all.filter((k) => !party.includes(k));
    this.update((s) => ({ ...s, party, storage }));
    return ok(party);
  }

  // ---- settings and profile -----------------------------------------------------------------

  setSettings(patch: Partial<Settings>): Result<Settings, LockReason> {
    if (patch.difficulty !== undefined && patch.difficulty !== this.state.settings.difficulty) {
      const lock = difficultyLock(this.state.ctx);
      if (lock) return { ok: false, error: lock };
    }
    this.update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
    return ok(this.state.settings);
  }

  setContext(patch: Partial<ShellContext>): void {
    this.update((s) => ({ ...s, ctx: { ...s.ctx, ...patch } }));
  }
}

/** An empty state: a new game before any Kindrel joins. */
export function emptyState(db: ContentDb): ShellState {
  return {
    db,
    party: [],
    storage: [],
    presets: { expedition: [], championship: [] },
    inventory: {},
    settings: { ...DEFAULT_SETTINGS },
    profile: { ...DEFAULT_PROFILE },
    trainer: { ledger: emptyLedger() },
    ctx: { ...DEFAULT_CONTEXT },
    gameDay: 0,
    wallet: newWallet(),
  };
}

/** Level text always has room for four digits (ui-ux §3.4): the cap is the widest. */
export const LEVEL_DIGITS = String(LEVEL_CAP).length;
