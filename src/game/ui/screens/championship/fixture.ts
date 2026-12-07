/**
 * A deterministic championship for the screen fixture (`?scene=shell&screen=championship`):
 * built with the real engine (createChampionship, register, beginBattle, reportBattle) from a
 * fixed seed, so the bracket, the draws and the final order are what the game would produce.
 *
 * Query: `size=64|32` (default 64); `stage=bracket|council|final|complete` (default bracket,
 * two rounds played so results exist); `attempt=N` (bracket only: loses N − 1 opening matches
 * first, so the draw is attempt N).
 */
import { bandFor } from '../../../../contracts/bands';
import type { RivalId, TrainerId } from '../../../../contracts/ids';
import type { AiTier } from '../../../../contracts/trainer';
import {
  beginBattle,
  type ChampionshipState,
  createChampionship,
  ENTRANT_BAND_POS,
  ENTRANT_TIERS,
  type EntrantSpec,
  type EntrantTier,
  entrantRating,
  register,
  reportBattle,
} from '../../../../engine/competition';

export const FIXTURE_SEED = 20261207;
const ROSTER = ['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f'];

const FIRST = [
  'Ada',
  'Bram',
  'Cleo',
  'Dov',
  'Esme',
  'Finn',
  'Greta',
  'Hugo',
  'Ines',
  'Jory',
  'Kit',
  'Lena',
  'Milo',
  'Nell',
  'Otto',
  'Pia',
];
const LAST = ['Ashby', 'Brook', 'Carrow', 'Dale', 'Ellery', 'Fenwick', 'Garth', 'Holloway'];

const COUNCIL_NAMES = ['Maren Vale', 'Osric Thorne', 'Talia Reed', 'Corin Ash'];
const CHAMPION_NAME = 'Severin Hale';

export const FIXTURE_COUNCIL = [
  'fx-council-1',
  'fx-council-2',
  'fx-council-3',
  'fx-council-4',
] as TrainerId[];
export const FIXTURE_CHAMPION = 'fx-champion' as TrainerId;

function entrant(i: number, size: number): EntrantSpec {
  const band = bandFor(0);
  const rival = i < 2;
  // Tiers spread from D to S, with the two rivals at the top.
  const tier: EntrantTier = rival
    ? 'S'
    : (ENTRANT_TIERS[Math.min(4, Math.floor((i * 5) / (size - 1)))] as EntrantTier);
  const aiTier = Math.min(4, Math.floor(i / 16) + 1) as AiTier;
  const relPos = ENTRANT_BAND_POS[tier];
  const aceLevel = band.lo + Math.floor((relPos * (band.hi - band.lo)) / 1000);
  const name = rival
    ? (['Wren Calder', 'Ansel Moor'][i] as string)
    : `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]}`;
  return {
    id: `fx-entrant-${i + 1}` as TrainerId,
    name,
    title: rival
      ? 'Rival'
      : (['Trainer', 'Ace trainer', 'Veteran', 'Hall graduate', 'Prodigy'][Math.floor(i / 13) % 5] as string),
    tier,
    source: rival ? 'rival' : 'generated',
    ...(rival ? { rivalId: `fx-rival-${i + 1}` as RivalId } : {}),
    archetype: 'balanced',
    aiProfile: 'balanced',
    team: { members: [] },
    relPos,
    aceLevel,
    aiTier,
    rating: entrantRating(tier, aiTier, aceLevel, band, rival ? 120 : 0),
  };
}

export type FixtureStage = 'bracket' | 'council' | 'final' | 'complete';

export interface FixtureOptions {
  size?: 32 | 64;
  stage?: FixtureStage;
  attempt?: number;
}

function play(s: ChampionshipState, won: boolean): ChampionshipState {
  return reportBattle(beginBattle(s, ROSTER), won).state;
}

/** The fixture championship at the given stage. */
export function fixtureChampionship(o: FixtureOptions = {}): ChampionshipState {
  const size = o.size ?? 64;
  const stage = o.stage ?? 'bracket';
  let s = createChampionship({
    regionId: 'world',
    k: 0,
    band: bandFor(0),
    saveSeed: FIXTURE_SEED + size,
    entrants: Array.from({ length: size - 1 }, (_, i) => entrant(i, size)),
    councilIds: FIXTURE_COUNCIL,
    championId: FIXTURE_CHAMPION,
  });
  s = register(s);
  if (stage === 'bracket') {
    for (let a = 1; a < Math.max(1, Math.min(9, o.attempt ?? 1)); a++) s = play(s, false);
    // Two rounds won: results exist and the player is in the third round.
    for (let i = 0; i < 2; i++) s = play(s, true);
    return s;
  }
  while (s.stage === 'bracket') s = play(s, true);
  if (stage === 'council') {
    // One win, a loss (a restart), then two wins: High Council 2/4, one restart.
    s = play(s, true);
    s = play(s, false);
    s = play(play(s, true), true);
    return s;
  }
  while (s.stage === 'council') s = play(s, true);
  if (stage === 'final') return play(s, true);
  while (s.stage === 'finalStage') s = play(s, true);
  return s;
}

/** Display names for the trainers the entrant list does not hold. */
export function fixtureName(id: string): string | undefined {
  if (id === FIXTURE_CHAMPION) return CHAMPION_NAME;
  const i = FIXTURE_COUNCIL.indexOf(id as TrainerId);
  return i >= 0 ? COUNCIL_NAMES[i] : undefined;
}

/** Reads the fixture options from the URL query. */
export function fixtureOptions(query: Readonly<Record<string, string>> | undefined): FixtureOptions {
  const q = query ?? {};
  const size = q.size === '32' ? 32 : 64;
  const stage =
    (['bracket', 'council', 'final', 'complete'] as const).find((x) => x === q.stage) ?? 'bracket';
  const attempt = Number.parseInt(q.attempt ?? '1', 10);
  return { size, stage, attempt: Number.isFinite(attempt) && attempt > 0 ? attempt : 1 };
}
