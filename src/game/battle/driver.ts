/**
 * Plays the synchronous battle engine one player decision at a time.
 *
 * The engine (`simulateBattle`) runs a battle to the end and asks the agents synchronously, but
 * the player answers through the UI, later. The engine is deterministic for a seed and a list of
 * answers, so the driver replays the battle from the start with the answers given so far; the
 * player's agent suspends the run when it is asked something new. Battles are short (tens of
 * turns), so a replay per decision costs a few milliseconds.
 *
 * The events the player has not seen yet are delivered with each prompt:
 * - a turn prompt comes after the engine's `observe` of the previous turn, so every event before
 *   it is known;
 * - a replacement is asked mid-turn, before `observe`. The driver runs two probe battles with two
 *   different picks and keeps the events they share: everything before the player's own switch-in.
 *   A forced pick (one legal option) is answered without asking.
 *
 * Contract proposal (reported): a resumable engine entry point (a generator or a step API) would
 * make this replay unnecessary; the driver's interface stays the same.
 */
import type {
  BattleAgent,
  BattleData,
  BattleEvent,
  BattleResult,
  BattleSetup,
  ReplacementRequest,
  SideView,
  SwitchOfferRequest,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import type { CreateRng } from '../../contracts/rng';
import { replacementOptions, simulateBattle } from '../../engine/battle/core';
import { cooperativeAgent } from '../../engine/battle/doubles';
import type { BattleFeatureOptions } from '../../engine/battle/features';

export type Prompt =
  | { kind: 'turn'; view: SideView; req: TurnRequest }
  | { kind: 'replace'; view: SideView; req: ReplacementRequest }
  /** The switch offer (v0.64): switch for free before the foe's next Kindrel lands? */
  | { kind: 'offer'; view: SideView; req: SwitchOfferRequest }
  | { kind: 'end'; result: BattleResult };

export interface Step {
  /** Events the player has not seen yet, in order. */
  events: BattleEvent[];
  prompt: Prompt;
}

type Answer =
  | { kind: 'turn'; cmd: TurnCommand }
  | { kind: 'replace'; picks: number[] }
  | { kind: 'offer'; pick: number | null };

export interface DriverOptions {
  createRng: CreateRng;
  features?: BattleFeatureOptions;
  /** The foe's agent; a fresh one per replay (agents keep memory). */
  foe: () => BattleAgent;
  /**
   * A cooperative battle's partner on side 0 (track ENDGAME): a fresh agent per replay. The
   * player is then asked only for the slots its controller owns (`SideSetup.controllers`).
   */
  ally?: () => BattleAgent;
  /** The player's agent id (the setup's controller). */
  playerId?: string;
  /** Ask the switch offer (default true); off, the driver keeps going without asking. */
  switchOffer?: boolean;
}

class Suspend {
  constructor(readonly prompt: Prompt) {}
}
class ProbeDone {}

interface RunOutcome {
  events: BattleEvent[];
  prompt: Prompt;
}

/** The replaying driver. Side 0 is the player. */
export class BattleDriver {
  private readonly answers: Answer[] = [];
  private shown = 0;
  private current: Step | null = null;

  constructor(
    readonly setup: BattleSetup,
    readonly data: BattleData,
    private readonly o: DriverOptions,
  ) {}

  /** All answers given so far (for tests and replays). */
  log(): readonly Answer[] {
    return this.answers;
  }

  /** The current prompt and the events before it that were not shown yet. */
  start(): Step {
    return this.advance();
  }

  /** The step last returned. */
  step(): Step | null {
    return this.current;
  }

  answerTurn(cmd: TurnCommand): Step {
    return this.answer({ kind: 'turn', cmd });
  }

  answerReplace(picks: number[]): Step {
    return this.answer({ kind: 'replace', picks });
  }

  /** The switch offer's answer: a roster index, or null to keep going. */
  answerOffer(pick: number | null): Step {
    return this.answer({ kind: 'offer', pick });
  }

  private answer(a: Answer): Step {
    const p = this.current?.prompt;
    if (!p || p.kind !== a.kind) throw new Error(`the battle is not waiting for a ${a.kind} answer`);
    this.answers.push(a);
    try {
      return this.advance();
    } catch (e) {
      // An illegal answer: forget it, so the battle stays at the same prompt.
      this.answers.pop();
      throw e;
    }
  }

  private advance(): Step {
    for (;;) {
      const out = this.run(this.answers, null);
      if (out.prompt.kind === 'replace') {
        const opts = replacementOptions(out.prompt.view);
        const n = out.prompt.req.slots.length;
        if (opts.length <= n) {
          // Forced: nothing to choose.
          this.answers.push({ kind: 'replace', picks: opts.slice(0, n) });
          continue;
        }
        const events = this.sharedPrefix(opts, n);
        return this.deliver(events, out.prompt);
      }
      if (out.prompt.kind === 'offer') {
        // Asked mid-turn, like a replacement: the events before it are those that keeping
        // going and switching share.
        const first = replacementOptions(out.prompt.view)[0] as number;
        const a = this.run([...this.answers, { kind: 'offer', pick: null }], 'probe');
        const b = this.run([...this.answers, { kind: 'offer', pick: first }], 'probe');
        return this.deliver(commonPrefix(a.events, b.events), out.prompt);
      }
      return this.deliver(out.events, out.prompt);
    }
  }

  private deliver(events: BattleEvent[], prompt: Prompt): Step {
    const fresh = events.slice(this.shown);
    this.shown = Math.max(this.shown, events.length);
    this.current = { events: fresh, prompt };
    return this.current;
  }

  /** The events two different replacement picks share: everything before the player's switch-in. */
  private sharedPrefix(opts: number[], n: number): BattleEvent[] {
    const a = this.run([...this.answers, { kind: 'replace', picks: opts.slice(0, n) }], 'probe');
    const b = this.run([...this.answers, { kind: 'replace', picks: opts.slice(1, n + 1) }], 'probe');
    return commonPrefix(a.events, b.events);
  }

  /**
   * Replays the battle with `answers`. Out of answers, a normal run suspends at the next question;
   * a probe answers further replacements with the first options and stops at the next turn.
   */
  private run(answers: readonly Answer[], mode: 'probe' | null): RunOutcome {
    let next = 0;
    const seen: BattleEvent[] = [];
    const take = <K extends Answer['kind']>(kind: K): Extract<Answer, { kind: K }> | null => {
      const a = answers[next];
      if (!a) return null;
      if (a.kind !== kind) throw new Error(`replay out of step: expected ${kind}, have ${a.kind}`);
      next++;
      return a as Extract<Answer, { kind: K }>;
    };
    const player: BattleAgent = {
      id: this.o.playerId ?? 'player',
      chooseTurn(view, req) {
        const a = take('turn');
        if (a) return a.cmd;
        if (mode === 'probe') throw new ProbeDone();
        throw new Suspend({ kind: 'turn', view, req });
      },
      chooseReplacements(view, req) {
        const a = take('replace');
        if (a) return a.picks;
        if (mode === 'probe') return replacementOptions(view).slice(0, req.slots.length);
        throw new Suspend({ kind: 'replace', view, req });
      },
      observe(events) {
        seen.push(...events);
      },
    };
    if (this.o.switchOffer !== false)
      player.chooseSwitchOffer = (view, req) => {
        const a = take('offer');
        if (a) return a.pick;
        if (mode === 'probe') return null;
        throw new Suspend({ kind: 'offer', view, req });
      };
    try {
      const side0 = this.o.ally
        ? cooperativeAgent(player.id, this.setup.sides[0].controllers, [player, this.o.ally()])
        : player;
      const sim = simulateBattle(this.setup, [side0, this.o.foe()], this.data, {
        createRng: this.o.createRng,
        ...(this.o.features ? { features: this.o.features } : {}),
      });
      return { events: sim.events, prompt: { kind: 'end', result: sim.result } };
    } catch (e) {
      if (e instanceof Suspend) return { events: seen, prompt: e.prompt };
      if (e instanceof ProbeDone) return { events: seen, prompt: { kind: 'end', result: null as never } };
      throw e;
    }
  }
}

function commonPrefix(a: readonly BattleEvent[], b: readonly BattleEvent[]): BattleEvent[] {
  const len = Math.min(a.length, b.length);
  let i = 0;
  while (i < len && JSON.stringify(a[i]) === JSON.stringify(b[i])) i++;
  return a.slice(0, i);
}
