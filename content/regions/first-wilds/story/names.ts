/** Speakers' display names: the cast's, First Wilds' minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { FIRST_WILDS_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? FIRST_WILDS_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
