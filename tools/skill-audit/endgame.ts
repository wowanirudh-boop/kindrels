/**
 * The endgame venues for the skill audit (track SKILL-AUDIT §1): the first battle of every
 * facility, every grandmaster trial and each round of the Crown Circuit, each played by every
 * player arm on the same prepared battle. Levels are fixed by each venue, so overlevelling is
 * not possible there.
 *
 * The entry is a strong late party (the highest base-total final forms, one per family), as
 * tests/sim/story-runtime/endgame-facilities.test.ts builds it, so the result is about the venue
 * and the play, not the late save's early-catalog party.
 */
import { FACILITIES } from '../../content/endgame/facilities';
import { CROWN_CIRCUIT } from '../../content/endgame/tournaments';
import { TRIALS } from '../../content/endgame/trials';
import type { BattleAgent, BattleSetup, SideId } from '../../src/contracts/battle';
import type { FacilityDef } from '../../src/contracts/endgame';
import type { FormDef } from '../../src/contracts/form';
import { createAiAgent } from '../../src/engine/ai';
import { simulateBattle } from '../../src/engine/battle/core';
import { cooperativeAgent } from '../../src/engine/battle/doubles';
import { judgeTrial } from '../../src/engine/endgame';
import { createKindrel } from '../../src/engine/progression/kindrel';
import { createRng } from '../../src/engine/rng';
import {
  createLateSave,
  ENDGAME_SLICE,
  enterSpire,
  enterTournament,
  facilityEntryIssues,
  prepareSpireBattle,
  prepareTournamentBattle,
  prepareTrialBattle,
  reportTournamentBattle,
  tournamentMatch,
} from '../../src/game/endgame';
import { createSliceSaveSystem, type PreparedBattle, type SliceGame } from '../../src/game/slice/game';
import { createMemoryStorage } from '../../src/platform/storage';
import {
  type Arm,
  addStats,
  commandStats,
  comparingAgent,
  type DecisionStats,
  emptyStats,
  eventMeasures,
  isMasher,
  masherAgent,
  SMART_TIER,
} from './core';

export interface EndgameCell {
  cat: 'facility' | 'trial' | 'crown';
  id: string;
  label: string;
  arm: Arm;
  games: number;
  wins: number;
  turns: number;
  kos: number;
  oneHitKos: number;
  decidedBy2: number;
  decidedGames: number;
  stats: DecisionStats;
  levels: [number, number];
  errors: number;
}

const total = (f: FormDef) => Object.values(f.base).reduce((a, b) => a + b, 0);

/** A late save whose party is the strongest final forms (one per family; one type for a type-restricted venue). */
export function strongSave(seed: number, sameType = false): SliceGame {
  const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);
  const finals = [...g.db.forms.values()]
    .filter((f) => f.final && !f.legendary && f.learnset.length > 0)
    .sort((a, b) => total(b) - total(a) || (a.id < b.id ? -1 : 1));
  const type = finals[0]?.types[0];
  const pool = sameType ? finals.filter((f) => f.types.includes(type as never)) : finals;
  const seen = new Set<string>();
  const picked = pool.filter((f) => !seen.has(f.familyId) && seen.add(f.familyId));
  g.setParty(
    g.party().map((k, i) => {
      const f = picked[i];
      return f
        ? createKindrel(
            { uid: k.uid, formId: f.id, level: k.level, capture: { ...k.capture, formId: f.id } },
            g.db,
          )
        : k;
    }),
  );
  return g;
}

function entryFor(g: SliceGame, def: FacilityDef): string[] | null {
  const uids = g.party().map((k) => k.uid as string);
  const pick = (from: number, need: number, acc: string[]): string[] | null => {
    if (need === 0) return facilityEntryIssues(g, acc, def).length === 0 ? acc : null;
    for (let i = from; i < uids.length; i++) {
      const r = pick(i + 1, need - 1, [...acc, uids[i] as string]);
      if (r) return r;
    }
    return null;
  };
  return pick(0, def.entrySize, []);
}

/** The arm's side-0 agent for a prepared battle (with the partner in co-op). */
function playerAgent(arm: Arm, g: SliceGame, b: PreparedBattle, stats: DecisionStats): BattleAgent {
  const me = isMasher(arm)
    ? masherAgent('player', arm === 'masher' ? 'strongest' : 'first')
    : comparingAgent(
        createAiAgent('player', { tier: SMART_TIER[arm], data: b.data, forms: g.db.forms }),
        stats,
      );
  return b.ally ? cooperativeAgent('player', b.setup.sides[0].controllers, [me, b.ally()]) : me;
}

