/**
 * Story scenes the scene tracks have not written yet, built as placeholders from the bible's
 * data (content/story): hub chapters 1–5 (track S3), the rivals' beats (S7), chapter 9's World
 * Arena and the epilogue (bible §6.2). Each keeps the ids, gates and flags the written scenes
 * will use, so the runtime, the save and the tests do not change when the real scenes land:
 *
 * - hub chapter N plays on the first hub entry at count N and sets `hub-chapter-N-done`
 *   (region scenes read 4 and 5: `SKY_SHELF_OPEN` is `hub-chapter-5-done`);
 * - rival beat b of rival R is scene `rival-R-beat-b` (`roaming`), played only through a rival
 *   slot; beat 1 sets `rival-R-met`; each beat moves regard by 1 and may name chapters inside its
 *   window only behind `if hub-chapter-N-done` (bible §5.2);
 * - the World Arena scene sets `hub-chapter-9-done` and opens the global championship; the
 *   epilogue plays once `endgame-global-complete` is set and sets `hub-epilogue-done`.
 *
 * Lines are short and kind (bible §7): the cast's own sample and epilogue boxes where the bible
 * has them, a few plain narrator boxes otherwise. No line names a standard region.
 */
import { BEAT_WINDOWS, CHAPTERS } from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import type { LeaderCast, RegionalLeadCast, RivalCast } from '../../../content/story/types';
import {
  type FlagId,
  flagId,
  REGION_IDS,
  type RegionId,
  type RivalId,
  type SceneId,
  sceneId,
} from '../../contracts/ids';
import type {
  BeatNo,
  ChapterDef,
  EventCmd,
  GlobalChapter,
  RivalBeat,
  StoryScene,
} from '../../contracts/story';

/** The narrator's speaker id (the text box shows no name for it). */
export const NARRATOR = 'narrator';

/** Set by the endgame when the global championship is complete (track I7, src/game/endgame). */
export const GLOBAL_COMPLETE_FLAG = 'endgame-global-complete';
/** Set when the epilogue has played: the endgame hub is open. */
export const EPILOGUE_DONE_FLAG = 'hub-epilogue-done';
/** The World Arena scene and the epilogue (chapter 9). */
export const WORLD_ARENA_SCENE = 'hub-chapter-9-world-arena';
export const EPILOGUE_SCENE = 'hub-epilogue';
/** The command the World Arena scene ends with: the game opens the global championship. */
export const OPEN_WORLD_ARENA_COMMAND = 'endgame.worldArena';
/** The command the epilogue ends with: the game opens the endgame hub. */
export const OPEN_ENDGAME_COMMAND = 'endgame.hub';

/** A rival's epilogue box is warm when this flag is set (the runtime writes it from regard). */
export function warmFlag(rival: RivalId | string): FlagId {
  return flagId(`epilogue-warm-${rival}`);
}

/** The flag a hub chapter sets when it has played. */
export function chapterDoneFlag(chapter: number): FlagId {
  return flagId(`hub-chapter-${chapter}-done`);
}

/** Which confrontation's stance picks each faction leader's epilogue box (bible §6.2). */
export const LEADER_STANCE_REGION: Readonly<Record<string, RegionId>> = {
  strand: 'sky-shelf',
  kael: 'iron-capital',
  hale: 'fjord',
  ness: 'terrace',
  brae: 'first-wilds',
};

const say = (speaker: string, ...lines: readonly string[]): EventCmd => ({
  cmd: 'say',
  speaker,
  lines: [...lines],
});
const setFlag = (flag: string): EventCmd => ({ cmd: 'setFlag', flag: flagId(flag) });
const when = (expr: string, then: EventCmd[], otherwise?: EventCmd[]): EventCmd =>
  otherwise ? { cmd: 'if', when: expr, then, else: otherwise } : { cmd: 'if', when: expr, then };

function written(script: readonly EventCmd[]): FlagId[] {
  const out = new Set<FlagId>();
  const walk = (list: readonly EventCmd[]) => {
    for (const c of list) {
      if (c.cmd === 'setFlag' && typeof c.flag === 'string') out.add(c.flag as FlagId);
      for (const k of ['then', 'else', 'win', 'lose'] as const)
        if (Array.isArray(c[k])) walk(c[k] as EventCmd[]);
      if (Array.isArray(c.branches)) for (const b of c.branches as EventCmd[][]) walk(b);
    }
  };
  walk(script);
  return [...out];
}

