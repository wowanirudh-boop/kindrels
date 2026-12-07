/** Speakers' display names: the cast's, Tidewater's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { TIDEWATER_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? TIDEWATER_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
