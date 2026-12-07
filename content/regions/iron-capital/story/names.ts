/** Speakers' display names: the cast's, Iron Capital's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { IRON_CAPITAL_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? IRON_CAPITAL_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