function scene(id: string, regionId: StoryScene['regionId'], gate: string, script: EventCmd[]): StoryScene {
  return { id: sceneId(id), regionId, when: gate, script, sets: written(script) };
}

function castOf<T extends (typeof CAST)[number]>(id: string, role: T['role']): T {
  const c = CAST.find((m) => m.id === id && m.role === role);
  if (!c) throw new Error(`no ${role} "${id}" in the cast`);
  return c as T;
}

const rivalCast = (id: RivalId): RivalCast => {
  const c = CAST.find((m): m is RivalCast => m.role === 'rival' && m.rivalId === id);
  if (!c) throw new Error(`rival "${id}" has no cast file`);
  return c;
};

// ---- Hub chapters 1–5 (placeholders for S3) ---------------------------------------------

/** The narrator boxes of each placeholder chapter; then each listed cast member's sample box. */
const CHAPTER_LINES: Readonly<Record<1 | 2 | 3 | 4 | 5, { boxes: string[][]; cast: [string, number][] }>> = {
  1: {
    boxes: [
      ['The first symposium. Field notes cover every table in the common room.'],
      ['Theo asks about the withdrawn Ashdown–Strand paper.', 'Ashdown changes the subject.'],
    ],
    cast: [
      ['theo', 0],
      ['ashdown', 1],
    ],
  },
  2: {
    boxes: [
      ['The archive has been broken into. The withdrawn paper is gone.'],
      ['Pickets stand at the gate with placards against the rankings.', 'Nadia stops to talk with them.'],
    ],
    cast: [
      ['nadia', 0],
      ['ashdown', 2],
    ],
  },
  3: {
    boxes: [
      ['The first world rankings go up on the board.', 'A protest stops the ceremony halfway.'],
      ['Nadia argues with the protesters in public, then takes her place.'],
    ],
    cast: [['nadia', 1]],
  },
  4: {
    boxes: [
      [
        'Ashdown tells the paper’s history at last.',
        'She and Strand once showed the stone could force a change.',
      ],
      ['She withdrew the paper. He kept going.'],
      ['Kasimir’s family writes: the lottery has reached their Kindrels.'],
    ],
    cast: [
      ['ashdown', 0],
      ['kasimir', 0],
    ],
  },
  5: {
    boxes: [
      ['Five clues on the Atlas board, together for the first time.', 'They all point to the sky.'],
      ['A distress call arrives from the floating islands: they are sinking.'],
      ['The university charters a crossing.'],
    ],
    cast: [['ashdown', 1]],
  },
};

function hubChapter(n: 1 | 2 | 3 | 4 | 5): StoryScene {
  const def = CHAPTER_LINES[n];
  const title = CHAPTERS.find((c) => c.chapter === n)?.title ?? `Chapter ${n}`;
  const script: EventCmd[] = [say(NARRATOR, `Chapter ${n}: ${title}.`)];
  for (const b of def.boxes) script.push(say(NARRATOR, ...b));
  for (const [id, box] of def.cast) {
    const c = CAST.find((m) => m.id === id);
    const lines = c?.sampleLines[box];
    if (c && lines) script.push(say(c.id, ...lines));
  }
  script.push(setFlag(chapterDoneFlag(n)));
  return scene(`hub-chapter-${n}`, 'hub', 'true', script);
}

// ---- Rival beats (placeholders for S7) ---------------------------------------------------

/** A beat's scene: the rival's sample box, a line per chapter its window leaves open, regard. */
function beatScene(rival: RivalCast, beat: BeatNo): StoryScene {
  const rid = rival.rivalId;
  const w = BEAT_WINDOWS[beat];
  const script: EventCmd[] = [];
  // The first meeting starts with the player's name (track NEWGAME: the `{player}` token).
  if (beat === 1) script.push(say(rival.id, '{player}. I know the name.'));
  script.push(say(rival.id, ...(rival.sampleLines[beat - 1] ?? [rival.philosophy])));
  for (let ch = w.after + 1; ch < w.before; ch++)
    script.push(
      when(chapterDoneFlag(ch), [say(rival.id, 'Since the last symposium, I keep thinking about it.')]),
    );
  script.push({ cmd: 'story.regard', rival: rid, delta: 1 });
  if (beat === 1) script.push(setFlag(`rival-${rid}-met`));
  const gate = beat === 1 ? 'true' : `rival-${rid}-beat-${beat - 1}`;
  return scene(`rival-${rid}-beat-${beat}`, 'roaming', gate, script);
}

