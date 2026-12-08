/**
 * The practice catch (track STORY1: the intro's guided first step). Theo, on the campus green,
 * runs `slice.practiceCatch` (content/hub/world/scripts.ts): one easy wild battle against a
 * level-2 Kindrel from the campus garden, with an on-screen tip that teaches weaken-then-catch.
 * If it faints or flees, the player may try again or stop; nothing forces a retry.
 *
 * The campus is not a region, so the world's scripted `wildBattle` (which takes its habitat from
 * the area's region) cannot run here; this builds the encounter itself and hands it to the
 * world systems. The catch is recorded in the first region the player books, like the starter
 * (`SliceGame.settleFirstRegion`).
 */
import { HUB_PRACTICE_COMMAND } from '../../../content/hub/world/scripts';
import type { AreaId, FormId, HabitatId, RegionId } from '../../contracts/ids';
import type { WildEncounter } from '../../contracts/world';
import type { WorldUi } from '../world/systems/ui';
import type { WorldSystems } from '../world/systems/WorldSystems';
import type { SliceGame } from './game';

export { HUB_PRACTICE_COMMAND as PRACTICE_COMMAND };

/** The wild Kindrels the garden may hold, first one the catalog has. */
export const PRACTICE_FORMS: readonly FormId[] = ['nutgrub', 'gourdsprout', 'kizzgrub'] as FormId[];
export const PRACTICE_LEVEL = 2;
const THEO = 'Theo';

/** The tip shown over the practice battle (UI text, so it may name controls). */
export const PRACTICE_TIP =
  'Practice: choose Fight and a move to weaken it. When its HP bar is low, choose Capture, then an orb.';

/** The practice encounter, or null when the catalog has none of the forms. */
export function practiceEncounter(g: Pick<SliceGame, 'db'>): WildEncounter | null {
  const formId = PRACTICE_FORMS.find((f) => g.db.forms.has(f));
  if (!formId) return null;
  return {
    formId,
    level: PRACTICE_LEVEL,
    // A placeholder until the first booking settles it (`settleFirstRegion`).
    regionId: 'tidewater' as RegionId,
    areaId: 'campus' as AreaId,
    habitatId: 'campus-garden' as HabitatId,
    climate: 'plains',
    weather: 'clear',
    period: 'day',
  };
}

/** Registers the practice command; `tip` shows or hides the battle tip. */
export function registerPractice(
  s: WorldSystems,
  g: SliceGame,
  ui: Pick<WorldUi, 'say' | 'choose'>,
  tip: (text: string | null) => void,
): void {
  s.scripts.registerCommand(HUB_PRACTICE_COMMAND, async () => {
    const enc = practiceEncounter(g);
    if (!enc) {
      await ui.say(THEO, ['Huh. It wandered off. You’ll find plenty in tall grass out there.']);
      return;
    }
    await ui.say(THEO, ['Weaken it with a move first. Then throw an orb while it’s tired.']);
    for (;;) {
      tip(PRACTICE_TIP);
      let out: Awaited<ReturnType<WorldSystems['wildBattle']>>;
      try {
        out = await s.wildBattle(enc);
      } finally {
        tip(null);
      }
      if (out === 'caught') {
        await ui.say(THEO, ['You caught it! It’s on your team now.']);
        await ui.say(THEO, ['That’s all there is to it: weaken, then catch.']);
        return;
      }
      if (out === 'lost') {
        await ui.say(THEO, ['Your partner needs a rest. The healer is right next to us.']);
        return;
      }
      const again = await ui.choose(
        THEO,
        [
          out === 'won'
            ? 'It fainted before you caught it. Want to try again?'
            : 'It ran off! Want to try again?',
        ],
        ['Try again', 'That’s enough for now'],
      );
      if (again !== 0) {
        await ui.say(THEO, ['Fair enough. Wild ones hide in tall grass everywhere.']);
        return;
      }
    }
  });
}
