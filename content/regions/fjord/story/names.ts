/** Speakers' display names: the cast's, Fjord's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { FJORD_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? FJORD_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
