/**
 * Endgame battles in the game layer (track I7): the global championship, rare expeditions and
 * the Horizon Spire fight opponents that are not in `db.trainers` (generated trainer defs) or
 * wild Kindrels with capture limits, so `SliceGame.prepare` / `afterBattle` cannot build or
 * settle them. This module builds a `PreparedBattle` the world's `BattleView` (or a headless
 * driver) runs, and applies the result.
 *
 * Rules (I7 minor decisions, reported with the track):
 * - **No money, ever.** Facility and expedition battles never move marks (M6, T27, T28). The
 *   global championship's prize rule is not decided anywhere yet, so it pays nothing either.
 * - **Facility levels.** Every player Kindrel fights as a battle copy at `facilityLevel`, at
 *   full HP (the Spire heals fully between battles); the saved party never changes, and no
 *   XP is earned there. Opponents are rebuilt at the facility's level with its AI tier.
 * - **Elsewhere** (global, expeditions) the party keeps HP and earns XP (`applyBattle`); a loss
 *   heals the party, as the world's battles do.
 * - Bag items used in any endgame battle are spent.
 */

import type { LevelBand } from '../../contracts/bands';
import type {
  BattleAgent,
  BattleFormat,
  BattleKind,
  BattleKindrel,
  BattleRequest,
  BattleResult,
  BattleRules,
  SideSetup,
} from '../../contracts/battle';
import type { FormId, ItemId, KindrelUid, RegionId, RulesPresetId, TrainerId } from '../../contracts/ids';
import { rulesPresetId } from '../../contracts/ids';
import type { Inventory } from '../../contracts/item';
import type { Kindrel } from '../../contracts/kindrel';
import type { AiTier, TrainerDef } from '../../contracts/trainer';
import type { WildEncounter } from '../../contracts/world';
import { createAiAgent } from '../../engine/ai';
import type { BattleFeatureOptions } from '../../engine/battle/features';
import { presetIdFor } from '../../engine/battle/features/presets';
import { restrictSetup } from '../../engine/battle/features/restrictions';
import { capturedKindrel } from '../../engine/progression/capture/odds';
import { captureResolver } from '../../engine/progression/items/capture';
import { addItem, countOf, removeItem } from '../../engine/progression/items/inventory';
import {
  createKindrel,
  maxHpOf,
  readStoredKindrel,
  toBattleKindrel,
  writeStoredKindrel,
} from '../../engine/progression/kindrel';
import { storageSlice } from '../../engine/progression/kindrel/storageSlice';
import { applyBattle } from '../../engine/progression/pipeline/applyBattle';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import { mintKindrelUid } from '../../engine/save';
import { buildNpcTeam } from '../../engine/trainers';
import { titledName } from '../battle/describe';
import { buildBattleSetup } from '../battle/launcher';
import { careerTrainerDef, recordRivalBattle, withRivalCareer } from '../competition/rivalCareer';
import { formName } from '../slice/catalog';
import { PLAYER_CALLS, PLAYER_ID, type PreparedBattle, type SliceGame } from '../slice/game';
import { PARTY_MAX } from '../slice/slices';

/** The flag counting endgame battles (it varies the seed of a retried battle). */
export const ENDGAME_BATTLE_COUNTER = 'endgame-battles';
/** The capture region recorded for a Kindrel built for a `global` trainer. */
export const ENDGAME_CAPTURE_REGION: RegionId = 'first-wilds';
/** The rules variant for High Council and final-stage battles (HP, status, stamina carry). */
export const ENDURANCE_PRESET: RulesPresetId = rulesPresetId('championship-endurance');

/** Where an endgame battle comes from (for the apply step). */
export type EndgameBattleOrigin = 'global' | 'expedition' | 'facility';

/** A generated trainer opponent. */
export interface TrainerBattleSpec {
  kind: 'trainer';
  origin: EndgameBattleOrigin;
  /** `championship` or `rival` (global), `facility` (the Spire). */
  battleKind: Extract<BattleKind, 'championship' | 'rival' | 'facility'>;
  trainer: TrainerDef;
  /** The scaling inputs the team is built with. */
  k: number;
  band: LevelBand;
  format: BattleFormat;
  /** A label mixed into the battle seed (a match id, a facility battle). */
  seedLabel: string;
  /** Overrides the preset (e.g. the endurance variant). */
  rulesPreset?: RulesPresetId;
  /** Forces the foe's AI tier (a facility's per-set tier). */
  aiTier?: AiTier;
  /** Every foe Kindrel fights at this level (a facility's fixed level). */
  foeLevel?: number;
  /** The player's battle copies: these uids, in order, at the level `playerLevel` gives. */
  playerUids?: readonly string[];
  playerLevel?: (ownLevel: number) => number;
  /** Rule changes on top of the preset (a facility's objective, boss actions, restriction). */
  rules?: Partial<BattleRules>;
  /** A second opposing trainer (doubles: one per foe slot). */
  second?: TrainerDef;
  /** A partner trainer on the player's side (a cooperative battle; doubles). */
  ally?: TrainerDef;
  /** Changes the player's battle copies after they are built (an endurance facility's carry). */
  adjustPlayer?: (k: BattleKindrel) => BattleKindrel;
}

