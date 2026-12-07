/**
 * Every song file under content/audio/music is checked on its own (even before it is in the
 * registry), and the registry holds every one of them.
 */
import { describe, expect, it } from 'vitest';
import { MUSIC } from '../../../content/audio/music';
import type { SongDef } from '../../../src/contracts/audio';
import { checkSong } from '../../../src/platform/audio/score';

const modules = import.meta.glob('../../../content/audio/music/*.ts', { eager: true }) as Record<
  string,
  Record<string, unknown>
>;
const songs: [string, SongDef][] = [];
for (const [path, mod] of Object.entries(modules)) {
  if (path.endsWith('/index.ts')) continue;
  for (const v of Object.values(mod))
    if (v && typeof v === 'object' && 'sections' in v && 'voices' in v) songs.push([path, v as SongDef]);
}

describe('song files', () => {
  it('finds the song files', () => {
    expect(songs.length).toBeGreaterThan(0);
  });

  it.each(songs.map(([p, s]) => [p.split('/').pop() as string, s] as const))(
    '%s is well formed',
    (file, s) => {
      expect(file).toBe(`${s.id}.ts`);
      expect(checkSong(s)).toEqual([]);
    },
  );

  it('every song file is in the registry', () => {
    for (const [, s] of songs) expect(MUSIC[s.id]).toBe(s);
  });
});
