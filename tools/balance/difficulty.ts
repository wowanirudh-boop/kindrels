/**
 * The difficulty curve (track T25 goal 4; TC9): a player-like team plays each region's halls
 * and championship at k = 0..7, and the simulation reports the win rate of every battle and
 * the chance to clear each stage within a number of tries.
 *
 * Opponents (T25b): by default the authored region data the campaign uses (`regionPacks`, T24):
 * each hall master in hall order, the real championship draw (`generateEntrants` with the
 * region's families, travelling families of the regions before it and its returning named
 * trainers, then the engine's bracket, with the player's six opponents in the order the
 * championship machine gives them), the authored High Council and champion. No rival is
 * authored yet, so the rival stays generated at the champion's position. `opponents:
 * 'generated'` keeps T25's generated stand-ins for comparison. The remaining assumptions (the
 * player's team and position, the AI standing in for the player) are listed in the report.
 */
import { HALLS_BY_K } from '../../content/economy/expected';
import { CONTENT } from '../../content/index';
import { bandFor } from '../../src/contracts/bands';
import type { BattleAgent, BattleFormat, SideId } from '../../src/contracts/battle';
import type { FamilyDef } from '../../src/contracts/form';
import {
  ADVANCED_REGION_IDS,
  type RegionId,
  STANDARD_REGION_IDS,
  TYPE_IDS,
  type TypeId,
} from '../../src/contracts/ids';
import type { NpcTeam } from '../../src/contracts/npcTeam';
import type { AiTier, Difficulty, TrainerDef, TrainerRole } from '../../src/contracts/trainer';
import {
  beginBattle,
  CHAMPIONSHIP_STORY_POS,
  COUNCIL_BAND_POS,
  createChampionship,
  currentBattle,
  ENTRANT_BAND_POS,
  ENTRANT_ROLE,
  ENTRANT_TEAM_SIZE,
  type EntrantSpec,
  entrantTrainerDef,
  generateEntrants,
  REGIONAL_CHAMPION_BAND_POS,
  REGIONAL_NPC_COUNT,
  type RosterFamily,
  register,
  reportBattle,
} from '../../src/engine/competition';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer, type RegionPack, regionPacks, teamSizeDeps } from '../../src/game/campaign/regions';
import { outcome, play, Tally } from './sims';
import { agent, balanceSetup, battleRoster, npcTeam } from './teams';

/** The region played at each k: the five standard regions, then the three advanced ones. */
export const REGION_BY_K: readonly RegionId[] = [...STANDARD_REGION_IDS, ...ADVANCED_REGION_IDS];

/** A player persona: the AI tier that stands in for the player's play. */
export const PERSONAS = { expert: 3, strategist: 2, casual: 1 } as const satisfies Record<string, AiTier>;
export type Persona = keyof typeof PERSONAS;

/** Assumption: hall h of H sits at band position 300 + 550·h/(H−1) and story position 100 + 700·h/(H−1). */
export function hallPlacement(h: number, halls: number): { relPos: number; storyPos: number; size: number } {
  const t = halls > 1 ? h / (halls - 1) : 0;
  return {
    relPos: Math.round(300 + 550 * t),
    storyPos: Math.round(100 + 700 * t),
    /** Leader teams grow from 4 to 6 through the region (rules allow 4–8). */
    size: 4 + Math.round(2 * t),
  };
}

/** Assumption: the player's ace sits at the hall's position, and at 900 for the championship. */
export const PLAYER_CHAMPIONSHIP_POS = 900;
/** GDD §17: a party of eight, and up to eight in a championship. */
export const PLAYER_TEAM_SIZE = 8;
/** Assumption: High Council, champion and rival field six. */
export const STAFF_TEAM_SIZE = 6;
/** Assumption: the rival meets the player at the champion's band position. */
export const RIVAL_BAND_POS = REGIONAL_CHAMPION_BAND_POS;

export type Stage = 'halls' | 'bracket' | 'council' | 'final';

export interface Opponent {
  label: string;
  stage: Stage;
  role: TrainerRole;
  relPos: number;
  storyPos: number;
  size: number;
  /** An authored trainer (halls, council, champion). */
  def?: TrainerDef;
  /** A bracket round of the real draw (0-based): the opponent comes from each run's draw. */
  round?: number;
}

export type OpponentSource = 'authored' | 'generated';

