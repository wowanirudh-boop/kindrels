/**
 * The global championship in the game layer (track I7; engine: T27's `global.ts` on T19's
 * regional machine). It builds `GlobalSetupInput` from the save, creates and registers the
 * 64-player championship, keeps it in the `championship` slice under region `world` (T27's
 * convention), and gives the hub the next opponent, battle reports and the final standings.
 *
 * Fallbacks while the save lacks data (each PLACEHOLDER, replaced as the save fills):
 * - **Regions.** A region's champion and High Council come from `db.trainers` through its
 *   saved championship; without one, generated placeholder staff (families of the region, as
 *   T27's fixtures do) and a generated regional field (`generateEntrants`, never played) so the
 *   global field can draw its regional entrants. A region's k is `completedAtEntry` from the
 *   world slice, else its index in `REGION_IDS`.
 * - **Rivals.** The five story rivals' real careers (track CHAMP, `../competition/rivalCareer`):
 *   the `rivals` slice, seeded from the story's rival teams and brought up to date with the
 *   player's milestones. A test may still pass its own `RivalDef`s.
 *
 * Completion sets the flag `endgame-global-complete` in the flags slice, so it survives a save
 * whether or not the championship slice is registered, and writes the world finishes into the
 * rivals slice when it holds rivals. The global championship pays no money (no prize rule is
 * decided for it; an I7 minor decision).
 */

