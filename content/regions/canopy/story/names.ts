/** Speakers' display names: the cast's, Canopy's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { CANOPY_SPEAKERS } from './speakers';

export function canopySpeakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? CANOPY_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
