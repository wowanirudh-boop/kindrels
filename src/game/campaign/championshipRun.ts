/**
 * The regional championship's game glue (track I6), headless: no Phaser, no world systems. The
 * registrar's command (`./championship.ts`) runs `talkToRegistrar` with the real battle, dialogue
 * and save; the sim test runs it with a fake battle.
 *
 * - The championship opens once every hall of the region is won (`hallsComplete`).
 * - On first registration the 63 NPC entrants are generated (TC6: the region's family pool,
 *   travelling families from completed regions, the returning named trainers) and the machine
 *   state is stored in the `championship` save slice; it is never regenerated.
 * - Entrants are game trainers only while the game runs: `registerEntrants` adds their trainer
 *   definitions after every load. A returning named trainer battles under its own championship
 *   id (`<id>-championship`), so the authored trainer (a hall master, say) stays as authored.
 * - The player battles one opponent at a time; the state is saved after every result, and the
 *   player may stop between any two battles. Inside an endurance stage (High Council, final
 *   stage) leaving forfeits the run back to its last checkpoint (track CHAMP, §5 v0.10, v0.56):
 *   at once when the player picks "Leave", and on the next talk when the game was closed.
 * - Between battles the player may heal with items from the bag (§5 v0.56), everywhere.
 * - The five persistent rivals enter the bracket from their careers (§5 v0.9; track CHAMP,
 *   `../competition/rivalCareer`); the best placed meet the player before or after the champion.
 * - A won championship goes into the lifetime record of every Kindrel on the winning team
 *   (§23 v0.46: championships won).
 * - Prizes are settled by the game's settle hub after each battle (`SliceGame.afterBattle`),
 *   so the engine's `onBattleSettled` hook is not used here.
 */

