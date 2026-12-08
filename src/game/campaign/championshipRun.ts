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
 *   player may stop between any two battles.
 * - Prizes are settled by the game's settle hub after each battle (`SliceGame.afterBattle`),
 *   so the engine's `onBattleSettled` hook is not used here.
 */

import { completedRegionCount } from '../../contracts/bands';
import type { BattleFormat, BattleKind } from '../../contracts/battle';
import type { RegionId, TrainerId } from '../../contracts/ids';
import {
  beginBattle,
  type ChampionshipBattle,
  ChampionshipError,
  type ChampionshipState,
  createChampionship,
  currentBattle,
  recoveryRules,
  register,
  reportBattle,
} from '../../engine/competition/championship';
import { type EntrantSpec, entrantTrainerDef } from '../../engine/competition/entrant';
import { generateEntrants, REGIONAL_NPC_COUNT, RosterError } from '../../engine/competition/rosterGen';
import { regionBand } from '../../engine/world/travel';
import { CHAMPIONSHIP_SLICE } from '../competition/championshipSlice';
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
    const def = entrantTrainerDef(e, region);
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
    rivals: [],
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
  if (s.inBattle) {
    s = { ...s, inBattle: false };
    store(g, s);
  }

  for (;;) {
    const b = currentBattle(s);
    if (!b) return 'complete';
    const entrant = s.entrants.find((e) => e.id === b.trainerId);
    const id = entrant ? entrantBattleId(entrant) : b.trainerId;
    const rules = recoveryRules(s);
    if (rules.freeRecovery) g.healAll();
    await env.say(REGISTRAR, [
      `Next: ${roundName(b)} against ${foeName(g, id)}.${rules.freeRecovery ? ' Your Kindrels are rested.' : ''}`,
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
    const format = g.trainer(id).format;
    const result = await env.battle(id, b.kind, format);
    const r = reportBattle(s, result === 'won');
    s = r.state;
    store(g, s);
    env.save();
    switch (r.effect) {
      case 'complete':
        // Track CLASS: the title joins the trainer's ledger (GDD §19: championships).
        g.recordAccomplishment('championshipTitle', { regionId });
        env.complete(regionId);
        await env.say(REGISTRAR, [
          `The final stage is won. You are the champion of the ${name}!`,
          'Your name goes into the hall of records. The region is yours to leave with pride.',
        ]);
        return 'complete';
      case 'bracketReset':
        await env.say(REGISTRAR, [
          'Out of the bracket. The rules give you another try: the same field, a new draw.',
        ]);
        break;
      case 'stageRestarted':
        await env.say(REGISTRAR, [
          s.stage === 'council'
            ? 'The High Council stands. The stage starts over from its first seat.'
            : 'The final stage starts over from its first battle.',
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
    const pick = await env.choose(REGISTRAR, ['Ready for the next battle?'], ['Continue', 'Leave for now']);
    if (pick !== 0) {
      await env.say(REGISTRAR, ['Your place is kept. Talk to me when you are ready.']);
      return 'left';
    }
  }
}