/** The authored data of the region played at k, or null when the region has none. */
export function authoredRegion(k: number): RegionPack | null {
  const pack = regionPacks().get(REGION_BY_K[k] as RegionId);
  if (!pack || pack.halls.length === 0 || pack.councilIds.length === 0 || !pack.championId) return null;
  if (!pack.rosterFamilies) return null;
  return pack;
}

function trainerOf(pack: RegionPack, id: string): TrainerDef {
  const t = pack.trainers.find((x) => x.id === id);
  if (!t) throw new Error(`${pack.id}: no trainer "${id}"`);
  return t;
}

const ROUND_LABELS = ['r64', 'r32', 'r16', 'qf', 'sf', 'final'] as const;

/** Region k's battles from its authored data (see the module note), or null. */
export function authoredOpponents(k: number): Opponent[] | null {
  const pack = authoredRegion(k);
  if (!pack) return null;
  const out: Opponent[] = [];
  const halls = [...pack.halls].sort(
    (a, b) => a.relLevel[1] - b.relLevel[1] || a.storyPos - b.storyPos || (a.id < b.id ? -1 : 1),
  );
  for (const [i, h] of halls.entries()) {
    const def = trainerOf(pack, h.hallMasterId);
    out.push({
      label: `hall ${i + 1} (${h.id})`,
      stage: 'halls',
      role: def.role,
      relPos: def.relLevel[1],
      storyPos: def.storyPos,
      size: def.team.members.length,
      def,
    });
  }
  for (const [i, l] of ROUND_LABELS.entries())
    out.push({
      label: `round ${i + 1} (${l})`,
      stage: 'bracket',
      role: 'entrantD',
      relPos: 0,
      storyPos: CHAMPIONSHIP_STORY_POS,
      size: 0,
      round: i,
    });
  for (const [i, id] of pack.councilIds.entries()) {
    const def = trainerOf(pack, id);
    out.push({
      label: `council ${i + 1}`,
      stage: 'council',
      role: 'councillor',
      relPos: def.relLevel[1],
      storyPos: def.storyPos,
      size: def.team.members.length,
      def,
    });
  }
  const champ = trainerOf(pack, pack.championId as string);
  out.push({
    label: 'champion',
    stage: 'final',
    role: 'champion',
    relPos: champ.relLevel[1],
    storyPos: champ.storyPos,
    size: champ.team.members.length,
    def: champ,
  });
  out.push({
    label: 'rival (generated)',
    stage: 'final',
    role: 'rival',
    relPos: RIVAL_BAND_POS,
    storyPos: CHAMPIONSHIP_STORY_POS,
    size: STAFF_TEAM_SIZE,
  });
  return out;
}

const uniqueFamilies = (lists: readonly RosterFamily[][]): RosterFamily[] => {
  const seen = new Set<string>();
  const out: RosterFamily[] = [];
  for (const f of lists.flat())
    if (!seen.has(f.familyId)) {
      seen.add(f.familyId);
      out.push(f);
    }
  return out;
};

/**
 * The player's six bracket opponents in one run: the region's real draw for `saveSeed` (63
 * entrants: generated from the region's families and the travelling families of the regions
 * played before it, plus its returning named trainers; no rivals, as the campaign has none
 * yet), each round the opponent the championship machine gives after the player won the last.
 */
export function bracketPath(k: number, saveSeed: number): EntrantSpec[] {
  const pack = authoredRegion(k);
  if (!pack?.rosterFamilies) throw new Error(`k ${k}: no authored region`);
  const regionFamilies = pack.rosterFamilies(CONTENT);
  const travel = uniqueFamilies(
    REGION_BY_K.slice(0, k).map((r) => regionPacks().get(r)?.rosterFamilies?.(CONTENT) ?? []),
  ).filter((f) => !regionFamilies.some((g) => g.familyId === f.familyId));
  const band = bandFor(k);
  const entrants = generateEntrants({
    regionId: pack.id,
    band,
    k,
    saveSeed,
    regionFamilies,
    travelFamilies: travel,
    rivals: [],
    returning: pack.returning.map((r) => ({ trainer: r.trainer, tier: r.tier })),
    names: pack.entrantNames,
    npcCount: REGIONAL_NPC_COUNT,
  });
  let st = register(
    createChampionship({
      regionId: pack.id,
      k,
      band,
      saveSeed,
      entrants,
      councilIds: pack.councilIds,
      championId: pack.championId as never,
    }),
  );
  const out: EntrantSpec[] = [];
  for (let i = 0; i < ROUND_LABELS.length; i++) {
    const b = currentBattle(st);
    if (b?.stage !== 'bracket') break;
    const e = st.entrants.find((x) => x.id === b.trainerId);
    if (!e) throw new Error(`no entrant ${b.trainerId}`);
    out.push(e);
    st = reportBattle(beginBattle(st, ['player']), true).state;
  }
  return out;
}

