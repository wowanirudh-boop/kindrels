/**
 * What a hall tells the player before its master's battle (track FIX-GUIDANCE; speedrun
 * playtests: a veteran walked into a hall with one eligible Kindrel of eight, got no warning and
 * hit a wall; "Next:" always said "win the crest" with no readiness hint).
 *
 * - **The local-capture rule** (approved, design document §3, R02): only Kindrels caught in the
 *   hall's region may battle its master. The lobby and the master's challenge say so with the
 *   count the player has; when that count is under the master's team size, they say it more
 *   strongly and name where to catch.
 * - **Hall juniors** keep today's rule: they battle the whole party (their battles are ordinary
 *   trainer battles), and the lobby says so in the same words every time.
 * - **Readiness**: the master's main type (the hall's elemental identity, else its team's most
 *   common type) and the recommended level, the master's ace (track NO-GRIND's hall grade).
 *
 * Pure: the game passes the hall, the party, storage and the master's team in.
 */
import type { TypeId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { HallDef } from '../../contracts/trainer';
import { isHallEligible } from '../../engine/halls';
import { masterfulUpTo } from './hallGrade';

/** The master's team as this save fields it: its size, each member's types and its ace's level. */
export interface MasterTeam {
  size: number;
  types: readonly (readonly TypeId[])[];
  ace: number;
}

/** What the lobby and the readiness line read. */
export interface HallReadiness {
  /** The hall's display name, e.g. "Foundry Hall". */
  hall: string;
  /** The region's display name, e.g. "Iron Capital". */
  region: string;
  /** The master's main type, or undefined when the team has none to name. */
  mainType?: TypeId;
  /** The recommended level: the master's ace. */
  recommended: number;
  /** The top level that still earns a Masterful crest (track NO-GRIND). */
  masterfulUpTo: number;
  /** The master's team size. */
  teamSize: number;
  /** Party members caught in this region. */
  eligible: number;
  /** Stored Kindrels caught in this region (they could join the party). */
  storedEligible: number;
  /** Eligible party members still able to battle. */
  eligibleAble: number;
  /** Attack types that do 2× or more to the main type (filled by the game from the type chart). */
  strongVs?: readonly TypeId[];
  /** Attack types that have no effect on the main type. */
  noEffect?: readonly TypeId[];
  /** Items the master's battle allows (the hall preset's cap), when capped. */
  itemCap?: number;
  /**
   * The hall town's name when a loss would not wake the player there (its mending house not yet
   * the respawn point; speedrun-terrace: a whiteout sent the player back a town).
   */
  wakeElsewhere?: string;
}

/** A type id as a word: `metal` → `Metal`. */
export function typeWord(t: TypeId): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** The master's main type: the hall's identity, else the most common type in its team (first wins ties). */
export function mainTypeOf(
  hall: Pick<HallDef, 'identity'>,
  team: Pick<MasterTeam, 'types'>,
): TypeId | undefined {
  if (hall.identity) return hall.identity;
  const count = new Map<TypeId, number>();
  for (const ts of team.types) for (const t of ts) count.set(t, (count.get(t) ?? 0) + 1);
  let best: TypeId | undefined;
  for (const [t, n] of count) if (best === undefined || n > (count.get(best) ?? 0)) best = t;
  return best;
}

/** The readiness facts for a hall, its master's team, the party and storage. */
export function hallReadiness(
  hall: Pick<HallDef, 'id' | 'regionId' | 'identity'>,
  names: { hall: string; region: string },
  team: MasterTeam,
  party: readonly Kindrel[],
  stored: readonly Kindrel[],
): HallReadiness {
  const local = party.filter((k) => isHallEligible(k, hall.regionId));
  const mainType = mainTypeOf(hall, team);
  return {
    hall: names.hall,
    region: names.region,
    ...(mainType ? { mainType } : {}),
    recommended: team.ace,
    masterfulUpTo: masterfulUpTo(team.ace),
    teamSize: team.size,
    eligible: local.length,
    storedEligible: stored.filter((k) => isHallEligible(k, hall.regionId)).length,
    eligibleAble: local.filter((k) => k.hp > 0).length,
  };
}

/** True when the player has fewer eligible Kindrels in the party than the master fields. */
export function shortHanded(r: Pick<HallReadiness, 'eligible' | 'teamSize'>): boolean {
  return r.eligible < r.teamSize;
}

/** The local-capture rule with the player's count (one line). */
export function eligibilityLine(r: Pick<HallReadiness, 'region' | 'eligible'>): string {
  return `Only Kindrels caught in the ${r.region} may battle the master: you have ${r.eligible}.`;
}

/**
 * The stronger warning when the eligible count is under the master's team size, with where to
 * catch (`places`: area names with a wild Kindrel strong against the master's type, else any).
 */
export function shortHandedLines(r: HallReadiness, places: readonly string[]): string[] {
  if (!shortHanded(r)) return [];
  const lines = [
    `Warning: the master fields ${r.teamSize} and you can bring only ${r.eligible}. Kindrels caught in other regions must sit this one out.`,
  ];
  if (r.storedEligible > 0)
    lines.push(
      `${r.storedEligible} caught here ${r.storedEligible === 1 ? 'waits' : 'wait'} in storage: add ${r.storedEligible === 1 ? 'it' : 'them'} to your party from Menu, Storage.`,
    );
  const where = places.length ? ` Try ${listOf(places.slice(0, 3))}.` : '';
  const strong = r.mainType ? `, ideally ones strong against ${typeWord(r.mainType)},` : '';
  lines.push(`Catch more in the ${r.region}${strong} before you challenge the master.${where}`);
  return lines;
}

/** The hall juniors' rule, said the same way everywhere: they battle the whole party. */
export const JUNIOR_RULE = 'The hall’s other trainers will battle any of your Kindrels.';

/** The readiness line: the master's main type and the recommended level. */
export function readinessLine(r: Pick<HallReadiness, 'mainType' | 'recommended'>): string {
  const type = r.mainType ? `${typeWord(r.mainType)} master` : 'The master';
  return `${type}; recommended level ${r.recommended}.`;
}

/**
 * What beats the master's type and what it shrugs off (speedrun-fjord: no warning that Normal
 * moves do nothing in the Ghost hall), or null with no main type.
 */
export function matchupLine(r: Pick<HallReadiness, 'mainType' | 'strongVs' | 'noEffect'>): string | null {
  if (!r.mainType) return null;
  const parts: string[] = [];
  if (r.strongVs?.length)
    parts.push(`Strong against ${typeWord(r.mainType)}: ${listOf(r.strongVs.map(typeWord))}.`);
  if (r.noEffect?.length)
    parts.push(
      `${listOf(r.noEffect.map(typeWord))} moves have no effect on ${typeWord(r.mainType)} Kindrels.`,
    );
  return parts.length ? parts.join(' ') : null;
}

/** How the hall treats the team: the steward heals after each junior; items are capped for the master. */
export function hallCareLine(r: Pick<HallReadiness, 'itemCap'>): string {
  const items =
    r.itemCap !== undefined ? ` In the master’s battle you may use at most ${r.itemCap} items.` : '';
  return `The hall steward heals your team after each win against the hall’s other trainers.${items}`;
}

/** The reminder to visit the town's mending house, when a loss would wake the player elsewhere. */
export function wakeLine(r: Pick<HallReadiness, 'wakeElsewhere'>): string | null {
  return r.wakeElsewhere
    ? `If you lose, you wake at the last mending house you visited. Visit the one in ${r.wakeElsewhere} first to wake up here.`
    : null;
}

/** The lobby's lines on entering a hall whose crest is not yet won. */
export function lobbyLines(r: HallReadiness, places: readonly string[]): string[] {
  const m = matchupLine(r);
  const wake = wakeLine(r);
  return [
    `${r.hall}. ${readinessLine(r)}${m ? ` ${m}` : ''}`,
    eligibilityLine(r),
    ...shortHandedLines(r, places),
    `${JUNIOR_RULE} ${hallCareLine(r)}`,
    ...(wake ? [wake] : []),
  ];
}

/** The question asked when short-handed: challenge now, or leave and catch more. */
export const SHORT_HANDED_ASK = 'Challenge the master anyway?';
export const SHORT_HANDED_OPTIONS = ['Challenge now', 'Not yet'] as const;
export const SHORT_HANDED_LEAVE = 'Come back with more Kindrels caught here. The hall will wait.';

/**
 * What the master says after a loss (speedrun-fjord, -tidewater: "Train and come back" said not
 * what or where): trainers give far more XP than wild Kindrels, what beats the type, and the
 * local-capture count when short-handed.
 */
export function lossLines(r: HallReadiness): string[] {
  const lines = [
    'Train and come back. Trainers on the roads, and the other trainers in this hall, give far more XP than wild Kindrels.',
  ];
  const m = matchupLine(r);
  if (m) lines.push(m);
  if (shortHanded(r))
    lines.push(
      `And catch more in the ${r.region}: only ${r.eligible} of yours may battle me, and I field ${r.teamSize}.`,
    );
  return lines;
}

/** The lines said just before the master's challenge (the rule again, and the warning if short). */
export function preBattleLines(r: HallReadiness, places: readonly string[]): string[] {
  return [eligibilityLine(r), ...shortHandedLines(r, places)];
}

/** The "Next:" goal's readiness detail for the hall the player should take next. */
export function goalReadiness(r: HallReadiness): string {
  const count = `Eligible: ${r.eligible} of ${r.teamSize}${shortHanded(r) ? ` (catch more in the ${r.region})` : ''}.`;
  return `Ready? ${readinessLine(r)} ${count}`;
}

/** "a", "a and b", "a, b and c". */
function listOf(xs: readonly string[]): string {
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

/**
 * Said with the first crest ever won (speedrun-terrace: evolution, the biggest power jump, was
 * easy to miss).
 */
export const FIRST_CREST_EVOLVE_TIP =
  'Tip: evolving is the biggest jump in strength. A Kindrel with enough EP shows “Can evolve” in Menu, Party: open it to evolve.';