/** A wild opponent with optional capture limits. */
export interface WildBattleSpec {
  kind: 'wild';
  origin: EndgameBattleOrigin;
  encounter: WildEncounter;
  seed: number;
  /** Capture throws allowed in the battle; null or absent means no limit. */
  captureThrows?: number | null;
  /** Added to every throw's class bonus (a fraction). */
  captureBonus?: number;
}

export type EndgameBattleSpec = TrainerBattleSpec | WildBattleSpec;

/** A prepared endgame battle: what the view runs, plus what the apply step needs. */
export interface EndgameBattle extends PreparedBattle {
  spec: EndgameBattleSpec;
}

export interface EndgameAfter {
  end: 'won' | 'lost' | 'caught' | 'fled';
  caught?: { kindrel: Kindrel; to: 'party' | 'storage' };
  /** Capture throws the player made. */
  throws: number;
  lines: string[];
}

// ---- Helpers shared by the endgame modules ------------------------------------------------

/** Sets a flag in place (the world's script engine holds the same object; see SliceGame). */
export function setFlagInPlace(g: SliceGame, id: string, v: boolean | number): void {
  const f = g.flags.get() as Record<string, boolean | number>;
  f[id] = v;
  g.flags.set(f as never);
}

export function flagOf(g: SliceGame, id: string): boolean | number | undefined {
  return (g.flags.get() as Record<string, boolean | number | undefined>)[id];
}

function nextSeed(g: SliceGame, label: string): number {
  const n = Number(flagOf(g, ENDGAME_BATTLE_COUNTER) ?? 0) + 1;
  setFlagInPlace(g, ENDGAME_BATTLE_COUNTER, n);
  return combine32(combine32(g.save.seed >>> 0, fnv1a32(`endgame:${label}`)), n) >>> 0;
}

/** The bag counts a battle may use: healing items and orbs. */
function bagFor(g: SliceGame): Partial<Record<ItemId, number>> {
  const out: Partial<Record<ItemId, number>> = {};
  for (const [id, n] of Object.entries(g.items()) as [ItemId, number][]) {
    const kind = g.db.items.get(id)?.kind;
    if (n > 0 && (kind === 'healing' || kind === 'orb')) out[id] = n;
  }
  return out;
}

/** Party and storage Kindrels' uids (for minting new ones). */
function takenUids(g: SliceGame): Set<string> {
  const stored = g.system.handle(g.save, storageSlice).get().kindrels.map(readStoredKindrel);
  return new Set<string>([...g.party(), ...stored].map((k) => k.uid));
}

/** A fresh uid, fixed by the save seed and the label. */
export function mintEndgameUid(g: SliceGame, label: string): KindrelUid {
  return mintKindrelUid(createRng(combine32(g.save.seed, fnv1a32(label))).fork('uid'), takenUids(g));
}

/** Adds a Kindrel to the party, or to storage when the party is full. */
export function addToCollection(g: SliceGame, k: Kindrel): 'party' | 'storage' {
  const party = g.party();
  if (party.length < PARTY_MAX) {
    g.setParty([...party, k]);
    return 'party';
  }
  const h = g.system.handle(g.save, storageSlice);
  h.set({ kindrels: [...h.get().kindrels, writeStoredKindrel(k)] });
  return 'storage';
}

/** Capture throws the player's side made in a battle. */
export function captureThrowsIn(result: BattleResult): number {
  let n = 0;
  for (const [cmd] of result.commandLog) for (const a of cmd.actions) if (a.kind === 'capture') n++;
  return n;
}

function spendItems(g: SliceGame, result: BattleResult): void {
  let used: Inventory = {};
  for (const [cmd] of result.commandLog)
    for (const a of cmd.actions) {
      if (a.kind === 'item') used = addItem(used, a.itemId);
      else if (a.kind === 'capture') used = addItem(used, a.orbId);
    }
  let items = g.items();
  for (const [id, n] of Object.entries(used) as [ItemId, number][])
    items = removeItem(items, id, Math.min(n, countOf(items, id)));
  g.setItems(items);
}

/** A Kindrel as a battle copy at another level, at full HP for that level. */
function atLevel(g: SliceGame, k: Kindrel, level: number): Kindrel {
  const form = g.db.forms.get(k.formId);
  return form ? { ...k, level, hp: maxHpOf(form, level), status: null } : { ...k, level };
}