/** The battles of region k in order: its halls, six bracket rounds, the High Council, champion and rival. */
export function regionOpponents(k: number, source: OpponentSource = 'authored'): Opponent[] {
  if (source === 'authored') {
    const authored = authoredOpponents(k);
    if (authored) return authored;
  }
  const halls = HALLS_BY_K[k] ?? 0;
  const out: Opponent[] = [];
  for (let h = 0; h < halls; h++) {
    const p = hallPlacement(h, halls);
    out.push({ label: `hall ${h + 1}`, stage: 'halls', role: 'hallMaster', ...p });
  }
  const bracket = ['D', 'C', 'B', 'A', 'S', 'S'] as const;
  for (const [i, t] of bracket.entries())
    out.push({
      label: `round ${i + 1} (${t})`,
      stage: 'bracket',
      role: `entrant${t}`,
      relPos: ENTRANT_BAND_POS[t],
      storyPos: CHAMPIONSHIP_STORY_POS,
      size: ENTRANT_TEAM_SIZE[t],
    });
  for (const [i, pos] of COUNCIL_BAND_POS.entries())
    out.push({
      label: `council ${i + 1}`,
      stage: 'council',
      role: 'councillor',
      relPos: pos,
      storyPos: CHAMPIONSHIP_STORY_POS,
      size: STAFF_TEAM_SIZE,
    });
  out.push({
    label: 'champion',
    stage: 'final',
    role: 'champion',
    relPos: REGIONAL_CHAMPION_BAND_POS,
    storyPos: CHAMPIONSHIP_STORY_POS,
    size: STAFF_TEAM_SIZE,
  });
  out.push({
    label: 'rival',
    stage: 'final',
    role: 'rival',
    relPos: RIVAL_BAND_POS,
    storyPos: CHAMPIONSHIP_STORY_POS,
    size: STAFF_TEAM_SIZE,
  });
  return out;
}

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const typesOf = (f: FamilyDef): Set<TypeId> =>
  new Set(f.forms.flatMap((id) => [...(CONTENT.forms.get(id)?.types ?? [])]));
const isLegendary = (f: FamilyDef) => f.forms.some((id) => CONTENT.forms.get(id)?.legendary);
const catalogFamily = (f: FamilyDef) => f.forms.every((id) => (CONTENT.forms.get(id)?.index ?? 9999) <= 800);

/** Non-legendary catalog families whose home is the region (all of them when fewer than 12). */
export function regionFamilies(region: RegionId): FamilyDef[] {
  const all = FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f));
  const home = all.filter((f) => f.homeRegion === region);
  return home.length >= 12 ? home : all;
}

function pickFamilies(rng: ReturnType<typeof createRng>, pool: readonly FamilyDef[], n: number): FamilyDef[] {
  const out: FamilyDef[] = [];
  const left = [...pool];
  while (out.length < n && left.length > 0)
    out.push(left.splice(rng.int(0, left.length - 1), 1)[0] as FamilyDef);
  return out;
}

/** A hall's element: a type with at least `size` region families, drawn by the hall's seed. */
function hallFamilies(
  rng: ReturnType<typeof createRng>,
  pool: readonly FamilyDef[],
  size: number,
): FamilyDef[] {
  const types = TYPE_IDS.filter((t) => pool.filter((f) => typesOf(f).has(t)).length >= size);
  if (types.length === 0) return pickFamilies(rng, pool, size);
  const t = rng.pick(types);
  return pickFamilies(
    rng,
    pool.filter((f) => typesOf(f).has(t)),
    size,
  );
}

