/**
 * Grandmaster tactical trials in the game layer (track ENDGAME; rules: src/engine/endgame/
 * trials.ts; content: content/endgame/trials.ts). A trial lends both teams: the player's own
 * Kindrels stay home and the saved party never changes. The battle runs on the real battle
 * view (or a headless driver), with the trial's fixed seed, objective, boss actions and
 * restriction; no bag items, no XP, no money. The reward goes to the bag the first time the
 * trial is cleared.
 */
import { TRIALS, trialById } from '../../../content/endgame/trials';
import type { BattleKindrel, BattleRequest, BattleResult, SideSetup } from '../../contracts/battle';
import type { TrialDef, TrialKindrelDef } from '../../contracts/endgame';
import { type FormId, type KindrelUid, rulesPresetId, type TrainerId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import { createAiAgent } from '../../engine/ai';
import { restrictSetup } from '../../engine/battle/features/restrictions';
import {
  judgeTrial,
  recordTrial,
  TRIAL_HINT_AFTER,
  type TrialsRecord,
  type TrialVerdict,
  trialOpen,
  trialRules,
  trialsRecordOf,
} from '../../engine/endgame';
import { addItem } from '../../engine/progression/items/inventory';
import { createKindrel, toBattleKindrel } from '../../engine/progression/kindrel';
import { buildBattleSetup } from '../battle/launcher';
import { formName } from '../slice/catalog';
import { PLAYER_CALLS, PLAYER_ID, type PreparedBattle, type SliceGame } from '../slice/game';
import { ENDGAME_SLICE } from './endgameSlice';

/** The trials' battle kind: a facility kind never moves money (M6). */
const TRIAL_KIND = 'facility' as const;

function endgame(g: SliceGame) {
  return g.system.handle(g.save, ENDGAME_SLICE);
}

/** The trials record (a copy). */
export function trialsRecord(g: SliceGame): TrialsRecord {
  return structuredClone(trialsRecordOf(endgame(g).get()));
}

function setTrialsRecord(g: SliceGame, r: TrialsRecord): void {
  endgame(g).set({ ...endgame(g).get(), trials: r });
}

/** Every trial with its state for the hub. */
export function trialBoard(
  g: SliceGame,
): { def: TrialDef; open: boolean; cleared: boolean; hint: boolean }[] {
  const rec = trialsRecord(g);
  return TRIALS.map((def) => ({
    def,
    open: trialOpen(def, rec),
    cleared: rec.cleared.includes(def.id),
    hint: (rec.attempts[def.id] ?? 0) >= TRIAL_HINT_AFTER && !rec.cleared.includes(def.id),
  }));
}

/** A lent Kindrel: the form at the level, with the moves the trial sets (else its last four). */
function lent(g: SliceGame, d: TrialKindrelDef, uid: string): Kindrel {
  const k = createKindrel(
    {
      uid: uid as KindrelUid,
      formId: d.formId,
      level: d.level,
      capture: {
        method: 'starter',
        regionId: 'first-wilds',
        gameDay: 0,
        realTime: 0,
        level: d.level,
        formId: d.formId,
        originalTrainer: 'grandmaster' as TrainerId,
      },
    },
    g.db,
  );
  if (!d.moves) return k;
  const library = [...k.library];
  for (const m of d.moves)
    if (!library.some((e) => e.moveId === m)) library.push({ moveId: m, masteryPts: 0 });
  const moves = [...d.moves, null, null, null, null].slice(0, k.loadout.moves.length);
  return { ...k, library, loadout: { ...k.loadout, moves } };
}

function team(g: SliceGame, defs: readonly TrialKindrelDef[], prefix: string): BattleKindrel[] {
  return defs.map((d, i) => toBattleKindrel(lent(g, d, `${prefix}-${i + 1}`), g.db));
}

export interface TrialBattle extends PreparedBattle {
  def: TrialDef;
}

/** The trial's battle, ready for the view. Throws for an unknown or closed trial. */
export function prepareTrialBattle(g: SliceGame, id: string): TrialBattle {
  const def = trialById(id);
  if (!def) throw new Error(`unknown trial "${id}"`);
  if (!trialOpen(def, trialsRecord(g))) throw new Error(`${def.name} is not open yet`);
  const foeId = `trial:${def.id}` as TrainerId;
  const controller = `npc:${foeId}`;
  const foeSide: SideSetup = {
    trainerId: foeId,
    roster: team(g, def.foe, `${def.id}-foe`),
    controllers: [controller],
    callIds: [...PLAYER_CALLS],
  };
  const request: BattleRequest = {
    kind: TRIAL_KIND,
    format: def.format,
    trainerIds: [foeId],
    rulesPreset: rulesPresetId(TRIAL_KIND),
    environment: { weather: 'clear' },
  };
  const setup = buildBattleSetup(request, {
    seed: def.seed,
    player: {
      trainerId: PLAYER_ID,
      roster: team(g, def.player, `${def.id}-lent`),
      callIds: [...PLAYER_CALLS],
    },
    trainerSide: () => foeSide,
    wildSide: () => {
      throw new Error('a trial has no wild side');
    },
    rules: trialRules(def),
  });
  return {
    def,
    request,
    setup: restrictSetup(setup, g.data),
    data: g.data,
    features: { items: g.db.items },
    foe: () => createAiAgent(controller, { tier: def.foeAiTier, data: g.data, forms: g.db.forms }),
    items: g.db.items,
    trainerName: `${def.foeTitle} ${def.foeName}`,
    nameOfForm: (fid: FormId) => formName(g.db, fid),
  };
}

export interface TrialReport {
  verdict: TrialVerdict;
  /** True the first time it is cleared (the reward was added to the bag). */
  firstClear: boolean;
  lines: string[];
}

/** Judges a played trial, records the attempt and grants the reward on the first clear. */
export function reportTrialBattle(g: SliceGame, b: TrialBattle, result: BattleResult): TrialReport {
  const verdict = judgeTrial(b.def, result);
  const { record, firstClear } = recordTrial(trialsRecord(g), b.def, verdict);
  setTrialsRecord(g, record);
  const lines: string[] = [];
  if (verdict.cleared) {
    lines.push(`${b.def.name}: cleared.`);
    if (firstClear) {
      g.setItems(addItem(g.items(), b.def.reward.itemId, b.def.reward.count));
      lines.push(
        `Reward: ${g.db.items.get(b.def.reward.itemId)?.name ?? b.def.reward.itemId} ×${b.def.reward.count}`,
      );
    }
  } else lines.push(`${b.def.name}: not yet.`, ...verdict.reasons);
  return { verdict, firstClear, lines };
}
