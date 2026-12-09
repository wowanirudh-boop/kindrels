/**
 * Town-life script commands (track TOWNLIFE-CORE, owner direction v0.69): what a town quest's
 * steps need from the game beyond the script engine's own commands.
 *
 * - `townlife.showKindrel { match: { form?, family?, type? }, flag }`: a quest's "show me a
 *   Kindrel" step (`content/_lib/quests.ts`). Sets `flag` to true when a party Kindrel matches
 *   every given field, else to false; the step's script reads it straight after.
 */
import { type KindrelMatch, SHOW_KINDREL_COMMAND } from '../../../content/_lib/quests';
import type { ContentDb } from '../../contracts/content';
import type { FlagId } from '../../contracts/ids';
import type { CampaignDeps } from './deps';

/** Whether a Kindrel of the party matches every field given in `m` (an empty match never does). */
export function partyShows(
  party: readonly { formId: string; capture?: { regionId?: string } }[],
  forms: Pick<ContentDb['forms'], 'get'>,
  m: KindrelMatch,
): boolean {
  if (m.form === undefined && m.family === undefined && m.type === undefined && m.caughtIn === undefined)
    return false;
  return party.some((k) => {
    const f = forms.get(k.formId as never);
    if (m.form !== undefined && k.formId !== m.form) return false;
    if (m.family !== undefined && f?.familyId !== m.family) return false;
    if (m.type !== undefined && !(f?.types as readonly string[] | undefined)?.includes(m.type)) return false;
    if (m.caughtIn !== undefined && k.capture?.regionId !== m.caughtIn) return false;
    return true;
  });
}

const matchOf = (v: unknown): KindrelMatch => {
  const o = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
  const pick = (k: string) => (typeof o[k] === 'string' ? { [k]: o[k] as string } : {});
  return { ...pick('form'), ...pick('family'), ...pick('type'), ...pick('caughtIn') };
};

/** Registers the town-life commands on the play loop's script engine. */
export function registerTownLife(d: Pick<CampaignDeps, 'game' | 'systems'>): void {
  const { game: g, systems: s } = d;
  s.scripts.registerCommand(SHOW_KINDREL_COMMAND, (c) => {
    const flag = String(c.flag ?? '');
    if (!flag) throw new Error(`${SHOW_KINDREL_COMMAND}: needs a flag`);
    s.scripts.setFlag(flag as FlagId, partyShows(g.party(), g.db.forms, matchOf(c.match)));
  });
}