export interface CurveOptions {
  ks: readonly number[];
  persona: Persona;
  difficulty: Difficulty;
  /** Battles per opponent (each with a fresh player team and opponent team). */
  runs: number;
  /**
   * The index of the first of those battles (default 0). A battle's seed comes from its index, so
   * runs 0..n-1 measured in pieces (`runs: 1, firstRun: i`) play exactly the same games.
   */
  firstRun?: number;
  seed: number;
  /** Authored region trainers where they exist (default), or T25's generated stand-ins. */
  opponents?: OpponentSource;
  /** Only the opponents this keeps (e.g. one hall, measured with many runs). */
  filter?: (o: Opponent) => boolean;
  /** The player's band position in the championship (default `PLAYER_CHAMPIONSHIP_POS`; track CHAMP v3). */
  playerChampionshipPos?: number;
}

export interface CurveRow {
  k: number;
  label: string;
  stage: Stage;
  aiTier: AiTier;
  /** Player ace level and opponent ace level (the last run's). */
  levels: [number, number];
  result: Tally;
  /** The opponent's role (prize); for a bracket round, the role met most often. */
  role: TrainerRole;
  /** Bracket rounds: opponents met by entrant tier ('rival' never occurs yet). */
  tiers?: Partial<Record<string, number>>;
  /** True when the opponent is authored data (or drawn from it). */
  authored: boolean;
}

function teamFromDef(def: TrainerDef, k: number, difficulty: Difficulty, seed: number): NpcTeam {
  const keepType = hallOfTrainer(def.id)?.identity;
  return buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed },
    { db: CONTENT, ...(keepType ? { keepType } : {}), ...teamSizeDeps(def.id, difficulty) },
  );
}

function modeRole(tiers: Partial<Record<string, number>>): TrainerRole {
  const best = Object.entries(tiers).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0) || (a[0] < b[0] ? -1 : 1))[0];
  return ENTRANT_ROLE[(best?.[0] ?? 'D') as keyof typeof ENTRANT_ROLE];
}

export interface CurveRun {
  options: CurveOptions;
  rows: CurveRow[];
  errors: string[];
}

