/** Speakers' display names: the cast's, Starwell's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { STARWELL_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? STARWELL_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