/** Plays one arm on a prepared battle (a copy of its setup; the masher drops Calls and items). */
function playArm(arm: Arm, g: SliceGame, b: PreparedBattle, seed?: number) {
  const stats = emptyStats();
  const setup = structuredClone(b.setup) as BattleSetup;
  if (seed !== undefined) setup.seed = seed;
  if (isMasher(arm)) setup.sides[0] = { ...setup.sides[0], callIds: [], items: {} };
  const agent = playerAgent(arm, g, b, stats);
  const sim = simulateBattle(setup, [agent, b.foe()], b.data, { createRng, features: b.features });
  commandStats(sim.result, 0 as SideId, stats);
  return { result: sim.result, stats, measures: eventMeasures(sim.events, setup, sim.result.winner), setup };
}

function emptyEnd(cat: EndgameCell['cat'], id: string, label: string, arm: Arm): EndgameCell {
  return {
    cat,
    id,
    label,
    arm,
    games: 0,
    wins: 0,
    turns: 0,
    kos: 0,
    oneHitKos: 0,
    decidedBy2: 0,
    decidedGames: 0,
    stats: emptyStats(),
    levels: [0, 0],
    errors: 0,
  };
}

function record(cell: EndgameCell, won: boolean, r: ReturnType<typeof playArm>): void {
  cell.games++;
  cell.wins += won ? 1 : 0;
  cell.turns += r.result.turns;
  cell.kos += r.measures.kos;
  cell.oneHitKos += r.measures.oneHitKos;
  if (r.measures.decidedAt !== null) {
    cell.decidedGames++;
    if (r.measures.decidedAt <= 2) cell.decidedBy2++;
  }
  cell.stats = addStats(cell.stats, r.stats);
  cell.levels = [
    Math.max(...r.setup.sides[0].roster.map((k) => k.level)),
    Math.max(...r.setup.sides[1].roster.map((k) => k.level)),
  ];
}

/** The first battle of every facility, on `saves` late saves. */
export function facilityCells(arms: readonly Arm[], saves: number): EndgameCell[] {
  const out: EndgameCell[] = [];
  for (const def of FACILITIES) {
    const cells = arms.map((a) =>
      emptyEnd('facility', def.id, `${def.name} (${def.style?.kind ?? 'standard'})`, a),
    );
    for (let s = 0; s < saves; s++) {
      try {
        const g = strongSave(21 + s, def.entryRule !== undefined);
        const entry = entryFor(g, def);
        if (!entry) throw new Error(`no entry for ${def.id}`);
        enterSpire(g, entry, def);
        const b = prepareSpireBattle(g, def);
        for (const [i, a] of arms.entries()) {
          const r = playArm(a, g, b);
          record(cells[i] as EndgameCell, r.result.winner === 0, r);
        }
      } catch (e) {
        for (const c of cells) c.errors++;
        console.error(`[endgame] ${def.id} save ${s}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    out.push(...cells);
  }
  return out;
}

/** Every trial: its fixed seed, then `extra` more battle seeds (the same lent teams). */
export function trialCells(arms: readonly Arm[], extra: number): EndgameCell[] {
  const out: EndgameCell[] = [];
  const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), 5);
  const h = g.system.handle(g.save, ENDGAME_SLICE);
  h.set({ ...h.get(), trials: { cleared: TRIALS.map((t) => t.id), attempts: {} } });
  for (const def of TRIALS) {
    const cells = arms.map((a) => emptyEnd('trial', def.id, def.name, a));
    const b = prepareTrialBattle(g, def.id);
    for (let s = 0; s <= extra; s++)
      for (const [i, a] of arms.entries()) {
        try {
          const r = playArm(a, g, b, s === 0 ? undefined : def.seed + 7919 * s);
          record(cells[i] as EndgameCell, judgeTrial(def, r.result).cleared, r);
        } catch (e) {
          (cells[i] as EndgameCell).errors++;
          console.error(`[endgame] ${def.id}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    out.push(...cells);
  }
  return out;
}

/**
 * The Crown Circuit's four rounds on `saves` late saves. Each round is played by every arm; the
 * cup then advances as if the round were won, so every round is measured.
 */
export function crownCells(arms: readonly Arm[], saves: number): EndgameCell[] {
  const rounds = ['r16', 'qf', 'sf', 'final'];
  const cells = rounds.flatMap((r) =>
    arms.map((a) => emptyEnd('crown', `crown:${r}`, `Crown Circuit ${r}`, a)),
  );
  for (let s = 0; s < saves; s++) {
    try {
      const g = strongSave(9 + s);
      enterTournament(
        g,
        g
          .party()
          .slice(0, CROWN_CIRCUIT.entrySize)
          .map((k) => k.uid as string),
      );
      for (const [ri, round] of rounds.entries()) {
        const m = tournamentMatch(g);
        if (!m || m.label !== round) break;
        const b = prepareTournamentBattle(g);
        let last: ReturnType<typeof playArm> | null = null;
        for (const [i, a] of arms.entries()) {
          const r = playArm(a, g, b);
          record(cells[ri * arms.length + i] as EndgameCell, r.result.winner === 0, r);
          last = r;
        }
        if (!last) break;
        reportTournamentBattle(g, b, { ...last.result, winner: 0 });
      }
    } catch (e) {
      console.error(`[endgame] crown save ${s}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return cells;
}
