/**
 * The game's AI wrapper (track T15): the same agent through the worker protocol (here the
 * in-process port, since Node has no Web Worker) answers exactly as the engine agent does.
 */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, SideView, TurnCommand, TurnRequest } from '../../../src/contracts/battle';
import { AiClient, createNpcAgent, inProcessPort } from '../../../src/game/ai/client';
import { agentFromSpec } from '../../../src/game/ai/host';
import type { AiSpec } from '../../../src/game/ai/protocol';
import { mirrorSetup, play, tierAgent } from './fixtures';

function record(inner: BattleAgent) {
  const turns: { view: SideView; req: TurnRequest; cmd: TurnCommand }[] = [];
  const events: unknown[][] = [];
  const agent: BattleAgent = {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      turns.push({ view: structuredClone(view), req, cmd });
      return cmd;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe(e) {
      events.push([...e]);
      inner.observe?.(e);
    },
  };
  return { agent, turns, events };
}

describe('AI worker protocol', () => {
  it('answers like the engine agent for the same spec', async () => {
    const spec: AiSpec = { tier: 4, seed: 99, profile: 'strategist' };
    const rec = record(agentFromSpec('direct', spec));
    play(mirrorSetup(6001, { size: 3 }), [rec.agent, tierAgent(2, 'foe', 1)]);
    const client = new AiClient(inProcessPort());
    const remote = client.agent(spec);
    // Replay: observe what the direct agent observed before each decision, then ask.
    let seen = 0;
    for (const t of rec.turns) {
      while (
        seen < rec.events.length &&
        (rec.events[seen] as { kind: string }[]).every(
          (e) => e.kind !== 'turnStart' || (e as unknown as { turn: number }).turn < t.req.turn,
        )
      ) {
        remote.observe(rec.events[seen] as never);
        seen++;
      }
      expect(await remote.chooseTurn(t.view, t.req)).toEqual(t.cmd);
    }
    remote.dispose();
    client.terminate();
  }, 60_000);

  it('runs every tier in process when there is no Worker, and reports errors', async () => {
    expect(typeof Worker).toBe('undefined');
    const a = createNpcAgent({ tier: 4, seed: 1 });
    const s = mirrorSetup(6002, { size: 2 });
    const probe = record(tierAgent(1, 'p', 1));
    play(s, [probe.agent, tierAgent(1, 'q', 2)]);
    const first = probe.turns[0] as { view: SideView; req: TurnRequest };
    const cmd = await a.chooseTurn(first.view, first.req);
    expect(cmd.actions).toHaveLength(1);
    const bad = createNpcAgent({ tier: 2, seed: 1 });
    await expect(bad.chooseTurn({} as SideView, first.req)).rejects.toThrow();
  });
});
