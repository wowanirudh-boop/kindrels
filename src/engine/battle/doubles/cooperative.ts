/**
 * Cooperative sides (combat draft §3.7 "Controllers"): two trainers on one side, each
 * choosing for the slot its `controllerId` names. The engine still sees one agent per side;
 * this composes the controllers' agents into it. Each controller sees the side's view and is
 * asked only for its own slots; each draws from its own stream forked from the side's.
 */
import type { BattleAgent, ControllerId, SideView, SlotIndex, TurnCommand } from '../../../contracts/battle';
import type { Rng } from '../../../contracts/rng';

export class ControllerError extends Error {
  override name = 'ControllerError';
}

/** Groups slots by the controller that owns them, in slot order. */
function bySlotOwner(slots: readonly SlotIndex[], controllers: readonly ControllerId[]) {
  const groups = new Map<ControllerId, SlotIndex[]>();
  for (const slot of slots) {
    const id = controllers[slot] ?? controllers[0];
    if (id === undefined) throw new ControllerError('a side needs at least one controller');
    const list = groups.get(id) ?? [];
    list.push(slot);
    groups.set(id, list);
  }
  return groups;
}

/**
 * One side agent from per-controller agents. `controllers[slot]` names who chooses for a
 * slot (a single entry controls every slot); `agents` must contain each named controller.
 */
export function cooperativeAgent(
  id: string,
  controllers: readonly ControllerId[],
  agents: readonly BattleAgent[],
): BattleAgent {
  const byId = new Map(agents.map((a) => [a.id, a]));
  for (const c of controllers) if (!byId.has(c)) throw new ControllerError(`no agent for controller "${c}"`);
  const streams = new Map<ControllerId, Rng>();
  const streamFor = (c: ControllerId, side: Rng) => {
    let r = streams.get(c);
    if (!r) {
      r = side.fork(`controller:${c}`);
      streams.set(c, r);
    }
    return r;
  };
  const agentFor = (c: ControllerId) => byId.get(c) as BattleAgent;
  /**
   * The view a controller sees: on a side with roster owners, its bench holds only its own
   * Kindrels, so it can only switch in or replace with them (the engine checks it too).
   */
  const viewFor = (view: SideView, c: ControllerId): SideView => {
    const owner = controllers.indexOf(c);
    if (!view.own.bench.some((b) => b.owner !== undefined)) return view;
    return { ...view, own: { ...view.own, bench: view.own.bench.filter((b) => b.owner === owner) } };
  };
  return {
    id,
    chooseTurn(view, req, rng) {
      const out: TurnCommand = { actions: [] };
      for (const [c, slots] of bySlotOwner(req.slots, controllers)) {
        const cmd = agentFor(c).chooseTurn(viewFor(view, c), { ...req, slots }, streamFor(c, rng));
        out.actions.push(...cmd.actions);
        if (cmd.call && !out.call) out.call = cmd.call;
      }
      return out;
    },
    chooseReplacements(view, req, rng) {
      const picks = new Map<SlotIndex, number>();
      for (const [c, slots] of bySlotOwner(req.slots, controllers)) {
        const chosen = agentFor(c).chooseReplacements(viewFor(view, c), { ...req, slots }, streamFor(c, rng));
        slots.forEach((slot, i) => {
          picks.set(slot, chosen[i] as number);
        });
      }
      return req.slots.map((slot) => picks.get(slot) as number);
    },
    observe(events) {
      for (const a of new Set(controllers.map(agentFor))) a.observe?.(events);
    },
  };
}
