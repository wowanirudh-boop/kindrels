/**
 * No line is shown twice around a battle (track BATTLE-INTRO; owner problem from the earlier
 * build: the pre-fight line came back, word for word, when the battle screen opened).
 *
 * - Every trainer's intro (route, hall, faction, story, rival, council, champion; the rivals'
 *   championship lines too) differs from the battle's opening line, and the world's challenge
 *   box (`CHALLENGE_LINE` and the intro) says no sentence of it.
 * - Every story or region script that starts a battle: its last lines before the battle do not
 *   say the battle's opening line.
 * - Every defeat and after line differs from the battle's own closing lines.
 * - No script says the same box twice in a row.
 */
import { describe, expect, it } from 'vitest';
import { RIVAL_CHAMPIONSHIP_LINES } from '../../../content/story/rivalChampionshipLines';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { battleOpening, titledName } from '../../../src/game/battle/describe';
import { bt } from '../../../src/game/battle/strings';
import { championshipTriggers } from '../../../src/game/campaign/championship';
import { allRegionTrainers } from '../../../src/game/campaign/regions';
import { campaignTrainerTriggers, challengeLines } from '../../../src/game/campaign/trainers';
import { allRegionTriggers } from '../../../src/game/campaign/world';
import { CHALLENGE_LINE } from '../../../src/game/slice/world';
import { gameStoryData } from '../../../src/game/story/data';
import { lineKey, repeatsSaid, sentences } from '../../../src/game/ui/spoken';

const trainers = allRegionTrainers();
const byId = new Map(trainers.map((t) => [String(t.id), t]));
const opening = (t: Pick<TrainerDef, 'title' | 'name'>): string => {
  const [line] = battleOpening({ wild: false, trainerName: titledName(t) });
  if (!line) throw new Error('no opening line');
  return line;
};
/** The battle's own closing lines: the log's last line and the end card's title. */
const CLOSING = [
  bt('ev.battleEnd.win'),
  bt('ev.battleEnd.lose'),
  bt('ev.battleEnd.draw'),
  bt('end.title.win'),
  bt('end.title.lose'),
  bt('end.title.draw'),
];

describe('a trainer’s lines and the battle’s own lines (BATTLE-INTRO)', () => {
  it('there are trainers of every battle role to check', () => {
    const roles = new Set(trainers.map((t) => t.role));
    for (const r of ['route', 'hallMaster', 'rival', 'factionGrunt', 'councillor', 'champion', 'story'])
      expect(roles, r).toContain(r);
  });

  it('no intro is the battle’s opening line, and the challenge box does not say it', () => {
    const bad: string[] = [];
    for (const t of trainers) {
      const open = opening(t);
      const box = challengeLines(t).join(' ');
      if (t.intro.some((l) => lineKey(l) === lineKey(open)) || repeatsSaid(open, [box, ...t.intro]))
        bad.push(`${t.id}: ${t.intro.join(' ')}`);
    }
    expect(bad).toEqual([]);
  });

  it('the rivals’ championship lines are not the opening line either', () => {
    const bad: string[] = [];
    const rivals = trainers.filter((t) => t.role === 'rival');
    for (const [rival, byWhere] of Object.entries(RIVAL_CHAMPIONSHIP_LINES)) {
      const def = rivals.find(
        (t) => String(t.rivalId) === rival || String(t.id).includes(`-rival-${rival}-`),
      );
      if (!def) continue;
      for (const [where, lines] of Object.entries(byWhere))
        if (repeatsSaid(opening(def), [lines.intro.join(' ')])) bad.push(`${rival}@${where}`);
    }
    expect(bad).toEqual([]);
  });

  it('the challenge box is one beat and never says one sentence twice', () => {
    const bad: string[] = [];
    for (const t of trainers) {
      const keys = sentences(challengeLines(t).join(' ')).map(lineKey);
      if (new Set(keys).size !== keys.length) bad.push(String(t.id));
      // One challenge beat: the generic battle line only stands in for a missing intro.
      if (t.intro.join('').trim() && repeatsSaid(CHALLENGE_LINE, challengeLines(t)))
        bad.push(`${t.id}: shout and intro`);
    }
    expect(bad).toEqual([]);
  });

  it('no defeat or after line repeats the battle’s closing lines', () => {
    const bad: string[] = [];
    for (const t of trainers)
      for (const l of [...t.defeat, ...(t.after ?? [])])
        if (repeatsSaid(l, CLOSING)) bad.push(`${t.id}: ${l}`);
    expect(bad).toEqual([]);
  });

  it('a title is never said twice in a trainer’s name', () => {
    const bad = trainers.filter((t) => {
      const words = titledName(t).toLowerCase().split(/\s+/);
      return words.some((w, i) => i > 0 && w === words[i - 1]);
    });
    expect(bad.map((t) => t.id)).toEqual([]);
  });
});

