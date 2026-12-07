/**
 * The provenance register (planning/audio/register.md) lists every piece with its tempo, key,
 * motif and originality note, as the song data records them. `UPDATE_REGISTER=1` rewrites it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MUSIC } from '../../../content/audio/music';
import { SFX_IDS } from '../../../content/audio/sfx';
import { compileSong, songSeconds } from '../../../src/platform/audio/score';

const PATH = 'planning/audio/register.md';

function render(): string {
  const rows = Object.values(MUSIC)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((s) => {
      const { total, loop } = songSeconds(compileSong(s));
      const meter = `${s.beatsPerBar}×${s.stepsPerBeat}`;
      const len = loop === null ? `one-shot ${total.toFixed(1)} s` : `loop ${loop.toFixed(1)} s`;
      return [
        `### ${s.id}: "${s.title}"`,
        '',
        `- File: \`content/audio/music/${s.id}.ts\``,
        '- Written by: track A1 (code-synthesised; composed in this repository, December 2026)',
        `- Tempo and meter: ${s.bpm} bpm, ${meter} steps per bar; ${len}`,
        `- Key: ${s.meta.key}`,
        `- Motif: ${s.meta.motif}`,
        `- Originality: ${s.meta.originality}`,
        '',
      ].join('\n');
    });
  return [
    '# Audio provenance register',
    '',
    'Every piece of music and every sound effect in the game is synthesised in code (Web Audio) from the',
    'data in `content/audio/`. There are no sample files, no licensed assets and no third-party music.',
    'All melodies were written from scratch by track A1 (lead session and its composing sub-sessions),',
    'inspired by the general feel of classic handheld creature RPGs (chip timbres, short loops) but not',
    'quoting, transcribing or paraphrasing any existing piece (GDD section 26, binding legal line).',
    '',
    'This file is generated from the song data by `tests/sim/audio/register.test.ts`',
    '(`UPDATE_REGISTER=1 npx vitest run tests/sim/audio/register.test.ts`); the test fails when it is stale.',
    '',
    '## Music',
    '',
    ...rows,
    '## Sound effects',
    '',
    `Ids: ${SFX_IDS.join(', ')}. File: \`content/audio/sfx/index.ts\`. Written by track A1 as layered`,
    'tones and noise bursts with pitch slides. Originality: each is a short functional sound designed for',
    'its purpose; the level-up and evolution effects are deliberately slides and chimes rather than the',
    "genre's familiar arpeggio, and the capture sounds are a rising charge, a two-chime lock and a pop.",
    '',
  ].join('\n');
}

describe('provenance register', () => {
  it('matches the song data', () => {
    const text = render();
    if (process.env.UPDATE_REGISTER) writeFileSync(PATH, text);
    expect(readFileSync(PATH, 'utf8')).toBe(text);
  });
});
