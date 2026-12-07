/**
 * Chapter 0, "Enrolment" (track S3 part; bible §3): from a new game it plays on the first hub
 * entry, through Ashdown, the five rivals, the news board and the departure with a field kit
 * and no Kindrel, and sets `hub-chapter-0-done`. No line names a standard region, every line
 * passes the tone lint and the name scan, and no run of dialogue is longer than six boxes
 * before the player acts.
 */
import { describe, expect, it } from 'vitest';
import { TIDEWATER_SCENES } from '../../../content/regions/tidewater/story';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_DONE, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { FlagId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import {
  asStoryCmd,
  lintScriptTone,
  lintStory,
  newStoryState,
  type StoryContext,
  StoryEngine,
  type StoryEvent,
  type StoryHost,
  sayBoxes,
} from '../../../src/engine/story';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';
import { testRng } from '../../fixtures/story/rng';
import { stubStory } from './stubStory';

/** A flag's value by its plain id. */
const flagOf = (ctx: StoryContext, flag: string) => ctx.flags[flag as FlagId];

/** At most this many boxes before the player acts again (bible §7). */
const MAX_BOXES_BETWEEN_ACTIONS = 6;

/**
 * The longest run of `say` boxes with no choice or battle between them, over every path
 * through the script. `carry` is the run already open when the script starts.
 */
function longestRun(script: readonly EventCmd[], carry = 0): { max: number; tail: number } {
  let run = carry;
  let max = carry;
  for (const c of script) {
    const s = asStoryCmd(c);
    if (s?.cmd === 'say') {
      run++;
      max = Math.max(max, run);
    } else if (s?.cmd === 'choose' || s?.cmd === 'battle') {
      const lists = s.cmd === 'choose' ? (s.branches ?? []) : [s.win ?? [], s.lose ?? []];
      let tail = 0;
      for (const l of lists) {
        const r = longestRun(l, 0);
        max = Math.max(max, r.max);
        tail = Math.max(tail, r.tail);
      }
      run = tail;
    } else if (s?.cmd === 'if') {
      const a = longestRun(s.then, run);
      const b = longestRun(s.else ?? [], run);
      max = Math.max(max, a.max, b.max);
      run = Math.max(a.tail, b.tail);
    } else if (c.cmd === 'emit' || s?.cmd === 'story.rivalSlot') run = 0; // the player acts, or a beat starts
  }
  return { max, tail: run };
}

describe('chapter 0', () => {
  it('plays from a new game to the departure on the first hub entry', () => {
    const stub = stubStory();
    const data = {
      ...stub,
      scenes: [...CHAPTER_0_SCENES, ...stub.scenes.filter((s) => s.id !== 'hub-chapter-0')],
      chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    };
    expect(lintStory(data)).toEqual([]);
    const engine = StoryEngine.create(data, testRng(1));
    const events: StoryEvent[] = [];
    const speakers = new Set<string>();
    const host: StoryHost = {
      say: (c) => speakers.add(c.speaker),
      choose: () => 0,
      battle: () => 'won',
      event: (e) => events.push(e),
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    const played = engine.enterHub(ctx, host);
    expect(played.slice(0, CHAPTER_0_SCENES.length)).toEqual(CHAPTER_0_SCENES.map((s) => s.id));
    expect(flagOf(ctx, CHAPTER_0_DONE)).toBe(true);
    expect(ctx.story.chaptersSeen).toEqual([0]);
    expect(events.filter((e) => e.k === 'chapter')).toEqual([{ k: 'chapter', chapter: 0, count: 0 }]);
    // Ashdown and all five rivals speak (bible §3: chapter 0 meets the five).
    for (const id of ['ashdown', ...RIVAL_ROSTER]) expect(speakers.has(id), id).toBe(true);
    // A second entry at count 0 plays nothing more of the chapter.
    expect(engine.enterHub(ctx, host).filter((id) => id.startsWith('hub-chapter-0'))).toEqual([]);
    // Every tone choice works: the last option of each choice also plays through.
    const ctx2: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx2, { ...host, choose: (c) => c.options.length - 1 });
    expect(flagOf(ctx2, CHAPTER_0_DONE)).toBe(true);
  });

  it('names only cast members, and no standard region', () => {
    const cast = new Set<string>(CAST.map((c) => c.id));
    const names = ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'delta', 'stiltmoor'];
    for (const s of CHAPTER_0_SCENES)
      for (const b of sayBoxes(s.script)) {
        expect(cast.has(b.speaker), b.speaker).toBe(true);
        for (const n of names) expect(b.lines.join(' ').toLowerCase(), s.id).not.toContain(n);
      }
  });

  it.each(CHAPTER_0_SCENES.map((s) => [s.id, s] as const))(
    '%s passes the tone lint and the name scan',
    (_id, s) => {
      expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
      expect(scanText(JSON.stringify(s, null, 1), loadDenylist())).toEqual([]);
    },
  );

  it('never runs more than six boxes before the player acts, in chapter 0 or in Tidewater', () => {
    // Chapter 0's scenes play back to back, so the run carries over from one to the next.
    let carry = 0;
    for (const s of CHAPTER_0_SCENES) {
      const r = longestRun(s.script, carry);
      expect(r.max, s.id).toBeLessThanOrEqual(MAX_BOXES_BETWEEN_ACTIONS);
      carry = r.tail;
    }
    for (const s of TIDEWATER_SCENES)
      expect(longestRun(s.script).max, s.id).toBeLessThanOrEqual(MAX_BOXES_BETWEEN_ACTIONS);
  });
});
