/**
 * The cast: one file per major character, each exporting `CAST_MEMBER`. A new file needs no
 * edit here. Sorted by speaker id.
 */
import type { CastMember } from '../types';

const modules = import.meta.glob<{ CAST_MEMBER?: CastMember }>(['./*.ts', '!./index.ts'], { eager: true });

export const CAST: readonly CastMember[] = Object.values(modules)
  .map((m) => m.CAST_MEMBER)
  .filter((c): c is CastMember => c !== undefined)
  .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