export function placeholderRivalBeats(): { scenes: StoryScene[]; beats: RivalBeat[] } {
  const scenes: StoryScene[] = [];
  const beats: RivalBeat[] = [];
  for (const rid of RIVAL_ROSTER) {
    const rival = rivalCast(rid);
    for (const beat of [1, 2, 3] as const) {
      const s = beatScene(rival, beat);
      scenes.push(s);
      beats.push({
        rivalId: rid,
        beat,
        sceneId: s.id,
        champLines: { pre: [...(rival.sampleLines[0] ?? [])], post: [...rival.epilogue.cool] },
      });
    }
  }
  return { scenes, beats };
}

// ---- Chapter 9 and the epilogue ----------------------------------------------------------

function worldArena(): StoryScene {
  return scene(WORLD_ARENA_SCENE, 'hub', 'true', [
    say(NARRATOR, 'Chapter 9: World Arena.'),
    say(
      'ashdown',
      'Every region has a champion now, and you have met them all.',
      'The World Arena opens its doors.',
    ),
    say(NARRATOR, 'Sixty-four trainers. One bracket. The World Council waits at the end.'),
    setFlag(chapterDoneFlag(9)),
    { cmd: OPEN_WORLD_ARENA_COMMAND },
  ]);
}

/** The epilogue (bible §6.2): rivals by regard, leaders by stance, places, the Atlas board. */
function epilogue(): StoryScene {
  const script: EventCmd[] = [say(NARRATOR, 'Afterwards.')];
  for (const rid of RIVAL_ROSTER) {
    const r = rivalCast(rid);
    script.push(when(warmFlag(rid), [say(r.id, ...r.epilogue.warm)], [say(r.id, ...r.epilogue.cool)]));
  }
  for (const [id, region] of Object.entries(LEADER_STANCE_REGION)) {
    const l = castOf<LeaderCast>(id, 'faction-leader');
    script.push(
      when(`${region}-stance-heard`, [say(l.id, ...l.epilogue.heard)], [say(l.id, ...l.epilogue.opposed)]),
    );
  }
  const leads = CAST.filter((m): m is RegionalLeadCast => m.role === 'regional-lead').sort(
    (a, b) => REGION_IDS.indexOf(a.home as RegionId) - REGION_IDS.indexOf(b.home as RegionId),
  );
  for (const l of leads) script.push(say(l.id, ...l.epilogue));
  script.push(
    say('ashdown', 'The board is full. Every pin, every thread.'),
    say('ashdown', 'So. What will you look for next?'),
    setFlag(EPILOGUE_DONE_FLAG),
    { cmd: OPEN_ENDGAME_COMMAND },
  );
  return scene(EPILOGUE_SCENE, 'hub', GLOBAL_COMPLETE_FLAG, script);
}

/** Every placeholder hub scene and the chapter defs of chapters 1–5 and 9. */
export function placeholderHub(): { scenes: StoryScene[]; chapters: ChapterDef[] } {
  const scenes: StoryScene[] = [];
  const chapters: ChapterDef[] = [];
  const atCount = (c: GlobalChapter) => CHAPTERS.find((x) => x.chapter === c)?.atCount;
  for (const n of [1, 2, 3, 4, 5] as const) {
    const s = hubChapter(n);
    scenes.push(s);
    chapters.push({ chapter: n, atCount: atCount(n) ?? n, sceneIds: [s.id] });
  }
  const arena = worldArena();
  const epi = epilogue();
  scenes.push(arena, epi);
  // The epilogue is not a chapter scene: it waits for the global championship.
  chapters.push({ chapter: 9, atCount: atCount(9) ?? 8, sceneIds: [arena.id] });
  return { scenes, chapters };
}

export const EPILOGUE_SCENE_ID: SceneId = sceneId(EPILOGUE_SCENE);