type Cmd = { cmd?: string; [k: string]: unknown };
const NESTED = ['then', 'else', 'win', 'lose', 'script', 'do', 'steps', 'body'];

/** The trainer a script battle names (a rival marker resolves to that rival's arrival trainer). */
function battleTrainer(id: string): TrainerDef | undefined {
  if (id.startsWith('rival-battle:')) {
    const rival = id.slice('rival-battle:'.length);
    return trainers.find((t) => String(t.id).endsWith(`-rival-${rival}-arrival`));
  }
  return byId.get(id);
}

/** Walks a script in order: `onBattle` gets the boxes said before each battle. */
function walk(
  list: readonly Cmd[],
  said: string[],
  out: { where: string; issue: string }[],
  where: string,
): void {
  let boxes = [...said];
  for (const c of list) {
    if (!c || typeof c !== 'object') continue;
    if (c.cmd === 'say' && Array.isArray(c.lines)) {
      const box = (c.lines as string[]).join(' ');
      if (boxes.length > 0 && boxes.at(-1) === box) out.push({ where, issue: `said twice in a row: ${box}` });
      boxes = [...boxes, box];
    }
    if (c.cmd === 'battle' && typeof c.trainer === 'string') {
      const t = battleTrainer(c.trainer);
      if (t && repeatsSaid(opening(t), boxes.slice(-2)))
        out.push({ where, issue: `the battle opens with what was just said: ${opening(t)}` });
    }
    for (const k of NESTED) if (Array.isArray(c[k])) walk(c[k] as Cmd[], boxes, out, `${where}.${k}`);
    if (Array.isArray(c.branches))
      (c.branches as Cmd[][]).forEach((b, i) => {
        walk(b, boxes, out, `${where}.branch${i}`);
      });
  }
}

describe('scripts that lead into a battle (BATTLE-INTRO)', () => {
  const scripts: { where: string; script: readonly Cmd[] }[] = [
    ...allRegionTriggers().map((t) => ({ where: `trigger ${t.id}`, script: t.script as unknown as Cmd[] })),
    ...campaignTrainerTriggers().map((t) => ({ where: `trainer ${t.id}`, script: t.script as Cmd[] })),
    ...championshipTriggers().map((t) => ({ where: `championship ${t.id}`, script: t.script as Cmd[] })),
    ...gameStoryData().scenes.map((s) => ({ where: `scene ${s.id}`, script: s.script as unknown as Cmd[] })),
  ];

  it('covers the story, rival, faction and trainer battles', () => {
    let battles = 0;
    const count = (l: readonly Cmd[]): void => {
      for (const c of l) {
        if (c?.cmd === 'battle') battles++;
        for (const k of NESTED) if (Array.isArray(c?.[k])) count(c[k] as Cmd[]);
        if (Array.isArray(c?.branches)) for (const b of c.branches as Cmd[][]) count(b);
      }
    };
    for (const s of scripts) count(s.script);
    expect(battles).toBeGreaterThan(400);
  });

  it('no script repeats a box, and no battle opens with the line just said', () => {
    const out: { where: string; issue: string }[] = [];
    for (const s of scripts) walk(s.script, [], out, s.where);
    expect(out).toEqual([]);
  });
});
