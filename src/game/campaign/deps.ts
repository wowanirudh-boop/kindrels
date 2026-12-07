/** The play loop's parts the campaign's script commands use (track I6). */
import type { SliceGame } from '../slice/game';
import type { WorldUi } from '../world/systems/ui';
import type { WorldHost, WorldSystems } from '../world/systems/WorldSystems';

/** What the campaign's command registrations need from the play loop. */
export interface CampaignDeps {
  game: SliceGame;
  systems: WorldSystems;
  host: WorldHost;
  ui: WorldUi;
}
