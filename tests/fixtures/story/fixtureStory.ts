/**
 * Fixture story data for the story engine's tests. The rivals, lines and scenes are
 * placeholders, not narrative: the story bible and cast wait for owner question M3. The
 * shape follows the story draft (§3.4–3.7): count-keyed hub chapters 0–5 and 9, advanced
 * chapters 6–8, one clue and three rival slots per standard region, a handoff flag between
 * advanced regions, and an objective table.
 */
import {
  ADVANCED_REGION_IDS,
  areaId,
  clueId,
  flagId,
  type RegionId,
  type RivalId,
  rivalId,
  type SceneId,
  STANDARD_REGION_IDS,
  sceneId,
  speakerId,
} from '../../../src/contracts/ids';
import type {
  ChapterDef,
  EventCmd,
  GlobalChapter,
  RivalBeat,
  RivalSlot,
  StoryScene,
} from '../../../src/contracts/story';
import { cmd } from '../../../src/engine/story/commands';
import type {
  ObjectiveDef,
  RegionStoryDef,
  ScheduleConstraint,
  StoryData,
} from '../../../src/engine/story/types';

/** Placeholder rival ids; none is a character. */
const ROSTER_NAMES = ['alder', 'birch', 'cedar', 'dove', 'elm', 'fern', 'gale'] as const;
export const ROSTER_SIZES = [3, 5, 7] as const;
export type RosterSize = (typeof ROSTER_SIZES)[number];

export const RIVAL_SLOTS: readonly RivalSlot[] = ['arrival', 'mid', 'preChampionship'];

export function fixtureRoster(n: number): RivalId[] {
  return ROSTER_NAMES.slice(0, n).map((r) => rivalId(r));
}

/** The rival the D8-shaped constraint names: the roster's third. */
export const LEAVER_POSITION = 2;
/** The chapter the leaver's beat 3 must precede (the draft's Chapter 3). */
export const LEAVER_CHAPTER: GlobalChapter = 3;

const guide = speakerId('guide');
const f = (s: string) => flagId(s);
const scene = (
  id: string,
  regionId: RegionId | 'hub',
  when: string,
  script: EventCmd[],
  sets: string[] = [],
): StoryScene => ({ id: sceneId(id), regionId, when, script, sets: sets.map(f) });

function standardRegionScenes(r: RegionId): StoryScene[] {
  return [
    scene(
      `${r}-arrival`,
      r,
      'true',
      [
        cmd.say(guide, 'Placeholder arrival line.'),
        cmd.if(
          'story-count >= 2',
          [cmd.say(guide, 'Placeholder line for a known visitor.')],
          [cmd.say(guide, 'Placeholder line for a newcomer.')],
        ),
        cmd.rivalSlot('arrival'),
        cmd.setFlag(f(`${r}-arrived`)),
      ],
      [`${r}-arrived`],
    ),
    scene(
      `${r}-hall-1`,
      r,
      `${r}-arrived`,
      [cmd.battle('hall', [cmd.setFlag(f(`${r}-hall-1`))])],
      [`${r}-hall-1`],
    ),
    scene(
      `${r}-mid`,
      r,
      `${r}-hall-1`,
      [
        cmd.say(guide, 'Placeholder plot line.', 'A second placeholder line.'),
        cmd.choose(
          ['Option one.', 'Option two.'],
          [[cmd.say(guide, 'Reply one.')], [cmd.say(guide, 'Reply two.')]],
        ),
        cmd.battle('local-boss'),
        cmd.clue(clueId(`${r}-clue`)),
        cmd.setFlag(f(`${r}-clue`)),
        cmd.rivalSlot('mid'),
        cmd.setFlag(f(`${r}-plot-resolved`)),
      ],
      [`${r}-clue`, `${r}-plot-resolved`],
    ),
    scene(
      `${r}-hall-2`,
      r,
      `${r}-plot-resolved`,
      [cmd.battle('hall', [cmd.setFlag(f(`${r}-hall-2`))])],
      [`${r}-hall-2`],
    ),
    scene(
      `${r}-finale`,
      r,
      `${r}-hall-2 && ${r}-plot-resolved`,
      [
        cmd.rivalSlot('preChampionship'),
        cmd.battle('championship', [cmd.setFlag(f(`${r}-champion`))]),
        cmd.setFlag(f(`${r}-story-done`)),
      ],
      [`${r}-champion`, `${r}-story-done`],
    ),
  ];
}

function advancedRegionScenes(r: RegionId, k: number, prev: RegionId | null): StoryScene[] {
  return [
    scene(
      `${r}-arrival`,
      r,
      prev ? `${prev}-handoff` : 'hub-chapter-5-done',
      [cmd.say(guide, `Placeholder opening of chapter ${6 + k}.`), cmd.setFlag(f(`${r}-arrived`))],
      [`${r}-arrived`],
    ),
    scene(
      `${r}-finale`,
      r,
      `${r}-arrived`,
      [
        cmd.battle('faction-leader'),
        cmd.battle('championship', [cmd.setFlag(f(`${r}-champion`))]),
        cmd.setFlag(f(`${r}-handoff`)),
        cmd.setFlag(f(`${r}-story-done`)),
      ],
      [`${r}-champion`, `${r}-handoff`, `${r}-story-done`],
    ),
  ];
}