export function difficultyCurve(o: CurveOptions): CurveRun {
  const out: CurveRun = { options: o, rows: [], errors: [] };
  const base = combine32(o.seed >>> 0, fnv1a32(`curve:${o.persona}:${o.difficulty}`));
  for (const k of o.ks) {
    const region = REGION_BY_K[k] as RegionId;
    const pool = regionFamilies(region);
    // The player's team draws on every region played so far.
    const seen = new Set(REGION_BY_K.slice(0, k + 1));
    const visited = FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f) && seen.has(f.homeRegion));
    const playerPool = visited.length >= 12 ? visited : pool;
    const opponents = regionOpponents(k, o.opponents ?? 'authored');
    // One real draw per run, shared by its six bracket rounds.
    const paths = new Map<number, EntrantSpec[]>();
    const pathOf = (r: number): EntrantSpec[] => {
      let p = paths.get(r);
      if (!p) {
        p = bracketPath(k, deriveSeed(base, k * 100_000 + 99_000 + r));
        paths.set(r, p);
      }
      return p;
    };
    for (const [j, opp] of opponents.entries()) {
      if (o.filter && !o.filter(opp)) continue;
      const row: CurveRow = {
        k,
        label: opp.label,
        stage: opp.stage,
        aiTier: 0,
        levels: [0, 0],
        result: new Tally(),
        role: opp.role,
        authored: opp.def !== undefined || opp.round !== undefined,
      };
      const tiers: Partial<Record<string, number>> = {};
      const first = o.firstRun ?? 0;
      for (let r = first; r < first + o.runs; r++) {
        const s = deriveSeed(base, k * 100_000 + j * 1000 + r);
        const rng = createRng(s);
        try {
          let foe: NpcTeam;
          let profile: string | undefined;
          let plan: TrainerDef['plan'];
          let format: BattleFormat = 'singles';
          let foeRelPos = opp.relPos;
          if (opp.round !== undefined) {
            const e = pathOf(r)[opp.round];
            if (!e) throw new Error(`no bracket opponent in round ${opp.round + 1}`);
            tiers[e.tier] = (tiers[e.tier] ?? 0) + 1;
            const def = entrantTrainerDef(e, region);
            foe = teamFromDef(def, k, o.difficulty, s);
            profile = def.aiProfile;
            foeRelPos = e.relPos;
          } else if (opp.def) {
            foe = teamFromDef(opp.def, k, o.difficulty, s);
            profile = opp.def.aiProfile;
            plan = opp.def.plan;
            format = opp.def.format;
          } else {
            const foeFamilies =
              opp.stage === 'halls'
                ? hallFamilies(rng, pool, opp.size)
                : pickFamilies(
                    rng,
                    FAMILIES.filter((f) => !isLegendary(f) && catalogFamily(f)),
                    opp.size,
                  );
            foe = npcTeam(
              {
                members: foeFamilies.map((f) => ({ family: f.id })),
                k,
                role: opp.role,
                relPos: opp.relPos,
                storyPos: opp.storyPos,
                seed: s,
                difficulty: o.difficulty,
                regionId: region,
              },
              `foe-${s}`,
            );
          }
          const mine = pickFamilies(rng, playerPool, PLAYER_TEAM_SIZE);
          const playerPos =
            opp.stage === 'halls' ? foeRelPos : (o.playerChampionshipPos ?? PLAYER_CHAMPIONSHIP_POS);
          // The player's team is built like a story trainer's (kit and talents by k) at the player's position.
          const player = npcTeam(
            {
              members: mine.map((f) => ({ family: f.id })),
              k,
              role: 'story',
              relPos: playerPos,
              storyPos: opp.storyPos,
              seed: s + 1,
              difficulty: 'normal',
              regionId: region,
              format,
              uncut: true,
            },
            `player-${s}`,
          );
          const p = battleRoster(player, 'p');
          const f = battleRoster(foe, 'f');
          row.aiTier = foe.aiTier;
          row.levels = [p[0]?.level ?? 0, f[0]?.level ?? 0];
          const side: SideId = r % 2 === 0 ? 0 : 1;
          const agents: [BattleAgent, BattleAgent] = [
            agent(PERSONAS[o.persona], 'player', s + 2),
            agent(foe.aiTier, 'npc', s + 3, profile, plan),
          ];
          const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, s, {
            format,
            callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
          });
          const sim = play(setup, side === 0 ? agents : [agents[1], agents[0]], out.errors);
          if (!sim) continue;
          const res = outcome(sim.result, side);
          row.result.add(res);
        } catch (e) {
          out.errors.push(`k${k} ${opp.label} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      if (opp.round !== undefined) {
        row.tiers = tiers;
        row.role = modeRole(tiers);
      }
      out.rows.push(row);
    }
  }
  return out;
}

/** The chance to win a run of battles in a row (a stage restarts on a loss). */
export function streak(rows: readonly CurveRow[]): number {
  return rows.reduce((p, r) => p * r.result.rate, 1);
}

/**
 * The chance to clear the 64-entrant bracket in one draw (GDD v0.51: the top three progress;
 * T25c): win the first four rounds, then the semifinal, or lose it and win the match for third
 * place. The final itself no longer matters. The third-place match is approximated by the final's
 * opponent (the other semifinal's side of the draw). With fewer than six rounds, all must be won.
 */
export function bracketClear(rows: readonly CurveRow[]): number {
  if (rows.length !== 6) return streak(rows);
  const p = rows.map((r) => r.result.rate);
  const sf = p[4] as number;
  const third = p[5] as number;
  return streak(rows.slice(0, 4)) * (sf + (1 - sf) * third);
}

/** The chance to clear with success chance `p` per try within `tries` tries. */
export const withinTries = (p: number, tries: number) => 1 - (1 - p) ** tries;

export interface StageSummary {
  k: number;
  stage: Stage;
  /** Halls: the lowest single-hall win rate; other stages: the chance to clear the stage in one try. */
  perTry: number;
  /** Expected tries (1 / perTry; Infinity at 0). */
  tries: number;
}

export function stageSummaries(run: CurveRun): StageSummary[] {
  const out: StageSummary[] = [];
  for (const k of run.options.ks) {
    const rows = run.rows.filter((r) => r.k === k);
    for (const stage of ['halls', 'bracket', 'council', 'final'] as const) {
      const sr = rows.filter((r) => r.stage === stage);
      if (sr.length === 0) continue;
      const perTry =
        stage === 'halls'
          ? Math.min(...sr.map((r) => r.result.rate))
          : stage === 'bracket'
            ? bracketClear(sr)
            : streak(sr);
      out.push({ k, stage, perTry, tries: perTry > 0 ? 1 / perTry : Number.POSITIVE_INFINITY });
    }
  }
  return out;
}
