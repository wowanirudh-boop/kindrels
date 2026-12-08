/**
 * The agent host: runs AI agents from `AiSpec`s against the content catalog and answers
 * protocol messages. The Web Worker (`worker.ts`) wraps it; tests and Node run it in
 * process, so the browser and the simulator run the same code.
 */
import { CONTENT } from '../../../content/index';
import type { BattleAgent, BattleData } from '../../contracts/battle';
import { type Beliefs, createAiAgent, makeBeliefs } from '../../engine/ai';
import { createRng } from '../../engine/rng';
import type { AiSpec, FromWorker, ToWorker } from './protocol';

export const CONTENT_BATTLE_DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

let beliefs: Beliefs | null = null;

/** An engine agent for a spec, bound to the content catalog. */
export function agentFromSpec(id: string, spec: AiSpec): BattleAgent {
  beliefs ??= makeBeliefs(CONTENT_BATTLE_DATA, CONTENT.forms);
  return createAiAgent(id, {
    tier: spec.tier,
    data: CONTENT_BATTLE_DATA,
    forms: CONTENT.forms,
    seed: spec.seed,
    beliefs,
    ...(spec.profile !== undefined ? { profile: spec.profile } : {}),
    ...(spec.tendencies ? { tendencies: spec.tendencies } : {}),
    ...(spec.plan ? { plan: spec.plan } : {}),
    ...(spec.bag && spec.itemPolicy
      ? { items: { defs: CONTENT.items, bag: spec.bag, policy: spec.itemPolicy } }
      : {}),
  });
}

/** Answers protocol messages; `post` sends replies. */
export class AgentHost {
  private readonly agents = new Map<number, BattleAgent>();
  /** Agents own their stream (`spec.seed`), so the stream passed to them is never read. */
  private readonly unused = createRng(0).fork('unused');

  constructor(private readonly post: (msg: FromWorker) => void) {}

  handle(msg: ToWorker): void {
    try {
      switch (msg.type) {
        case 'create':
          this.agents.set(msg.agent, agentFromSpec(`ai-${msg.agent}`, msg.spec));
          return;
        case 'dispose':
          this.agents.delete(msg.agent);
          return;
        case 'observe':
          this.agents.get(msg.agent)?.observe?.(msg.events);
          return;
        case 'turn':
          this.post({
            type: 'turn',
            call: msg.call,
            cmd: this.agent(msg.agent).chooseTurn(msg.view, msg.req, this.unused),
          });
          return;
        case 'replace':
          this.post({
            type: 'replace',
            call: msg.call,
            picks: this.agent(msg.agent).chooseReplacements(msg.view, msg.req, this.unused),
          });
          return;
      }
    } catch (e) {
      if ('call' in msg)
        this.post({ type: 'error', call: msg.call, message: e instanceof Error ? e.message : String(e) });
    }
  }

  private agent(id: number): BattleAgent {
    const a = this.agents.get(id);
    if (!a) throw new Error(`no AI agent ${id}`);
    return a;
  }
}
