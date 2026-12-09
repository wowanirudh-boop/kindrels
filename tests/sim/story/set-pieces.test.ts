/**
 * Campaign set pieces in the special formats (track ENDGAME; GDD §17 v0.35): every story boss
 * battle whose trainer the game has is a real boss battle (the boss acts twice a turn, singles),
 * and winnable; the Canopy council warden's test is a survive battle; a cooperative battle
 * through the world's `prepare` puts the partner on the player's side with its own agent.
 */
import { describe, expect, it } from 'vitest';
import type { BattleRequest, BattleResult } from '../../../src/contracts/battle';
import { rulesPresetId, type TrainerId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { cooperativeAgent } from '../../../src/engine/battle/doubles';
import { presetIdFor } from '../../../src/engine/battle/features/presets';
import { createRng } from '../../../src/engine/rng';
import { createLateSave } from '../../../src/game/endgame';
import type { PreparedBattle, SliceGame } from '../../../src/game/slice/game';
import { createSliceSaveSystem } from '../../../src/game/slice/game';
import { gameStoryData } from '../../../src/game/story/data';
import { createMemoryStorage } from '../../../src/platform/storage';

function battles(list: readonly EventCmd[], out: EventCmd[] = []): EventCmd[] {
  for (const c of list) {
    if (c.cmd === 'battle') out.push(c);
    for (const k of ['then', 'else', 'win', 'lose'] as const)
      if (Array.isArray(c[k])) battles(c[k] as EventCmd[], out);
    if (Array.isArray(c.branches)) for (const b of c.branches as EventCmd[][]) battles(b, out);
  }
  return out;
}

const SCENES = gameStoryData().scenes;
const all = SCENES.flatMap((s) => battles(s.script).map((c) => ({ scene: s.id, c })));
const fresh = () => createLateSave(createSliceSaveSystem(createMemoryStorage()), 3);

/** The request the world builds for a script battle (WorldSystems.trainerBattle). */
function requestOf(c: EventCmd): BattleRequest {
  const kind = (c.kind ?? 'trainer') as BattleRequest['kind'];
  return {
    kind,
    format: (c.format ?? 'singles') as BattleRequest['format'],
    trainerIds: [c.trainer as TrainerId],
    rulesPreset: typeof c.preset === 'string' ? rulesPresetId(c.preset) : presetIdFor(kind),
    ...(typeof c.ally === 'string' ? { allyTrainerId: c.ally as TrainerId } : {}),
    environment: { weather: 'clear' },
  };
}

function playSmart(g: SliceGame, p: PreparedBattle): BattleResult {
  const player = createAiAgent('player', { tier: 4, data: p.data, forms: g.db.forms });
  const side0 = p.ally
    ? cooperativeAgent('player', p.setup.sides[0].controllers, [player, p.ally()])
    : player;
  return simulateBattle(p.setup, [side0, p.foe()], p.data, { createRng, features: p.features }).result;
}

describe('campaign set pieces (ENDGAME)', () => {
  // One boss per case, so each stays well inside the default time on a slow runner; each starts
  // from a fresh late save (the old single case healed one save between bosses).
  const bosses = (() => {
    const db = fresh().db;
    return all.filter((b) => b.c.kind === 'boss' && db.trainers.has(b.c.trainer as TrainerId));
  })();

  it('the game stages at least three story boss battles', () => {
    expect(bosses.length).toBeGreaterThanOrEqual(3);
  });

  it.each(bosses.map((b) => [b.scene, b] as const))(
    '%s: a two-action boss battle, and winnable',
    (scene, { c }) => {
      const g = fresh();
      const p = g.prepare(requestOf(c));
      expect(p.setup.kind, scene).toBe('boss');
      expect(p.setup.rules.actionsPerTurn, scene).toBe(2);
      const r = playSmart(g, p);
      if (p.setup.format === 'singles')
        expect(
          r.commandLog.some(([, foe]) => foe.actions.length === 2),
          scene,
        ).toBe(true);
      // Winnable: a smart late-save player beats it on one of a few battle seeds (each save
      // draws its own seed; a long boss battle can end in a draw at the turn limit).
      let won = r.winner === 0;
      for (let seed = 4; !won && seed < 10; seed++) {
        const h = createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);
        won = playSmart(h, h.prepare(requestOf(c))).winner === 0;
      }
      expect(won, `${scene}: a smart late-save player should beat the boss`).toBe(true);
    },
  );

  it('the Canopy council warden’s test is a survive battle the player can last', () => {
    const warden = all.find((b) => b.c.trainer === 'canopy-council-warden');
    expect(warden?.c.preset).toBe('story-survive');
    const g = fresh();
    const p = g.prepare(requestOf(warden?.c as EventCmd));
    expect(p.setup.rules.objective).toEqual({ kind: 'survive', turns: 5 });
    const r = playSmart(g, p);
    expect(r.winner).toBe(0);
  });

  it('a cooperative battle puts the partner beside the player with its own agent', () => {
    const g = fresh();
    const ids = [...g.db.trainers.values()].filter((t) => t.format === 'doubles').map((t) => t.id);
    const [foe, ally] = ids as [TrainerId, TrainerId];
    const p = g.prepare({
      kind: 'story',
      format: 'doubles',
      trainerIds: [foe],
      allyTrainerId: ally,
      rulesPreset: rulesPresetId('story-guard-ally'),
      environment: { weather: 'clear' },
    });
    expect(p.setup.sides[0].controllers).toEqual(['player', `ally:${ally}`]);
    expect(p.setup.rules.objective).toEqual({ kind: 'guardAlly', side: 0, slot: 1 });
    expect(p.ally).toBeTypeOf('function');
    expect(p.trainerName).toBe(`${g.trainer(foe).title} ${g.trainer(foe).name}`);
    const r = playSmart(g, p);
    expect(['allFainted', 'objective', 'turnLimit']).toContain(r.endReason);
  });
});
