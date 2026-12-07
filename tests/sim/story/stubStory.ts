/**
 * A stub of the game's story data, built from the bible's data (content/story): the real
 * rival roster, slots and constraints, the real clue and handoff ids, the chapter ladder and
 * the cast as speakers. Scenes are skeletons (scene tracks write the real ones); the lines
 * they carry are the cast's sample lines, so the tone lint sees them in scene form too.
 */
import { BEAT_WINDOWS, CHAPTERS, REGION_OUTLINES } from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { RIVAL_CONSTRAINTS, RIVAL_ROSTER, RIVAL_SLOTS } from '../../../content/story/rivals';
import type { CastMember, RivalCast } from '../../../content/story/types';
import {
  ADVANCED_REGION_IDS,
  areaId,
  type ClueId,
  type FlagId,
  flagId,
  type RegionId,
  type RivalId,
  type SceneId,
  STANDARD_REGION_IDS,
  sceneId,
} from '../../../src/contracts/ids';
import type {
  ChapterDef,
  EventCmd,
  GlobalChapter,
  RivalBeat,
  StoryScene,
} from '../../../src/contracts/story';
import { cmd } from '../../../src/engine/story/commands';
import type { ObjectiveDef, RegionStoryDef, StoryData } from '../../../src/engine/story/types';

const f = (s: string): FlagId => flagId(s);

function scene(
  id: string,
  regionId: RegionId | 'hub' | 'roaming',
  when: string,
  script: EventCmd[],
  sets: string[] = [],
): StoryScene {
  return { id: sceneId(id), regionId, when, script, sets: sets.map(f) };
}

function castOf(id: string): CastMember {
  const c = CAST.find((m) => m.id === id);
  if (!c) throw new Error(`no cast member "${id}"`);
  return c;
}

function say(id: string, box = 0): EventCmd {
  const c = castOf(id);
  return cmd.say(c.id, ...(c.sampleLines[box] ?? ['…']));
}

function outline(r: RegionId) {
  const o = REGION_OUTLINES.find((x) => x.regionId === r);
  if (!o) throw new Error(`no outline for "${r}"`);
  return o;
}

/** The standard-region spine: arrival, problem, confrontation, halls, championship. */
function standardScenes(r: RegionId, clue: ClueId): StoryScene[] {
  return [
    scene(
      `${r}-arrival`,
      r,
      'true',
      [
        cmd.if('story-count >= 2', [say('ashdown', 0)], [say('ashdown', 1)]),
        cmd.rivalSlot('arrival'),
        cmd.setFlag(f(`${r}-arrived`)),
      ],
      [`${r}-arrived`],
    ),
    scene(
      `${r}-halls-1`,
      r,
      `${r}-arrived`,
      [cmd.battle('hall', [cmd.setFlag(f(`${r}-halls-1`))])],
      [`${r}-halls-1`],
    ),
    scene(
      `${r}-confrontation`,
      r,
      `${r}-halls-1`,
      [
        cmd.choose(
          ['Hear them out.', 'Stand firm.'],
          [[cmd.setFlag(f(`${r}-stance-heard`))], [cmd.setFlag(f(`${r}-stance-opposed`))]],
        ),
        cmd.battle('local-boss'),
        cmd.clue(clue),
        cmd.setFlag(f(`${r}-clue`)),
        cmd.rivalSlot('mid'),
        cmd.setFlag(f(`${r}-plot-resolved`)),
      ],
      [`${r}-clue`, `${r}-plot-resolved`, `${r}-stance-heard`, `${r}-stance-opposed`],
    ),
    scene(
      `${r}-halls-2`,
      r,
      `${r}-plot-resolved`,
      [cmd.battle('hall', [cmd.setFlag(f(`${r}-halls-2`))])],
      [`${r}-halls-2`],
    ),
    scene(
      `${r}-championship`,
      r,
      `${r}-halls-2 && ${r}-plot-resolved`,
      [
        cmd.rivalSlot('preChampionship'),
        cmd.battle('championship', [cmd.setFlag(f(`${r}-champion`))]),
        cmd.setFlag(f(`${r}-story-done`)),
      ],
      [`${r}-champion`, `${r}-story-done`],
    ),
  ];
}

function advancedScenes(r: RegionId, k: number, prev: FlagId | null, handoff: FlagId): StoryScene[] {
  const leader = r === 'sky-shelf' ? 'strand' : 'kael';
  return [
    scene(
      `${r}-arrival`,
      r,
      prev ?? 'hub-chapter-5-done',
      [say('ashdown', 2), cmd.setFlag(f(`${r}-arrived`))],
      [`${r}-arrived`],
    ),
    scene(
      `${r}-climax`,
      r,
      `${r}-arrived`,
      [
        say(leader, k % 3),
        cmd.battle('faction-leader'),
        cmd.battle('championship', [cmd.setFlag(f(`${r}-champion`))]),
        cmd.setFlag(handoff),
        cmd.setFlag(f(`${r}-story-done`)),
      ],
      [`${r}-champion`, handoff, `${r}-story-done`],
    ),
  ];
}

