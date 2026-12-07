/** Speakers' display names: the cast's, Terrace's minor speakers', or the id itself. */
import { CAST } from '../../../story/cast';
import { TERRACE_SPEAKERS } from './speakers';

export function speakerName(id: string): string {
  return CAST.find((c) => c.id === id)?.name ?? TERRACE_SPEAKERS.find((s) => s.id === id)?.name ?? id;
}
