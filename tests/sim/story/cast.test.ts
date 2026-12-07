/**
 * The cast (content/story/cast): every file is a valid speaker, the five rivals match the
 * roster and have beats 1–3, every faction has its leader in the cast, and every line the
 * cast carries (sample lines and epilogue lines) passes the tone lint and the name scan.
 */
import { describe, expect, it } from 'vitest';
import { CAST } from '../../../content/story/cast';
import { FACTIONS } from '../../../content/story/factions';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { CastMember, DialogueBox } from '../../../content/story/types';
import { CONTENT_ID_PATTERN, REGION_IDS } from '../../../src/contracts/ids';
import { lintDialogue, MAX_BOX_LINES, MAX_LINE_CHARS } from '../../../src/engine/story';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';

const PLACES: readonly string[] = [...REGION_IDS, 'hub'];

/** Every dialogue box a cast member carries, labelled. */
function boxesOf(c: CastMember): { label: string; box: DialogueBox }[] {
  const out = c.sampleLines.map((box, i) => ({ label: `${c.id} sample ${i + 1}`, box }));
  if (c.role === 'rival')
    out.push(
      { label: `${c.id} epilogue warm`, box: c.epilogue.warm },
      { label: `${c.id} epilogue cool`, box: c.epilogue.cool },
    );
  if (c.role === 'faction-leader')
    out.push(
      { label: `${c.id} epilogue heard`, box: c.epilogue.heard },
      { label: `${c.id} epilogue opposed`, box: c.epilogue.opposed },
    );
  if (c.role === 'regional-lead') out.push({ label: `${c.id} epilogue`, box: c.epilogue });
  return out;
}

describe('the cast', () => {
  it('has unique, well-formed speaker ids and one mentor', () => {
    const ids = CAST.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(CONTENT_ID_PATTERN);
    expect(CAST.filter((c) => c.role === 'mentor').map((c) => c.id)).toEqual(['ashdown']);
  });

  it.each(CAST.map((c) => [c.id, c] as const))('%s is complete', (_id, c) => {
    expect(c.name.length).toBeGreaterThan(0);
    expect(c.portrait).toBe(`portrait/${c.id}`);
    expect(c.voiceNote.length).toBeGreaterThan(40);
    expect(c.summary.length).toBeGreaterThan(20);
    expect(c.sampleLines).toHaveLength(3);
    expect(PLACES).toContain(c.home);
    expect(c.appears.length).toBeGreaterThan(0);
    for (const p of c.appears) expect(PLACES).toContain(p);
    if (c.factionId) expect(FACTIONS.map((x) => x.id)).toContain(c.factionId);
  });

  it('has the five rivals of the roster, each with beats 1–3, a fate and a philosophy', () => {
    const rivals = CAST.filter((c) => c.role === 'rival');
    expect(rivals.map((r) => r.rivalId).sort()).toEqual([...RIVAL_ROSTER].sort());
    expect(new Set(rivals.map((r) => r.personality)).size).toBe(5);
    for (const r of rivals) {
      expect(r.id as string).toBe(r.rivalId as string);
      for (const b of [1, 2, 3] as const) expect(r.beats[b].length, `${r.id} beat ${b}`).toBeGreaterThan(20);
      expect(r.fate.length).toBeGreaterThan(20);
      expect(r.philosophy.length).toBeGreaterThan(5);
      // REVIEW D8: every rival keeps competing for world number one.
      expect(`${r.fate} ${Object.values(r.advanced).join(' ')}`).not.toMatch(
        /\b(quits?|leaves the rivals)\b/i,
      );
    }
  });

  it('has every faction’s leader, and every faction leader leads a faction', () => {
    const ids = new Set(CAST.map((c) => c.id as string));
    for (const fac of FACTIONS) expect(ids.has(fac.leader), `${fac.id} leader ${fac.leader}`).toBe(true);
    for (const l of CAST.filter((c) => c.role === 'faction-leader')) {
      const fac = FACTIONS.find((x) => x.id === l.factionId);
      expect(fac?.leader, l.id).toBe(l.id);
      expect(fac?.scope).not.toBe('local');
    }
  });

  it('passes the tone lint on every line', () => {
    for (const c of CAST)
      for (const { label, box } of boxesOf(c))
        expect(lintDialogue([box], { banned: STORY_BANNED_WORDS }), label).toEqual([]);
    expect(MAX_LINE_CHARS).toBe(90);
    expect(MAX_BOX_LINES).toBe(3);
  });

  it('uses no denylisted name in any text', () => {
    const deny = loadDenylist();
    for (const c of CAST) {
      const text = JSON.stringify(c, null, 1);
      expect(scanText(text, deny), c.id).toEqual([]);
    }
  });
});
