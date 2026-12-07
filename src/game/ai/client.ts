/**
 * The game's side of the AI (track T15). Agents are asynchronous here: a tier-4 agent runs
 * in a Web Worker so a decision (up to 120 ms) never stalls a frame; lower tiers, and every
 * tier where `Worker` is missing (Node, tests), run in process through the same host. The
 * battle scene awaits the command, then hands it to the engine as the side's command.
 */
import type {
  BattleEvent,
  ReplacementRequest,
  SideView,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import { AgentHost } from './host';
import type { AiSpec, FromWorker, ToWorker } from './protocol';

/** An agent the game awaits (contract proposal: `AsyncBattleAgent` next to `BattleAgent`). */
export interface AsyncBattleAgent {
  readonly id: string;
  chooseTurn(view: SideView, req: TurnRequest): Promise<TurnCommand>;
  chooseReplacements(view: SideView, req: ReplacementRequest): Promise<number[]>;
  observe(events: readonly BattleEvent[]): void;
  dispose(): void;
}

/** The part of a `Worker` the client uses (a fake in tests). */
export interface WorkerPort {
  postMessage(msg: ToWorker): void;
  onmessage: ((e: { data: FromWorker }) => void) | null;
  terminate?(): void;
}

/** Tiers at or above this run in the worker when one is available. */
export const WORKER_MIN_TIER = 4;

/** An in-process port: the host answers on a microtask, like a worker would (but on this thread). */
export function inProcessPort(): WorkerPort {
  const port: WorkerPort = {
    onmessage: null,
    postMessage(msg) {
      queueMicrotask(() => host.handle(msg));
    },
  };
  const host = new AgentHost((reply) => port.onmessage?.({ data: reply }));
  return port;
}

/** The real worker (Vite bundles `worker.ts` as a module worker). */
export function browserWorkerPort(): WorkerPort | null {
  if (typeof Worker === 'undefined') return null;
  const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const port: WorkerPort = {
    onmessage: null,
    postMessage: (msg) => w.postMessage(msg),
    terminate: () => w.terminate(),
  };
  w.onmessage = (e: MessageEvent<FromWorker>) => port.onmessage?.({ data: e.data });
  return port;
}

/** Talks to one port; many agents can share it. */
export class AiClient {
  private nextAgent = 1;
  private nextCall = 1;
  private readonly pending = new Map<number, { resolve: (v: never) => void; reject: (e: Error) => void }>();

  constructor(private readonly port: WorkerPort) {
    port.onmessage = (e) => this.receive(e.data);
  }

  private receive(msg: FromWorker): void {
    const p = this.pending.get(msg.call);
    if (!p) return;
    this.pending.delete(msg.call);
    if (msg.type === 'error') p.reject(new Error(msg.message));
    else p.resolve((msg.type === 'turn' ? msg.cmd : msg.picks) as never);
  }

  private ask<T>(msg: ToWorker): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.pending.set((msg as { call: number }).call, { resolve: resolve as (v: never) => void, reject });
      this.port.postMessage(msg);
    });
  }

  agent(spec: AiSpec): AsyncBattleAgent {
    const agent = this.nextAgent++;
    this.port.postMessage({ type: 'create', agent, spec });
    return {
      id: `ai-${agent}`,
      chooseTurn: (view, req) => this.ask({ type: 'turn', agent, call: this.nextCall++, view, req }),
      chooseReplacements: (view, req) =>
        this.ask({ type: 'replace', agent, call: this.nextCall++, view, req }),
      observe: (events) => this.port.postMessage({ type: 'observe', agent, events }),
      dispose: () => this.port.postMessage({ type: 'dispose', agent }),
    };
  }

  terminate(): void {
    this.port.terminate?.();
    for (const p of this.pending.values()) p.reject(new Error('AI client terminated'));
    this.pending.clear();
  }
}

let worker: AiClient | null = null;
let local: AiClient | null = null;

/** An NPC agent for a spec: tier 4 in the worker when the browser has one, else in process. */
export function createNpcAgent(spec: AiSpec): AsyncBattleAgent {
  if (spec.tier >= WORKER_MIN_TIER) {
    if (!worker) {
      const port = browserWorkerPort();
      if (port) worker = new AiClient(port);
    }
    if (worker) return worker.agent(spec);
  }
  local ??= new AiClient(inProcessPort());
  return local.agent(spec);
}
