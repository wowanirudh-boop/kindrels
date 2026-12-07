/** Speakers' display names: the cast's, Sky Shelf's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { SKY_SHELF_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? SKY_SHELF_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