// ---- Prepare --------------------------------------------------------------------------------

function playerRoster(g: SliceGame, spec: EndgameBattleSpec): BattleKindrel[] {
  const party = g.party();
  if (spec.kind === 'trainer' && spec.playerUids) {
    const byUid = new Map(party.map((k) => [k.uid as string, k]));
    return spec.playerUids.map((u) => {
      const k = byUid.get(u);
      if (!k) throw new Error(`Kindrel ${u} is not in the party`);
      const level = spec.playerLevel ? spec.playerLevel(k.level) : k.level;
      return toBattleKindrel(spec.playerLevel ? atLevel(g, k, level) : k, g.db);
    });
  }
  if (party.every((k) => k.hp <= 0)) throw new Error('no Kindrel can battle');
  return party.map((k) => toBattleKindrel(k, g.db));
}

function trainerSide(
  g: SliceGame,
  spec: TrainerBattleSpec,
  controller = `npc:${spec.trainer.id}`,
): { side: SideSetup; agent: () => BattleAgent } {
  // A persistent rival fields its career roster, talents and expertise (track CHAMP v2).
  const def = careerTrainerDef(g, spec.trainer);
  const regionId = def.regionId === 'global' ? ENDGAME_CAPTURE_REGION : def.regionId;
  const team = withRivalCareer(
    g,
    def,
    buildNpcTeam(
      def,
      { k: spec.k, band: spec.band, difficulty: g.difficulty(), saveSeed: g.save.seed, regionId },
      { db: g.db },
    ),
  );
  const level = spec.foeLevel;
  const kindrels = level === undefined ? team.kindrels : team.kindrels.map((k) => atLevel(g, k, level));
  const aiTier = spec.aiTier ?? team.aiTier;
  const side: SideSetup = {
    trainerId: def.id,
    roster: kindrels.map((k) => toBattleKindrel(k, g.db)),
    controllers: [controller],
    callIds: team.callIds,
    items: team.items,
    ...(team.cpBonus ? { cpBonus: team.cpBonus } : {}),
    ...(team.classId !== undefined ? { classId: team.classId } : {}),
  };
  const agent = () =>
    createAiAgent(controller, {
      tier: aiTier,
      data: g.data,
      profile: def.aiProfile,
      forms: g.db.forms,
      ...(def.plan ? { plan: def.plan } : {}),
    });
  return { side, agent };
}

/** The wild Kindrel an encounter meets. */
function wildKindrel(g: SliceGame, enc: WildEncounter, seed: number): Kindrel {
  return createKindrel(
    {
      uid: mintEndgameUid(g, `endgame-wild:${seed}`),
      formId: enc.formId,
      level: enc.level,
      capture: {
        method: 'beam',
        regionId: enc.regionId,
        gameDay: 0,
        realTime: 0,
        level: enc.level,
        formId: enc.formId,
        originalTrainer: 'wild' as TrainerId,
      },
    },
    g.db,
  );
}