import { CAST } from '../../../content/story/cast';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { bandFor } from '../../contracts/bands';
import type { FamilyDef } from '../../contracts/form';
import { type FamilyId, REGION_IDS, type RegionId, type RivalId, trainerId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import {
  applyGlobalResults,
  beginBattle,
  CHAMPION_BAND_POS,
  type ChampionshipBattle,
  type ChampionshipHooks,
  type ChampionshipState,
  COUNCIL_BAND_POS,
  createChampionship,
  createGlobalChampionship,
  currentBattle,
  entrantTrainerDef,
  GLOBAL_K,
  GLOBAL_REGION,
  type GlobalSetupInput,
  type GlobalStanding,
  generateEntrants,
  globalBand,
  globalStaffDef,
  globalStandings,
  REGIONAL_CHAMPION_TEAM,
  type RecoveryRules,
  type RegionalRecord,
  type ReportResult,
  type RosterFamily,
  recoveryRules,
  register,
  reportBattle,
} from '../../engine/competition';
import { initRivals, type RivalDef, type RivalState } from '../../engine/rivals';
import { createRng, fnv1a32 } from '../../engine/rng';
import { CHAMPIONSHIP_SLICE } from '../competition/championshipSlice';
import { storyRivalDefs, syncRivalCareers, withRivalLines } from '../competition/rivalCareer';
import { RIVALS_SLICE } from '../competition/rivalsSlice';
import type { SliceGame } from '../slice/game';
import {
  applyEndgameBattle,
  ENDURANCE_PRESET,
  type EndgameAfter,
  type EndgameBattle,
  flagOf,
  prepareEndgameBattle,
  setFlagInPlace,
} from './battles';

/** Set once the global championship is complete (flags slice). */
export const GLOBAL_COMPLETE_FLAG = 'endgame-global-complete';
/** Team size of a placeholder councillor. */
export const PLACEHOLDER_STAFF_TEAM = 6;
/** Team size of a placeholder champion: eight, as every regional champion (owner decision v0.67). */
export const PLACEHOLDER_CHAMPION_TEAM = REGIONAL_CHAMPION_TEAM;
/** High Council size of a placeholder region. */
export const PLACEHOLDER_COUNCIL_SIZE = 4;
/** Starting families of a placeholder rival. */
export const PLACEHOLDER_RIVAL_FAMILIES = 6;

/** A region's display name: the content's, else its id in title case. */
export function regionName(g: SliceGame, r: RegionId): string {
  return (
    g.db.regions.get(r)?.name ??
    r
      .split('-')
      .map((w) => (w[0] ?? '').toUpperCase() + w.slice(1))
      .join(' ')
  );
}

function isLegendaryFamily(g: SliceGame, f: FamilyDef): boolean {
  return f.forms.some((id) => g.db.forms.get(id)?.legendary === true);
}

/** Every non-legendary family as the roster generator sees it, sorted by id. */
export function rosterFamilies(g: SliceGame): RosterFamily[] {
  return [...g.db.families.values()]
    .filter((f) => !isLegendaryFamily(g, f))
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .flatMap((f) => {
      const root = g.db.forms.get(f.root);
      return root ? [{ familyId: f.id, types: root.types }] : [];
    });
}

function familiesOf(g: SliceGame, r: RegionId): { home: RosterFamily[]; travel: RosterFamily[] } {
  const all = rosterFamilies(g);
  const home = all.filter((f) => g.db.families.get(f.familyId)?.homeRegion === r);
  const travel = all.filter((f) => g.db.families.get(f.familyId)?.homeRegion !== r);
  return { home: home.length > 0 ? home : all, travel };
}

/** `n` distinct families drawn from `list` by a seeded stream. */
function drawFamilies(list: readonly RosterFamily[], n: number, seed: number): FamilyId[] {
  const rng = createRng(seed);
  const left = [...list];
  const out: FamilyId[] = [];
  while (out.length < n && left.length > 0)
    out.push((left.splice(rng.int(0, left.length - 1), 1)[0] as RosterFamily).familyId);
  return out;
}

/** PLACEHOLDER: a region's champion or councillor when the save has none. */
export function placeholderStaff(
  g: SliceGame,
  regionId: RegionId,
  role: 'champion' | 'councillor',
  n = 0,
): TrainerDef {
  const id = role === 'champion' ? `${regionId}-champion` : `${regionId}-council-${n}`;
  const name = regionName(g, regionId);
  return {
    id: trainerId(id),
    name: role === 'champion' ? `Champion of ${name}` : `Councillor ${n} of ${name}`,
    title: role === 'champion' ? 'Champion' : 'High Councillor',
    role,
    regionId,
    relLevel: [1000, 1000],
    storyPos: 1000,
    aiProfile: 'adaptive',
    team: {
      members: drawFamilies(
        familiesOf(g, regionId).home,
        role === 'champion' ? PLACEHOLDER_CHAMPION_TEAM : PLACEHOLDER_STAFF_TEAM,
        fnv1a32(`${g.save.seed}:${id}`),
      ).map((familyId) => ({ familyId })),
    },
    format: 'singles',
    intro: [],
    defeat: [],
  };
}

/**
 * The five story rivals as `RivalDef`s (track CHAMP: the story's own, `storyRivalDefs`). The
 * old placeholder families remain only as `placeholderRivalDefs` for tests.
 */
export function endgameRivalDefs(_g: SliceGame): RivalDef[] {
  return storyRivalDefs();
}

/** The former placeholder rivals: random families, rising careers (kept for tests). */
export function placeholderRivalDefs(g: SliceGame): RivalDef[] {
  const all = rosterFamilies(g);
  return RIVAL_ROSTER.map((id, i) => {
    const cast = CAST.find((c) => c.role === 'rival' && (c as { rivalId?: RivalId }).rivalId === id);
    return {
      id,
      trainerId: trainerId(`rival-${id}`),
      name: cast?.name ?? String(id),
      aiProfile: 'adaptive',
      regionOrder: [...REGION_IDS],
      startFamilies: drawFamilies(all, PLACEHOLDER_RIVAL_FAMILIES, fnv1a32(`${g.save.seed}:rival:${id}`)),
      startCareerTenths: 40 + 10 * i,
    };
  });
}

function placeholderNames(g: SliceGame, r: RegionId): string[] {
  const name = regionName(g, r);
  return Array.from({ length: 80 }, (_, i) => `${name} trainer ${i + 1}`);
}

/** A region's k: when it was first entered, else its order index. */
function regionK(g: SliceGame, r: RegionId): number {
  const s = g.world.get().regions[r];
  return s ? s.completedAtEntry : REGION_IDS.indexOf(r);
}

function trainerOr(g: SliceGame, id: string, fallback: () => TrainerDef): TrainerDef {
  return g.db.trainers.get(id as never) ?? fallback();
}

/** One region's record for the global field, from the save or placeholders. */
export function regionalRecord(g: SliceGame, regionId: RegionId): RegionalRecord {
  const k = regionK(g, regionId);
  const saved = g.system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion[regionId] ?? null;
  if (saved) {
    return {
      regionId,
      k: saved.k,
      champion: trainerOr(g, saved.championId, () => placeholderStaff(g, regionId, 'champion')),
      council: saved.councilIds.map((id, i) =>
        trainerOr(g, id, () => placeholderStaff(g, regionId, 'councillor', i + 1)),
      ),
      championship: saved,
    };
  }
  const champion = placeholderStaff(g, regionId, 'champion');
  const council = Array.from({ length: PLACEHOLDER_COUNCIL_SIZE }, (_, i) =>
    placeholderStaff(g, regionId, 'councillor', i + 1),
  );
  const band = bandFor(Math.min(k, GLOBAL_K));
  const fams = familiesOf(g, regionId);
  const entrants = generateEntrants({
    regionId,
    band,
    k,
    saveSeed: g.save.seed,
    regionFamilies: fams.home,
    travelFamilies: fams.travel,
    rivals: [],
    returning: [],
    names: placeholderNames(g, regionId),
  });
  const championship = createChampionship({
    regionId,
    k,
    band,
    saveSeed: g.save.seed,
    entrants,
    councilIds: council.map((c) => c.id),
    championId: champion.id,
  });
  return { regionId, k, champion, council, championship };
}

/**
 * The rivals' real careers, synced with the player's milestones (track CHAMP); with `defs`, a
 * test's own rivals at the start of their careers when the save holds none.
 */
export function endgameRivals(g: SliceGame, defs?: readonly RivalDef[]): RivalState[] {
  const saved = g.system.handle(g.save, RIVALS_SLICE).get().rivals;
  if (saved.length === 0 && defs) return initRivals(defs, g.save.seed, bandFor(0));
  return structuredClone(syncRivalCareers(g));
}

/** The global championship's setup input from the save (every region, with fallbacks). */
export function globalSetupInput(
  g: SliceGame,
  o: { rivalDefs?: readonly RivalDef[] } = {},
): GlobalSetupInput {
  return {
    saveSeed: g.save.seed,
    regions: REGION_IDS.map((r) => regionalRecord(g, r)),
    rivals: endgameRivals(g, o.rivalDefs),
  };
}

/** Why the World Arena is closed, or null when it is open: every region must be complete. */
export function globalChampionshipLock(g: SliceGame): string | null {
  const left = REGION_IDS.filter((r) => g.world.get().regions[r]?.status !== 'complete');
  return left.length === 0
    ? null
    : `The World Arena opens once every region is complete (${left.length} to go).`;
}

/** True once the global championship is complete (flag or saved state). */
export function isGlobalChampionshipComplete(g: SliceGame): boolean {
  if (flagOf(g, GLOBAL_COMPLETE_FLAG) === true) return true;
  return g.system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion[GLOBAL_REGION]?.stage === 'complete';
}

/** The next global battle, as the hub shows it. */
export interface GlobalBattleInfo {
  battle: ChampionshipBattle;
  trainer: TrainerDef;
  /** e.g. "Round of 64", "World Council 2", "Final stage: rival". */
  label: string;
}

export interface GlobalReport {
  report: ReportResult;
  complete: boolean;
  standings: GlobalStanding[] | null;
}

const STAGE_LABEL: Readonly<Record<string, string>> = {
  final: 'Final',
  sf: 'Semi-final',
  qf: 'Quarter-final',
  third: 'Third-place match',
  champion: 'Final stage: the world number one',
  rival: 'Final stage: rival',
};

/** A battle's label for players. */
export function globalBattleLabel(b: ChampionshipBattle): string {
  if (b.stage === 'council') return `World Council ${b.index + 1}`;
  const known = STAGE_LABEL[b.label];
  if (known) return known;
  const m = /^r(\d+)$/.exec(b.label);
  return m ? `Round of ${m[1]}` : b.label;
}

/** The global championship over a `SliceGame`. */
export class GlobalChampionshipRun {
  private records: RegionalRecord[] | null = null;

  constructor(
    readonly g: SliceGame,
    private readonly o: { rivalDefs?: readonly RivalDef[] } = {},
  ) {}

  private slice() {
    return this.g.system.handle(this.g.save, CHAMPIONSHIP_SLICE);
  }

  /** The saved state, or null before the championship is created. */
  state(): ChampionshipState | null {
    return this.slice().get().byRegion[GLOBAL_REGION] ?? null;
  }

  private persist(s: ChampionshipState): void {
    const cur = this.slice().get();
    this.slice().set({ byRegion: { ...cur.byRegion, [GLOBAL_REGION]: s } });
  }

  private regions(): RegionalRecord[] {
    this.records ??= REGION_IDS.map((r) => regionalRecord(this.g, r));
    return this.records;
  }

  /** Creates, registers (draws the bracket) and saves the championship once; returns it. */
  ensure(): ChampionshipState {
    const have = this.state();
    if (have) return have;
    const input: GlobalSetupInput = {
      saveSeed: this.g.save.seed,
      regions: this.regions(),
      rivals: endgameRivals(this.g, this.o.rivalDefs),
    };
    const s = register(createGlobalChampionship(input).state);
    this.persist(s);
    return s;
  }

  isComplete(): boolean {
    return isGlobalChampionshipComplete(this.g);
  }

  /** The trainer definition of an opponent in the global championship. */
  trainerOf(s: ChampionshipState, id: string): TrainerDef {
    if (id === s.championId || s.councilIds.includes(id as never)) {
      const rec = this.regions().find((r) => r.champion.id === id);
      if (!rec) throw new Error(`no region's champion is ${id}`);
      if (id === s.championId) return globalStaffDef(rec.champion, 'champion', CHAMPION_BAND_POS);
      const i = s.councilIds.indexOf(id as never);
      return globalStaffDef(rec.champion, 'councillor', COUNCIL_BAND_POS[i] ?? CHAMPION_BAND_POS);
    }
    const e = s.entrants.find((x) => x.id === id);
    if (!e) throw new Error(`${id} is not in the global championship`);
    return withRivalLines(entrantTrainerDef(e, 'global'), 'world');
  }

  /** The next battle, or null when there is none (not created, or complete). */
  current(): GlobalBattleInfo | null {
    const s = this.state();
    if (!s) return null;
    const b = currentBattle(s);
    if (!b) return null;
    return { battle: b, trainer: this.trainerOf(s, b.trainerId), label: globalBattleLabel(b) };
  }

  /** What the player may do between battles now. */
  recovery(): RecoveryRules | null {
    const s = this.state();
    return s ? recoveryRules(s) : null;
  }

  /** The next battle, ready for the view. */
  prepare(): EndgameBattle {
    const s = this.ensure();
    const info = this.current();
    if (!info) throw new Error('the global championship has no battle to play');
    const endurance = info.battle.stage !== 'bracket';
    return prepareEndgameBattle(this.g, {
      kind: 'trainer',
      origin: 'global',
      battleKind: info.battle.kind === 'rival' ? 'rival' : 'championship',
      trainer: info.trainer,
      k: GLOBAL_K,
      band: globalBand(),
      format: 'singles',
      seedLabel: `global:${s.attempt}:${info.battle.matchId}`,
      ...(endurance ? { rulesPreset: ENDURANCE_PRESET } : {}),
    });
  }

  /**
   * Reports the current battle (won or not). Begins and reports in one step, so a save never
   * holds a battle in progress. On completion: the flag, and the rivals' world finishes.
   */
  report(won: boolean, hooks: ChampionshipHooks = {}): GlobalReport {
    const s = this.ensure();
    const roster = this.g.party().map((k) => k.uid as string);
    const r = reportBattle(beginBattle(s, roster.length > 0 ? roster : ['player-roster']), won, hooks);
    this.persist(r.state);
    const complete = r.state.stage === 'complete';
    let standings: GlobalStanding[] | null = null;
    if (complete) {
      // Track CLASS: the world title joins the trainer's ledger once (GDD §19: championships).
      if (this.g.flags.get()[GLOBAL_COMPLETE_FLAG as never] !== true)
        this.g.recordAccomplishment('championshipTitle', { regionId: 'world' });
      setFlagInPlace(this.g, GLOBAL_COMPLETE_FLAG, true);
      standings = globalStandings(r.state);
      const rivals = this.g.system.handle(this.g.save, RIVALS_SLICE);
      if (standings && rivals.get().rivals.length > 0)
        rivals.set({ rivals: applyGlobalResults(rivals.get().rivals, standings) });
    }
    return { report: r, complete, standings };
  }

  /** Applies a played battle (party, items; no money) and reports it. */
  reportResult(
    b: EndgameBattle,
    result: Parameters<typeof applyEndgameBattle>[2],
  ): GlobalReport & { after: EndgameAfter } {
    const after = applyEndgameBattle(this.g, b, result);
    return { ...this.report(after.end === 'won'), after };
  }

  /** The final world rankings once complete (null before). */
  standings(): GlobalStanding[] | null {
    const s = this.state();
    return s ? globalStandings(s) : null;
  }

  /** A standing's display name. */
  nameOf(id: string): string {
    if (id === 'player') return 'You';
    const s = this.state();
    if (!s) return id;
    try {
      return this.trainerOf(s, id).name;
    } catch {
      return id;
    }
  }
}