/** Beat scenes carry one line keyed to each chapter the beat's window leaves open. */
function beatScenes(rival: RivalCast): { scenes: StoryScene[]; beats: RivalBeat[] } {
  const rid: RivalId = rival.rivalId;
  const scenes: StoryScene[] = [];
  const beats: RivalBeat[] = [];
  for (const beat of [1, 2, 3] as const) {
    const id = `rival-${rid}-beat-${beat}`;
    const met = `rival-${rid}-met`;
    const w = BEAT_WINDOWS[beat];
    const open: EventCmd[] = [];
    for (let ch = w.after + 1; ch < w.before; ch++)
      open.push(cmd.if(`hub-chapter-${ch}-done`, [cmd.say(rival.id, 'Since the last symposium…')]));
    scenes.push(
      scene(
        id,
        'roaming',
        beat === 1 ? 'true' : `${met} && rival-${rid}-beat-${beat - 1}`,
        [
          cmd.say(rival.id, ...(rival.sampleLines[beat - 1] ?? ['…'])),
          ...open,
          cmd.battle(`rival-${rid}`, [cmd.regard(rid, 1)], [cmd.regard(rid, 1)]),
          ...(beat === 1 ? [cmd.setFlag(f(met))] : []),
        ],
        beat === 1 ? [met] : [],
      ),
    );
    beats.push({
      rivalId: rid,
      beat,
      sceneId: sceneId(id),
      champLines: { pre: [...(rival.sampleLines[0] ?? [])], post: [...rival.epilogue.cool] },
    });
  }
  return { scenes, beats };
}

export function stubStory(): StoryData {
  const std: RegionId[] = [...STANDARD_REGION_IDS];
  const adv: RegionId[] = [...ADVANCED_REGION_IDS];
  const scenes: StoryScene[] = [];
  const chapters: ChapterDef[] = [];
  const atCount = (c: GlobalChapter) => CHAPTERS.find((x) => x.chapter === c)?.atCount;

  for (const c of [0, 1, 2, 3, 4] as const) {
    scenes.push(
      scene(
        `hub-chapter-${c}`,
        'hub',
        'true',
        [say('ashdown', c % 3), cmd.setFlag(f(`hub-chapter-${c}-done`))],
        [`hub-chapter-${c}-done`],
      ),
    );
    chapters.push({ chapter: c, atCount: atCount(c), sceneIds: [sceneId(`hub-chapter-${c}`)] });
  }
  scenes.push(
    scene(
      'hub-chapter-5',
      'hub',
      std.map((r) => `${r}-clue`).join(' && '),
      [say('ashdown', 0), cmd.setFlag(f('hub-chapter-5-done'))],
      ['hub-chapter-5-done'],
    ),
  );
  chapters.push({ chapter: 5, atCount: atCount(5), sceneIds: [sceneId('hub-chapter-5')] });

  for (const r of std) {
    const clue = outline(r).clue;
    if (!clue) throw new Error(`standard region "${r}" has no clue`);
    scenes.push(...standardScenes(r, clue));
    scenes.push(scene(`hub-debrief-${r}`, 'hub', `${r}-clue`, [say('ashdown', 1)]));
  }
  let prev: FlagId | null = null;
  adv.forEach((r, k) => {
    const handoff = outline(r).handoff;
    if (!handoff) throw new Error(`advanced region "${r}" has no handoff`);
    scenes.push(...advancedScenes(r, k, prev, handoff));
    chapters.push({ chapter: (6 + k) as GlobalChapter, sceneIds: [sceneId(`${r}-arrival`)] });
    prev = handoff;
  });
  const leaders = CAST.filter((c) => c.role === 'faction-leader');
  scenes.push(
    scene(
      'hub-world-final',
      'hub',
      prev ?? 'false',
      [cmd.battle('world-final', [cmd.setFlag(f('hub-world-champion'))])],
      ['hub-world-champion'],
    ),
    scene(
      'hub-epilogue',
      'hub',
      'hub-world-champion',
      [
        ...leaders.map((l) => cmd.say(l.id, ...(l.role === 'faction-leader' ? l.epilogue.heard : []))),
        cmd.setFlag(f('hub-epilogue-done')),
      ],
      ['hub-epilogue-done'],
    ),
  );
  chapters.push({
    chapter: 9,
    atCount: atCount(9),
    sceneIds: [sceneId('hub-world-final'), sceneId('hub-epilogue')],
  });

  const rivalBeats: RivalBeat[] = [];
  for (const rid of RIVAL_ROSTER) {
    const rival = CAST.find((c): c is RivalCast => c.role === 'rival' && c.rivalId === rid);
    if (!rival) throw new Error(`rival "${rid}" has no cast file`);
    const b = beatScenes(rival);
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

  return {
    standardRegions: std,
    advancedRegions: adv,
    regions,
    rivals: RIVAL_ROSTER,
    rivalSlots: RIVAL_SLOTS,
    scenes,
    rivalBeats,
    chapters,
    constraints: RIVAL_CONSTRAINTS,
    objectives,
    epilogueSceneId: sceneId('hub-epilogue') as SceneId,
  };
}