/** Builds an endgame battle for the view or a headless driver. Changes nothing but the seed counter. */
export function prepareEndgameBattle(g: SliceGame, spec: EndgameBattleSpec): EndgameBattle {
  const roster = playerRoster(g, spec);
  const player = {
    trainerId: PLAYER_ID,
    roster,
    callIds: [...PLAYER_CALLS],
    items: bagFor(g),
    // Track CLASS: the player's classes act here too.
    ...g.battleClasses(),
  };
  if (spec.kind === 'wild') {
    const enc = spec.encounter;
    const request: BattleRequest = {
      kind: 'wild',
      format: 'singles',
      wild: enc,
      rulesPreset: presetIdFor('wild'),
      environment: { weather: enc.weather },
    };
    const setup = buildBattleSetup(request, {
      seed: spec.seed >>> 0,
      player,
      trainerSide: () => {
        throw new Error('a wild battle has no trainers');
      },
      wildSide: (e) => ({
        roster: [toBattleKindrel(wildKindrel(g, e, spec.seed), g.db)],
        controllers: ['wild'],
        callIds: [],
      }),
      classes: g.db.classes,
    });
    const features: BattleFeatureOptions = {
      items: g.db.items,
      capture: captureResolver(g.db.items, enc, {
        resistanceOf: (t) => g.db.forms.get(t.formId)?.captureResistance ?? 50,
        // Track CLASS: the class bonus, capability and knowledge (GDD §22 v0.40).
        ...g.captureTrainer(),
      }),
      ...(spec.captureThrows !== undefined && spec.captureThrows !== null
        ? { captureThrows: spec.captureThrows }
        : {}),
      ...(spec.captureBonus ? { captureBonus: spec.captureBonus } : {}),
    };
    return {
      spec,
      request,
      setup,
      data: g.data,
      features,
      foe: () => createAiAgent('wild', { tier: 0, data: g.data, forms: g.db.forms }),
      items: g.db.items,
      trainerName: '',
      nameOfForm: (id: FormId) => formName(g.db, id),
    };
  }
  const built = trainerSide(g, spec);
  const second = spec.second ? trainerSide(g, { ...spec, trainer: spec.second }) : null;
  const ally = spec.ally ? trainerSide(g, { ...spec, trainer: spec.ally }, `ally:${spec.ally.id}`) : null;
  const sides = new Map<string, SideSetup>([[spec.trainer.id, built.side]]);
  if (second && spec.second) sides.set(spec.second.id, second.side);
  if (ally && spec.ally) sides.set(spec.ally.id, ally.side);
  const request: BattleRequest = {
    kind: spec.battleKind,
    format: spec.format,
    trainerIds: spec.second ? [spec.trainer.id, spec.second.id] : [spec.trainer.id],
    ...(spec.ally ? { allyTrainerId: spec.ally.id } : {}),
    rulesPreset: spec.rulesPreset ?? presetIdFor(spec.battleKind),
    environment: { weather: 'clear' },
  };
  const adjusted = spec.adjustPlayer ? { ...player, roster: player.roster.map(spec.adjustPlayer) } : player;
  const setup = buildBattleSetup(request, {
    seed: nextSeed(g, spec.seedLabel),
    player: adjusted,
    trainerSide: (id) => {
      const side = sides.get(id);
      if (!side) throw new Error(`no side for trainer ${id}`);
      return side;
    },
    wildSide: () => {
      throw new Error('a trainer battle has no wild side');
    },
    classes: g.db.classes,
    ...(spec.rules ? { rules: spec.rules } : {}),
  });
  const names = [spec.trainer, spec.second].filter((t): t is TrainerDef => !!t).map((t) => titledName(t));
  const allyAgent = ally?.agent;
  return {
    spec,
    request,
    // A restricted battle shows its sealed moves as gone (the engine applies it again).
    setup: restrictSetup(setup, g.data),
    data: g.data,
    features: { items: g.db.items },
    foe: built.agent,
    ...(allyAgent ? { ally: allyAgent } : {}),
    items: g.db.items,
    trainerName: [...new Set(names)].join(' & '),
    nameOfForm: (id: FormId) => formName(g.db, id),
  };
}

// ---- Apply ----------------------------------------------------------------------------------

/**
 * Applies a finished endgame battle to the save: items spent; outside facilities, XP and HP
 * (and a heal after a loss); a wild capture joins the party or storage. Never moves money.
 */
export function applyEndgameBattle(g: SliceGame, b: EndgameBattle, result: BattleResult): EndgameAfter {
  const lines: string[] = [];
  spendItems(g, result);
  const facility = b.spec.kind === 'trainer' && b.spec.origin === 'facility';
  if (b.spec.kind === 'trainer' && !facility) recordRivalBattle(g, b.spec.trainer, result);
  if (!facility) {
    const regionId =
      b.spec.kind === 'wild'
        ? b.spec.encounter.regionId
        : (g.world.get().activeRegion ?? ENDGAME_CAPTURE_REGION);
    const progress = applyBattle(g.party(), result, g.db, {
      side: 0,
      regionId,
      gameDay: g.world.get().gameDay,
    });
    g.setParty(progress.party);
    for (const r of progress.report)
      if (r.levelsGained > 0) {
        const k = progress.party.find((p) => p.uid === r.uid);
        if (k) lines.push(`${formName(g.db, k.formId)} grew to level ${r.level}.`);
      }
  }
  const out: EndgameAfter = { end: 'won', throws: captureThrowsIn(result), lines };
  if (result.captured && b.spec.kind === 'wild') {
    const enc = b.spec.encounter;
    const k = capturedKindrel(
      { ...enc, level: result.captured.level },
      {
        uid: mintEndgameUid(g, `endgame-caught:${result.seed}`),
        orbId: result.captured.orbId,
        originalTrainer: PLAYER_ID,
        gameDay: g.world.get().gameDay,
        realTime: 0,
      },
      g.db,
    );
    const to = addToCollection(g, k);
    out.end = 'caught';
    out.caught = { kindrel: k, to };
    lines.unshift(
      `Caught ${formName(g.db, k.formId)}!${to === 'storage' ? ' Your party is full, so it went to storage.' : ''}`,
    );
  } else if (result.endReason === 'run') out.end = 'fled';
  else out.end = result.winner === 0 ? 'won' : 'lost';
  if (out.end === 'lost' && !facility) {
    g.healAll();
    lines.push('Your Kindrels are tended to and ready again.');
  }
  return out;
}
