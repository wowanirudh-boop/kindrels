/**
 * The combo workshop (track gap-combos; GDD §15 v0.33: "Player creates/names combo at
 * facility"): the coach in every mending house (shared with track ECON's move training) asks which Kindrel to work with, then opens
 * its Combos tab in workshop mode, where custom, reactive and signature combos can be created and
 * named (`ui/screens/kindrel/comboWorkshop.ts`). Closing the screen returns to the world.
 */
import { COACH_SPEAKER } from '../../../content/_lib/townsfolk';
import type { KindrelUid } from '../../contracts/ids';
import type { EventRuntime } from '../../engine/script/runtime';
import type { Kit } from '../ui/kit';
import type { KindrelParams } from '../ui/screens/kindrel/kindrel';
import { kindrelName } from '../ui/screens/model';
import type { SliceGame } from './game';
import { openSliceScreen } from './shellScreens';

export const COACH_NO_PARTY = 'Come back once a Kindrel travels with you.';
export const COACH_ASK = 'Which Kindrel shall we work with?';
export const COACH_LEAVE = 'Not now';

export async function runComboWorkshop(
  g: SliceGame,
  rt: Pick<EventRuntime, 'say' | 'choose'>,
  kit: Kit,
): Promise<void> {
  const party = g.party();
  if (party.length === 0) {
    await rt.say(COACH_SPEAKER, [COACH_NO_PARTY]);
    return;
  }
  const names = party.map((k) => kindrelName(k, g.db));
  const i = await rt.choose(COACH_SPEAKER, [COACH_ASK], [...names, COACH_LEAVE]);
  const k = party[i];
  if (!k) return;
  const params: KindrelParams = { uid: k.uid as KindrelUid, tab: 'combos', workshop: true };
  await openSliceScreen(kit, g, 'kindrel', params);
}