function rivalBeatScenes(rid: RivalId): { scenes: StoryScene[]; beats: RivalBeat[] } {
  const speaker = speakerId(rid);
  const scenes: StoryScene[] = [];
  const beats: RivalBeat[] = [];
  for (const beat of [1, 2, 3] as const) {
    const id = `rival-${rid}-beat-${beat}-scene`;
    const met = `rival-${rid}-met`;
    scenes.push(
      scene(
        id,
        // Beat scenes play wherever the scheduler puts them; regionId is not used for them.
        'hub',
        beat === 1 ? 'true' : `${met} && rival-${rid}-beat-${beat - 1}`,
        [
          cmd.say(speaker, `Placeholder beat ${beat} line.`),
          cmd.battle(`rival-${rid}`, [cmd.regard(rid, 1)]),
          ...(beat === 1 ? [cmd.setFlag(f(met))] : []),
        ],
        beat === 1 ? [met] : [],
      ),
    );
    beats.push({
      rivalId: rid,
      beat,
      sceneId: sceneId(id),
      champLines: { pre: ['Placeholder pre line.'], post: ['Placeholder post line.'] },
    });
  }
  return { scenes, beats };
}

export function fixtureStory(rivalCount: number, constraints?: ScheduleConstraint[]): StoryData {
  const std: RegionId[] = [...STANDARD_REGION_IDS];
  const adv: RegionId[] = [...ADVANCED_REGION_IDS];
  const rivals = fixtureRoster(rivalCount);
  const scenes: StoryScene[] = [];
  const chapters: ChapterDef[] = [];

  for (const c of [0, 1, 2, 3, 4] as const) {
    scenes.push(
      scene(
        `hub-chapter-${c}`,
        'hub',
        'true',
        [cmd.say(guide, `Placeholder chapter ${c} line.`), cmd.setFlag(f(`hub-chapter-${c}-done`))],
        [`hub-chapter-${c}-done`],
      ),
    );
    chapters.push({ chapter: c, atCount: c, sceneIds: [sceneId(`hub-chapter-${c}`)] });
  }
  // Chapter 5 is the only scene that combines the clues; by then all exist.
  scenes.push(
    scene(
      'hub-chapter-5',
      'hub',
      std.map((r) => `${r}-clue`).join(' && '),
      [cmd.say(guide, 'Placeholder convergence line.'), cmd.setFlag(f('hub-chapter-5-done'))],
      ['hub-chapter-5-done'],
    ),
  );
  chapters.push({ chapter: 5, atCount: 5, sceneIds: [sceneId('hub-chapter-5')] });

  for (const r of std) {
    scenes.push(...standardRegionScenes(r));
    // Clue debriefs depend only on their own clue (story draft §3.4).
    scenes.push(scene(`hub-debrief-${r}`, 'hub', `${r}-clue`, [cmd.say(guide, 'Placeholder debrief line.')]));
  }
  adv.forEach((r, k) => {
    scenes.push(...advancedRegionScenes(r, k, adv[k - 1] ?? null));
    chapters.push({ chapter: (6 + k) as GlobalChapter, sceneIds: [sceneId(`${r}-arrival`)] });
  });
  const last = adv[adv.length - 1] as RegionId;
  scenes.push(
    scene(
      'hub-world-final',
      'hub',
      `${last}-handoff`,
      [cmd.battle('world-final', [cmd.setFlag(f('hub-world-champion'))])],
      ['hub-world-champion'],
    ),
    scene(
      'hub-epilogue',
      'hub',
      'hub-world-champion',
      [cmd.say(guide, 'Placeholder epilogue line.'), cmd.setFlag(f('hub-epilogue-done'))],
      ['hub-epilogue-done'],
    ),
  );
  chapters.push({
    chapter: 9,
    atCount: std.length + adv.length,
    sceneIds: [sceneId('hub-world-final'), sceneId('hub-epilogue')],
  });

  const rivalBeats: RivalBeat[] = [];
  for (const rid of rivals) {
    const b = rivalBeatScenes(rid);
    scenes.push(...b.scenes);
    rivalBeats.push(...b.beats);
  }

  const regions: RegionStoryDef[] = [...std, ...adv].map((r) => ({
    regionId: r,
    coreDone: `${r}-story-done && ${r}-champion`,
  }));
  const objectives: ObjectiveDef[] = [
    ...[...std, ...adv].map(
      (r): ObjectiveDef => ({
        id: `${r}-story`,
        scope: r,
        when: 'true',
        done: `${r}-story-done && ${r}-champion`,
        text: `objective.${r}.story`,
        at: areaId(`${r}-town`),
      }),
    ),
    {
      id: 'hub-travel',
      scope: 'hub',
      when: 'true',
      done: 'hub-epilogue-done',
      text: 'objective.hub.travel',
      at: areaId('hub-travel-desk'),
    },
  ];

  const leaver = rivals[LEAVER_POSITION];
  return {
    standardRegions: std,
    advancedRegions: adv,
    regions,
    rivals,
    rivalSlots: RIVAL_SLOTS,
    scenes,
    rivalBeats,
    chapters,
    constraints: constraints ?? (leaver ? [{ rivalId: leaver, beat: 3, before: LEAVER_CHAPTER }] : []),
    objectives,
    epilogueSceneId: sceneId('hub-epilogue') as SceneId,
  };
}

/** Every order of a list (5 regions: 120 orders), in lexicographic position order. */
export function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  const out: T[][] = [];
  items.forEach((x, i) => {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) out.push([x, ...rest]);
  });
  return out;
}