import { completedRegionCount } from '../../contracts/bands';
import type { BattleFormat, BattleKind } from '../../contracts/battle';
import type { ItemId, RegionId, TrainerId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import {
  addRivalEntrants,
  beginBattle,
  type ChampionshipBattle,
  ChampionshipError,
  type ChampionshipState,
  createChampionship,
  currentBattle,
  forfeitStage,
  midEnduranceStage,
  recoveryRules,
  register,
  reportBattle,
} from '../../engine/competition/championship';
import { type EntrantSpec, entrantTrainerDef } from '../../engine/competition/entrant';
import { generateEntrants, REGIONAL_NPC_COUNT, RosterError } from '../../engine/competition/rosterGen';
import { recordChampionship } from '../../engine/progression/history/history';
import { scoutsBracket } from '../../engine/trainers/classes';
import { regionBand } from '../../engine/world/travel';
import { CHAMPIONSHIP_SLICE } from '../competition/championshipSlice';
import { rivalEntrantsFor, withRivalLines } from '../competition/rivalCareer';
import { formName } from '../slice/catalog';
import type { SliceGame } from '../slice/game';
import { hallsComplete } from './halls';
import { regionPack, regionPacks } from './regions';

/** The registrar's speaker name. */
export const REGISTRAR = 'Registrar';

/** The id a championship entrant battles under. */
export function entrantBattleId(e: Pick<EntrantSpec, 'id' | 'source'>): string {
  return e.source === 'returning' ? `${e.id}-championship` : e.id;
}

/** Why the region's championship cannot be held yet (region data missing), or null. */
export function championshipNotReady(regionId: RegionId | string): string | null {
  const pack = regionPack(regionId);
  if (!pack || pack.councilIds.length === 0 || !pack.championId || !pack.rosterFamilies)
    return 'The championship here is not ready yet. The High Council has not been seated.';
  return null;
}

/** The region's saved championship, if one was created. */
export function championshipOf(g: SliceGame, regionId: RegionId | string): ChampionshipState | undefined {
  return g.system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion[regionId];
}

function store(g: SliceGame, s: ChampionshipState): void {
  const h = g.system.handle(g.save, CHAMPIONSHIP_SLICE);
  const cur = h.get();
  h.set({ ...cur, byRegion: { ...cur.byRegion, [s.regionId]: s } });
}

/** Adds every entrant's trainer definition to the game (after creation and after a load). */
export function registerEntrants(g: SliceGame, s: ChampionshipState): void {
  const region = s.regionId === 'world' ? 'global' : s.regionId;
  for (const e of s.entrants) {
    const def = withRivalLines(entrantTrainerDef(e, region), s.regionId);
    g.registerTrainer({ ...def, id: entrantBattleId(e) as TrainerId });
  }
}

/**
 * The region's championship, created and registered on first call (and saved in the slice);
 * the saved one afterwards. Throws `RosterError`/`ChampionshipError` when region data cannot
 * fill a field.
 */
export function ensureChampionship(g: SliceGame, regionId: RegionId): ChampionshipState {
  const saved = championshipOf(g, regionId);
  if (saved) return saved;
  const pack = regionPack(regionId);
  if (!pack?.rosterFamilies || !pack.championId) throw new ChampionshipError('region data is missing');
  const world = g.world.get();
  const k = world.regions[regionId]?.completedAtEntry ?? completedRegionCount(world);
  const band = regionBand(world, regionId);
  const travelFamilies = [...regionPacks().values()]
    .filter((p) => p.id !== regionId && world.regions[p.id]?.status === 'complete' && p.rosterFamilies)
    .flatMap((p) => p.rosterFamilies?.(g.db) ?? []);
  const regionFamilies = pack.rosterFamilies(g.db);
  const seen = new Set<string>(regionFamilies.map((f) => f.familyId));
  const travel = travelFamilies.filter((f) => {
    if (seen.has(f.familyId)) return false;
    seen.add(f.familyId);
    return true;
  });
  const entrants = generateEntrants({
    regionId,
    band,
    k,
    saveSeed: g.save.seed,
    regionFamilies,
    travelFamilies: travel,
    rivals: rivalEntrantsFor(g, band, k),
    returning: pack.returning.map((r) => ({ trainer: r.trainer, tier: r.tier })),
    names: pack.entrantNames,
    npcCount: REGIONAL_NPC_COUNT,
  });
  const created = createChampionship({
    regionId,
    k,
    band,
    saveSeed: g.save.seed,
    entrants,
    councilIds: pack.councilIds,
    championId: pack.championId,
  });
  const s = register(created);
  store(g, s);
  return s;
}

/** A battle's round in words. */
export function roundName(b: Pick<ChampionshipBattle, 'label' | 'stage'>): string {
  const l = b.label;
  if (l === 'final') return 'the bracket final';
  if (l === 'sf') return 'the semifinal';
  if (l === 'qf') return 'the quarterfinal';
  if (l === 'third') return 'the match for third place';
  if (l === 'champion') return 'the championship match';
  if (l === 'rival') return 'the final stage';
  const council = /^council-(\d+)$/.exec(l);
  if (council) return `High Council seat ${council[1]}`;
  const round = /^r(\d+)$/.exec(l);
  if (round) return `the round of ${round[1]}`;
  return l;
}

/** What the registrar's talk needs from the game. */
export interface RegistrarEnv {
  game: SliceGame;
  say(speaker: string | undefined, lines: readonly string[]): Promise<void>;
  choose(speaker: string | undefined, lines: readonly string[], options: readonly string[]): Promise<number>;
  /** Runs a trainer battle to its end (prizes settled by the game). */
  battle(trainerId: string, kind: BattleKind, format: BattleFormat): Promise<'won' | 'lost'>;
  save(): void;
  /** The final stage is won: the region's championship is complete. */
  complete(regionId: RegionId): void;
}

/**
 * Writes a won championship into the lifetime record of each Kindrel that won it (§23 v0.46),
 * once per Kindrel and title.
 */
export function recordTitle(g: SliceGame, regionId: RegionId | 'world', uids: readonly string[]): void {
  const day = g.world.get().gameDay;
  const won = new Set(uids);
  const mark = (k: Kindrel): Kindrel =>
    won.has(k.uid) && !k.history.championships.some((c) => c.regionId === regionId)
      ? { ...k, history: recordChampionship(k.history, regionId, day) }
      : k;
  g.replaceKindrels([...g.party(), ...g.stored()].filter((k) => won.has(k.uid)).map(mark));
}

/** The healing items in the bag, with counts. */
function healingItems(g: SliceGame): { id: ItemId; name: string; n: number }[] {
  return (Object.entries(g.items()) as [ItemId, number][])
    .filter(([id, n]) => n > 0 && g.db.items.get(id)?.kind === 'healing')
    .map(([id, n]) => ({ id, name: g.db.items.get(id)?.name ?? id, n }));
}

/**
 * Item healing between championship battles (§5 v0.56): pick a Kindrel, then an item; repeats
 * until the player is done. Free recovery is not given here.
 */
export async function healWithItems(env: RegistrarEnv): Promise<void> {
  const g = env.game;
  for (;;) {
    const items = healingItems(g);
    if (items.length === 0) {
      await env.say(REGISTRAR, ['You have no healing items left.']);
      return;
    }
    const party = g.party();
    const names = party.map((k) => {
      const name = k.nickname ?? g.db.forms.get(k.formId)?.name ?? k.formId;
      return `${name} ${Math.max(0, k.hp)}/${g.maxHp(k)}`;
    });
    const who = await env.choose(REGISTRAR, ['Which Kindrel?'], [...names, 'Done']);
    const k = party[who];
    if (!k) return;
    const pick = await env.choose(
      REGISTRAR,
      ['Which item?'],
      [...items.map((i) => `${i.name} ×${i.n}`), 'Back'],
    );
    const item = items[pick];
    if (!item) continue;
    const r = g.useItem(k.uid, item.id);
    if (!r.ok) await env.say(REGISTRAR, [r.reason]);
    else env.save();
  }
}

/**
 * The Team and Kindrel screens' championship context: the active region's championship, locked
 * between two battles of an endurance stage (track CHAMP; §5 v0.10, v0.56), else null.
 */
export function championshipShellCtx(
  g: SliceGame,
): { stage: ChampionshipState['stage']; locked: boolean } | null {
  const region = g.world.get().activeRegion;
  const s = region ? championshipOf(g, region) : undefined;
  if (!s || s.stage === 'complete' || s.stage === 'registration') return null;
  return { stage: s.stage, locked: midEnduranceStage(s) };
}

/**
 * Free recovery outside the venue ends any open endurance run (track CHAMP; §5 v0.56: no free
 * recovery inside an endurance stage): the run is forfeit as if the player had left. Returns
 * true when a run was forfeit.
 */
export function forfeitOpenRuns(g: SliceGame): boolean {
  let any = false;
  for (const s of Object.values(g.system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion)) {
    if (!s || !midEnduranceStage(s)) continue;
    store(g, forfeitStage(s));
    any = true;
  }
  return any;
}

/**
 * A championship created before track CHAMP has no rivals. They are added before the player's
 * first match of a draw (right after registering or after a bracket reset; `addRivalEntrants`),
 * never later: past that point the bracket holds the player's results, and the High Council and
 * final stage are built from it. Returns the stored new state, or null when nothing changed.
 */
export function addRivalsToOldChampionship(g: SliceGame, s: ChampionshipState): ChampionshipState | null {
  if (s.regionId === 'world' || s.entrants.some((e) => e.source === 'rival')) return null;
  const next = addRivalEntrants(s, rivalEntrantsFor(g, s.band, s.k));
  if (!next) return null;
  store(g, next);
  registerEntrants(g, next);
  return next;
}

/** How the registrar's talk ended. */
export type RegistrarEnd = 'refused' | 'notReady' | 'left' | 'complete' | 'locked';

const foeName = (g: SliceGame, id: string): string => {
  const t = g.trainer(id);
  return t.title ? `${t.title} ${t.name}` : t.name;
};

/** The registrar: opens, resumes and runs the region's championship one battle at a time. */
export async function talkToRegistrar(env: RegistrarEnv, regionId: RegionId): Promise<RegistrarEnd> {
  const g = env.game;
  const pack = regionPack(regionId);
  const name = pack?.def.name ?? regionId;
  const saved = championshipOf(g, regionId);
  if (saved?.stage === 'complete') {
    await env.say(REGISTRAR, [`You are the champion of the ${name}. The hall of records bears your name.`]);
    return 'complete';
  }
  const notReady = championshipNotReady(regionId);
  if (notReady && !saved) {
    await env.say(REGISTRAR, [notReady]);
    return 'notReady';
  }
  if (!hallsComplete(g.flags.get(), regionId)) {
    await env.say(REGISTRAR, [
      `The championship of the ${name} is open only to trainers who hold every crest of its halls. Come back when you do.`,
    ]);
    return 'refused';
  }
  let s: ChampionshipState;
  try {
    s = saved ?? ensureChampionship(g, regionId);
  } catch (e) {
    if (e instanceof RosterError || e instanceof ChampionshipError) {
      await env.say(REGISTRAR, ['The championship here is not ready yet. The field cannot be filled.']);
      return 'notReady';
    }
    throw e;
  }
  if (!saved) {
    env.save();
    await env.say(REGISTRAR, [
      `Welcome to the championship of the ${name}. You are registered: 64 trainers, one bracket.`,
      'Finish in the top three to face the High Council, then the champion.',
    ]);
  }
  registerEntrants(g, s);
  // A battle that was started but never reported (the game closed mid-battle) did not happen.
  // A run of endurance battles that was left (the game closed between two of them) is forfeit.
  if (s.inBattle || midEnduranceStage(s)) {
    const forfeit = midEnduranceStage(s);
    s = forfeitStage(s);
    store(g, s);
    env.save();
    if (forfeit)
      await env.say(REGISTRAR, [
        s.stage === 'council'
          ? 'You left the High Council between battles, so the stage starts over from its first seat.'
          : 'You left the final stage between battles. You go on from your last checkpoint.',
      ]);
  }

  for (;;) {
    // A championship saved before the rivals existed takes them at its next safe point.
    const upgraded = addRivalsToOldChampionship(g, s);
    if (upgraded) {
      s = upgraded;
      env.save();
      await env.say(REGISTRAR, ['The persistent rivals have joined the field. The bracket is drawn again.']);
    }
    const b = currentBattle(s);
    if (!b) return 'complete';
    const entrant = s.entrants.find((e) => e.id === b.trainerId);
    const id = entrant ? entrantBattleId(entrant) : b.trainerId;
    const rules = recoveryRules(s);
    if (rules.freeRecovery) g.healAll();
    await env.say(REGISTRAR, [
      `Next: ${roundName(b)} against ${foeName(g, id)}.${rules.freeRecovery ? ' Your Kindrels are rested.' : ''}`,
      // Track CLASS: the Tactician's field perk scouts a bracket opponent's lead.
      ...scoutLine(g, id, b.stage),
    ]);
    try {
      s = beginBattle(
        s,
        g.party().map((k) => k.uid),
      );
    } catch (e) {
      if (!(e instanceof ChampionshipError)) throw e;
      await env.say(REGISTRAR, [
        'Your team is locked for this stage. Bring the same Kindrels, in the same order, to go on.',
      ]);
      return 'locked';
    }
    store(g, s);
    const foe = g.trainer(id);
    // A trainer with lines (a rival, track CHAMP v2) speaks before the battle and after a win.
    if (foe.intro.length > 0) await env.say(foe.name, foe.intro);
    const result = await env.battle(id, b.kind, foe.format);
    if (result === 'won' && foe.defeat.length > 0) await env.say(foe.name, foe.defeat);
    const r = reportBattle(s, result === 'won');
    s = r.state;
    store(g, s);
    env.save();
    switch (r.effect) {
      case 'complete':
        // Track CLASS: the title joins the trainer's ledger (GDD §19: championships).
        g.recordAccomplishment('championshipTitle', { regionId });
        recordTitle(g, regionId, s.lockedRoster ?? g.party().map((k) => k.uid));
        env.save();
        env.complete(regionId);
        await env.say(REGISTRAR, [
          `The final stage is won. You are the champion of the ${name}!`,
          'Your name goes into the hall of records. The region is yours to leave with pride.',
        ]);
        return 'complete';
      case 'bracketReset': {
        await env.say(REGISTRAR, [
          'Out of the bracket. The rules give you another try: the same field, a new draw.',
        ]);
        const upgraded = addRivalsToOldChampionship(g, s);
        if (upgraded) {
          s = upgraded;
          env.save();
          await env.say(REGISTRAR, [
            'The persistent rivals have joined the field. The bracket is drawn again.',
          ]);
        }
        break;
      }
      case 'stageRestarted':
        await env.say(REGISTRAR, [
          s.stage === 'council'
            ? 'The High Council stands. The stage starts over from its first seat.'
            : 'Each battle of the final stage is a checkpoint: your earlier wins stand. You go on from the battle you lost.',
        ]);
        break;
      case 'stageCleared':
        await env.say(REGISTRAR, [
          s.stage === 'council'
            ? `You finish the bracket ${s.placing === 1 ? 'first' : s.placing === 2 ? 'second' : 'third'}. The High Council awaits: battle after battle, the same team.`
            : 'The High Council is beaten. Only the final stage remains.',
        ]);
        break;
      default:
        await env.say(REGISTRAR, ['A win. You go on.']);
    }
    for (;;) {
      const rules = recoveryRules(s);
      const options = rules.itemHealing
        ? ['Continue', 'Leave for now', 'Heal with items']
        : ['Continue', 'Leave for now'];
      const pick = await env.choose(REGISTRAR, ['Ready for the next battle?'], options);
      const choice = options[pick];
      if (choice === 'Continue') break;
      if (choice === 'Heal with items') {
        await healWithItems(env);
        continue;
      }
      if (midEnduranceStage(s)) {
        const sure = await env.choose(
          REGISTRAR,
          [
            s.stage === 'council'
              ? 'The High Council is fought battle after battle. Leave now and the stage starts over from its first seat.'
              : 'Each battle of the final stage is a checkpoint. Leave now and you start again from the next battle.',
          ],
          ['Stay', 'Leave anyway'],
        );
        if (sure !== 1) continue;
        s = forfeitStage(s);
        store(g, s);
        env.save();
      }
      await env.say(REGISTRAR, ['Your place is kept. Talk to me when you are ready.']);
      return 'left';
    }
  }
}

/**
 * The Tactician's field perk, "scouting shows bracket opponents' last-used leads" (track CLASS):
 * before a bracket battle, the Kindrel the opponent leads with. Other classes and stages: none.
 */
export function scoutLine(g: SliceGame, trainerId: string, stage: string): string[] {
  if (stage !== 'bracket' || !scoutsBracket(g.classes().primary)) return [];
  const lead = g.npcLead(trainerId);
  return lead ? [`Scouting: they lead with ${formName(g.db, lead)}.`] : [];
}
