/**
 * The hub's story scenes as the story data takes them (track I7; written scenes by track STORY2):
 *
 * - hub chapters 1–5 (content/story/hub/chapters.ts): each plays on the first hub entry at
 *   count N and sets `hub-chapter-N-done` (region scenes read 4 and 5: `SKY_SHELF_OPEN` is
 *   `hub-chapter-5-done`);
 * - the opening of the personal thread, Pip (content/story/pip.ts), a hub scene gated on
 *   chapter 0, played right after it (src/game/story/triggers.ts) or on the next hub entry;
 * - the rivals' fifteen beats (content/story/rivalBeats.ts): scene `rival-R-beat-b`
 *   (`roaming`), played only through a rival slot; beat 1 sets `rival-R-met`;
 * - chapter 9's World Arena scene, which sets `hub-chapter-9-done` and opens the global
 *   championship, and the epilogue, which plays once `endgame-global-complete` is set and sets
 *   `hub-epilogue-done` (bible §6.2).
 *
 * Lines are short and kind (bible §7). No line names a standard region.
 */
import { CHAPTERS } from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { HUB_CHAPTER_SCENES } from '../../../content/story/hub/chapters';
import { PIP_SCENES } from '../../../content/story/pip';
import { RIVAL_BEAT_SCENES, RIVAL_BEATS } from '../../../content/story/rivalBeats';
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
import type { ChapterDef, EventCmd, GlobalChapter, RivalBeat, StoryScene } from '../../contracts/story';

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

/** The rivals' fifteen beats and their scenes. */
export function storyRivalBeats(): { scenes: StoryScene[]; beats: RivalBeat[] } {
  return { scenes: [...RIVAL_BEAT_SCENES], beats: RIVAL_BEATS.map((b) => ({ ...b })) };
}

/** Every hub scene (chapters 1–5 and 9, Pip's opening, the epilogue) and chapters 1–5 and 9. */
export function storyHub(): { scenes: StoryScene[]; chapters: ChapterDef[] } {
  const scenes: StoryScene[] = [];
  const chapters: ChapterDef[] = [];
  const atCount = (c: GlobalChapter) => CHAPTERS.find((x) => x.chapter === c)?.atCount;
  for (const s of HUB_CHAPTER_SCENES) {
    const n = Number(/^hub-chapter-(\d)$/.exec(s.id)?.[1]) as GlobalChapter;
    scenes.push(s);
    chapters.push({ chapter: n, atCount: atCount(n) ?? n, sceneIds: [s.id] });
  }
  // Pip's opening is a hub scene of its own, not a chapter's.
  scenes.push(...PIP_SCENES.filter((s) => s.regionId === 'hub'));
  const arena = worldArena();
  const epi = epilogue();
  scenes.push(arena, epi);
  // The epilogue is not a chapter scene: it waits for the global championship.
  chapters.push({ chapter: 9, atCount: atCount(9) ?? 8, sceneIds: [arena.id] });
  return { scenes, chapters };
}

export const EPILOGUE_SCENE_ID: SceneId = sceneId(EPILOGUE_SCENE);
