/**
 * Town quests and route beats (track TOWNLIFE-CORE, owner direction v0.69): a town's local story
 * leads to a quest of several steps, and every route between towns carries a story beat. Built on
 * the script engine's `quest` command and staged quests, like `sideQuest` (which stays for the
 * simple one-find errand).
 *
 * A quest chain: a giver in town tells the local story and asks; the steps run in order; the
 * player goes back to the giver for the reward. Each step is one of:
 *
 * - `talk`: talk to someone (a chain of `talk` steps is a talk chain);
 * - `find`: pick up an item that appears once the step is open;
 * - `deliver`: hand an item over (the giver's `carry` item, or one found in an earlier step);
 * - `show`: show someone a Kindrel of a form, family or type from the party;
 * - `escort`: walk someone to a place: they come along when the player reaches it;
 * - `flag`: wait for a story flag (a won hall, a cleared roadblock, a beaten trainer);
 * - `battle`: beat a trainer someone points to (talking to them starts it);
 * - `catch`: catch a wild Kindrel someone points to (or, with `winCounts`, tire it out);
 * - `reach`: get to a place (an area, or a tile rectangle in it).
 *
 *   // world/scripts.ts
 *   export const NETS = questChain('tidewater', {
 *     id: 'torn-nets', title: 'The torn nets', story: 'Stiltmoor’s nets keep tearing at night.',
 *     giver: { area: 'stiltmoor', npc: 'net-mender', speaker: 'Net mender' },
 *     ask: [['Something tears our nets each night.', 'Ask the night fisher on the Flats?']],
 *     reminder: [['Any word from the night fisher?']],
 *     steps: [
 *       { kind: 'talk', area: 'glasswater-flats', npc: 'night-fisher', speaker: 'Night fisher',
 *         lines: [['Tears? A Water type with claws, I’d say.']], label: 'Ask the night fisher.' },
 *       { kind: 'show', area: 'stiltmoor', npc: 'net-mender', speaker: 'Net mender',
 *         match: { type: 'water' }, ask: [['Show me a Water type, so I know what to look for.']],
 *         notYet: [['You have no Water type with you.']], lines: [['So that is what it looks like.']],
 *         label: 'Show the net mender a Water type.' },
 *     ],
 *     returnLabel: 'Tell the net mender.', thanks: [['Thank you!']],
 *     reward: { item: 'keen-orb', qty: 2 }, after: [['The nets hold now.']],
 *   });
 *   export const TIDEWATER_QUESTS = [NETS.quest];          // the region loader reads *_QUESTS
 *   export const TIDEWATER_QUEST_FOLK = [...NETS.triggers]; // interact triggers (any *_ name)
 *   export const TIDEWATER_BEATS = [...NETS.beats];        // enterTile/enterArea triggers: *_BEATS
 *   // an area file: objects: [..., ...NETS.pickupsIn('glasswater-flats')]
 *
 * Every person a chain names gets their whole script from the chain: give them no other trigger.
 * A person in several steps (or the giver in a step) is fine: their trigger holds every branch.
 */
import type { Direction, Rect } from '../../src/contracts/area';
import type { ContentPack } from '../../src/contracts/content';
import type { RegionId } from '../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../src/contracts/story';
import { defineContent } from './define';
import { type PickupSource, pickup, pickupTaken } from './pickups';
import { type Box, type Lines, type TownTrigger, townsfolkFor } from './townsfolk';

/**
 * The game's "show a Kindrel" command (`src/game/campaign/townlife.ts`): sets `flag` to true when
 * a party Kindrel matches every given field of `match` (`form`, `family`, `type`), else false.
 */
export const SHOW_KINDREL_COMMAND = 'townlife.showKindrel';

/** The story staging commands (`src/game/world/systems/WorldSystems.ts`). */
export const STAGE_ENTER = 'stage.enter';
export const STAGE_LEAVE = 'stage.leave';
/** An escort walks behind the player, and stops (`src/game/world/systems/WorldSystems.ts`). */
export const FOLLOW_COMMAND = 'townlife.follow';
export const UNFOLLOW_COMMAND = 'townlife.unfollow';

/** What a shown Kindrel must be: every field given must match. */
export interface KindrelMatch {
  form?: string;
  family?: string;
  type?: string;
  /** Caught in this region (a region id). */
  caughtIn?: string;
}

/** A person to talk to in a step. `otherwise` is what they say when no step of theirs is open. */
interface Person {
  area: string;
  npc: string;
  speaker: string;
  otherwise?: Lines;
}

export type QuestStep =
  | (Person & { kind: 'talk'; lines: readonly Box[]; label: string })
  | { kind: 'find'; area: string; x: number; y: number; item: string; hidden?: boolean; label: string }
  | (Person & {
      kind: 'deliver';
      item: string;
      lines: readonly Box[];
      /** Said when the player does not have the item. */
      missing?: readonly Box[];
      label: string;
    })
  | (Person & {
      kind: 'show';
      match: KindrelMatch;
      /** Said first: what to show. */
      ask: readonly Box[];
      /** Said when no party Kindrel matches. */
      notYet: readonly Box[];
      /** Said when one does. */
      lines: readonly Box[];
      label: string;
    })
  | {
      kind: 'escort';
      /** Where the escorted person comes along: the player entering `rect` of `area`. */
      area: string;
      rect: Rect;
      /** The escorted person's actor id (dressed by its id) and name. */
      actor: string;
      speaker: string;
      /** Which side they walk in from (default: down). */
      from?: Direction;
      lines: readonly Box[];
      /**
       * Where they join the player: talking to this NPC (the person standing at home, best with a
       * `when` so they are gone from home while away) says `lines` and they walk behind the
       * player (`townlife.follow`). Without it they only walk in on arrival. Following is not
       * saved: after a reload they walk in on arrival all the same.
       */
      pickup?: Person & { lines: readonly Box[] };
      label: string;
    }
  | { kind: 'flag'; flag: FlagExpr; label: string }
  | {
      kind: 'reach';
      /** The place: the whole area, or a tile rectangle in it. */
      area: string;
      rect?: Rect;
      /** Said on arrival: [speaker, box]; a speaker of '' is the narrator. */
      lines?: readonly (readonly [string, Box])[];
      label: string;
    }
  | (Person & {
      kind: 'battle';
      /** The trainer to beat (a script-only trainer is fine). */
      trainer: string;
      /** Said before the battle. */
      ask: readonly Box[];
      /** Said after a win. */
      lines: readonly Box[];
      /** Said after a loss (the step stays open). */
      lost?: readonly Box[];
      format?: 'singles' | 'doubles';
      label: string;
    })
  | (Person & {
      kind: 'catch';
      /** The wild Kindrel the person sends the player after. */
      form: string;
      level?: number;
      /** Said before the battle. */
      ask: readonly Box[];
      /** Said once it is caught (or beaten, with `winCounts`). */
      lines: readonly Box[];
      /** Said when it got away (fled, beaten without `winCounts`, or a loss): the step stays open. */
      escaped: readonly Box[];
      /** Beating it also closes the step ("tire it out or catch it"). */
      winCounts?: boolean;
      label: string;
    });

export interface QuestChainSpec {
  /** Short id, unique in the region; the quest id becomes `<region>-<id>`. */
  id: string;
  title: string;
  /** The local story in one line, for the quest log. */
  story?: string;
  giver: { area: string; npc: string; speaker: string };
  /** The giver offers the quest only once this holds; `before` is what they say until then. */
  offerWhen?: FlagExpr;
  before?: readonly Box[];
  ask: readonly Box[];
  /** An item the giver hands over with the ask (for a `deliver` step). */
  carry?: { item: string; qty?: number };
  reminder: readonly Box[];
  steps: readonly QuestStep[];
  /** The quest log's line for the walk back to the giver. */
  returnLabel: string;
  thanks: readonly Box[];
  reward?: { item: string; qty?: number };
  after: readonly Box[];
}

/** A chain's definition: the engine's `QuestDef` shape plus what the quest log shows. */
export interface QuestChainDef {
  id: string;
  region: RegionId;
  side: true;
  title: string;
  story?: string;
  giver: { area: string; npc: string; speaker: string };
  stages: readonly { label: string; objective: { flag: FlagExpr } }[];
}

/** An `enterTile` or `enterArea` trigger (export it in a `*_BEATS` array). */
export type BeatTrigger =
  | {
      id: string;
      on: 'enterTile';
      areaId: string;
      rect: Rect;
      region: RegionId;
      when?: FlagExpr;
      once?: boolean;
      script: readonly EventCmd[];
    }
  | {
      id: string;
      on: 'enterArea';
      areaId: string;
      region: RegionId;
      when?: FlagExpr;
      once?: boolean;
      script: readonly EventCmd[];
    };

export interface QuestChain {
  quest: QuestChainDef;
  /** Interact triggers: the giver and everyone a step names. */
  triggers: TownTrigger[];
  /** Escort arrivals (`enterTile`), for a `*_BEATS` export. */
  beats: BeatTrigger[];
  /** Every find's pickup, with its area. */
  pickups: readonly { area: string; pickup: PickupSource }[];
  /** The finds lying in one area, for that area's `objects`. */
  pickupsIn(area: string): PickupSource[];
  flags: { started: string; steps: readonly string[]; done: string };
}

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
const all = (...xs: readonly FlagExpr[]): FlagExpr => xs.map((x) => `(${x})`).join(' && ');

/** The object id of a chain's find. */
export const questFindId = (questId: string, step: number): string => `quest-${questId}-${step}`;

/** Builds a quest chain: its definition, the triggers of everyone in it, its beats and finds. */
export function questChain(region: RegionId, q: QuestChainSpec): QuestChain {
  if (q.steps.length === 0) throw new Error(`questChain ${q.id}: give at least one step`);
  const questId = `${region}-${q.id}`;
  const base = `${region}-quest-${q.id}`;
  const started = `${base}-started`;
  const done = `${base}-done`;
  const pickups: { area: string; pickup: PickupSource }[] = [];
  const beats: BeatTrigger[] = [];

  // Each step's done flag, and the condition under which it is the open step.
  const stepFlags: string[] = [];
  const open: FlagExpr[] = [];
  q.steps.forEach((s, i) => {
    const prev = i === 0 ? started : (stepFlags[i - 1] as string);
    open.push(all(prev, `!(${s.kind === 'flag' ? s.flag : `${base}-step-${i}`})`));
    if (s.kind === 'find') {
      const p = pickup(s.x, s.y, s.item, {
        id: questFindId(q.id, i),
        when: all(prev),
        ...(s.hidden ? { hidden: true } : {}),
      });
      pickups.push({ area: s.area, pickup: p });
      stepFlags.push(pickupTaken(s.area, p.id));
      open[i] = all(prev, `!${pickupTaken(s.area, p.id)}`);
    } else if (s.kind === 'flag') stepFlags.push(`(${s.flag})`);
    else stepFlags.push(`${base}-step-${i}`);
  });
  const allSteps = stepFlags[stepFlags.length - 1] as string;

  // Branches per person: [condition, script] in the order they are tried.
  const people = new Map<
    string,
    { area: string; npc: string; speaker: string; otherwise?: Lines; branches: [FlagExpr, EventCmd[]][] }
  >();
  const person = (p: Person) => {
    const key = `${p.area}/${p.npc}`;
    let e = people.get(key);
    if (!e) {
      e = { area: p.area, npc: p.npc, speaker: p.speaker, branches: [] };
      people.set(key, e);
    }
    if (p.otherwise !== undefined) e.otherwise = p.otherwise;
    return e;
  };

  q.steps.forEach((s, i) => {
    const flag = stepFlags[i] as string;
    const when = open[i] as FlagExpr;
    switch (s.kind) {
      case 'talk':
        person(s).branches.push([when, [...sayAll(s.speaker, s.lines), { cmd: 'setFlag', flag }]]);
        break;
      case 'deliver':
        person(s).branches.push([
          when,
          [
            {
              cmd: 'take',
              item: s.item,
              count: 1,
              else: sayAll(s.speaker, s.missing ?? [['You do not have it with you yet.']]),
            },
            ...sayAll(s.speaker, s.lines),
            { cmd: 'setFlag', flag },
          ],
        ]);
        break;
      case 'show': {
        const shown = `${base}-step-${i}-shown`;
        person(s).branches.push([
          when,
          [
            ...sayAll(s.speaker, s.ask),
            { cmd: SHOW_KINDREL_COMMAND, match: { ...s.match }, flag: shown },
            ifCmd(
              shown,
              [...sayAll(s.speaker, s.lines), { cmd: 'setFlag', flag }],
              sayAll(s.speaker, s.notYet),
            ),
          ],
        ]);
        break;
      }
      case 'escort':
        if (s.pickup)
          person(s.pickup).branches.push([
            when,
            [...sayAll(s.pickup.speaker, s.pickup.lines), { cmd: FOLLOW_COMMAND, actor: s.actor }],
          ]);
        beats.push({
          id: `${base}-escort-${i}`,
          on: 'enterTile',
          areaId: s.area,
          rect: s.rect,
          region,
          when,
          script: [
            { cmd: UNFOLLOW_COMMAND },
            { cmd: STAGE_ENTER, actor: s.actor, from: s.from ?? 'down', steps: s.pickup ? 1 : 3 },
            ...sayAll(s.speaker, s.lines),
            { cmd: STAGE_LEAVE, actor: s.actor, steps: 3 },
            { cmd: 'setFlag', flag },
          ],
        });
        break;
      case 'battle': {
        const lost = sayAll(s.speaker, s.lost ?? [['Rest up and come back. It will keep.']]);
        person(s).branches.push([
          when,
          [
            ...sayAll(s.speaker, s.ask),
            {
              cmd: 'battle',
              trainer: s.trainer,
              format: s.format ?? 'singles',
              win: [...sayAll(s.speaker, s.lines), { cmd: 'setFlag', flag }],
              lose: lost,
            },
          ],
        ]);
        break;
      }
      case 'catch': {
        const got = [...sayAll(s.speaker, s.lines), { cmd: 'setFlag', flag }];
        const away = sayAll(s.speaker, s.escaped);
        person(s).branches.push([
          when,
          [
            ...sayAll(s.speaker, s.ask),
            {
              cmd: 'wildBattle',
              form: s.form,
              ...(s.level !== undefined ? { level: s.level } : {}),
              caught: got,
              win: s.winCounts ? got : away,
              fled: away,
              lose: away,
            },
          ],
        ]);
        break;
      }
      case 'reach': {
        const lines = (s.lines ?? []).map(
          ([sp, box]): EventCmd => (sp ? say(sp, box) : { cmd: 'say', lines: [...box] }),
        );
        const common = {
          id: `${base}-reach-${i}`,
          areaId: s.area,
          region,
          when,
          script: [...lines, { cmd: 'setFlag', flag }],
        };
        beats.push(s.rect ? { ...common, on: 'enterTile', rect: s.rect } : { ...common, on: 'enterArea' });
        break;
      }
      case 'find':
      case 'flag':
        break;
    }
  });

  const g = q.giver;
  const reminder = sayAll(g.speaker, q.reminder);
  const reward: EventCmd[] = [
    ...sayAll(g.speaker, q.thanks),
    ...(q.reward ? [{ cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 }] : []),
    { cmd: 'setFlag', flag: done },
    ...sayAll(g.speaker, q.after),
  ];
  const offer: EventCmd[] = [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, q.ask),
    ...(q.carry ? [{ cmd: 'give', item: q.carry.item, count: q.carry.qty ?? 1 }] : []),
    { cmd: 'setFlag', flag: started },
    { cmd: 'quest', quest: questId, start: true },
  ];
  const giverEntry = person({ ...g });
  const stepBranches = giverEntry.branches;
  const offered = q.offerWhen
    ? [ifCmd(q.offerWhen, offer, sayAll(g.speaker, q.before ?? q.reminder))]
    : offer;

  const T = townsfolkFor(region);
  const chainOf = (branches: readonly [FlagExpr, EventCmd[]][], last: EventCmd[]): EventCmd[] =>
    branches.reduceRight<EventCmd[]>((rest, [when, then]) => [ifCmd(when, then, rest)], last);

  const triggers: TownTrigger[] = [];
  for (const e of people.values()) {
    const isGiver = e.area === g.area && e.npc === g.npc;
    const fallback = (): EventCmd[] =>
      e.otherwise !== undefined
        ? (T.folk(e.area, e.npc, e.speaker, e.otherwise).script as EventCmd[])
        : [say(e.speaker, ['Hello there.'])];
    const script = isGiver
      ? [
          ifCmd(done, sayAll(g.speaker, q.after), [
            ifCmd(allSteps, reward, chainOf(stepBranches, [ifCmd(started, reminder, offered)])),
          ]),
        ]
      : chainOf(e.branches, fallback());
    triggers.push({
      id: `${e.area}-${e.npc}`,
      on: 'interact',
      areaId: e.area,
      target: e.npc,
      region,
      role: 'townsfolk',
      script,
    });
  }

  return {
    quest: {
      id: questId,
      region,
      side: true,
      title: q.title,
      ...(q.story ? { story: q.story } : {}),
      giver: { ...g },
      stages: [
        ...q.steps.map((s, i) => ({ label: s.label, objective: { flag: stepFlags[i] as FlagExpr } })),
        { label: q.returnLabel, objective: { flag: done } },
      ],
    },
    triggers,
    beats,
    pickups,
    pickupsIn: (area) => pickups.filter((p) => p.area === area).map((p) => p.pickup),
    flags: { started, steps: stepFlags, done },
  };
}

// ---- Route beats ----------------------------------------------------------------------------

export interface RouteBeatSpec {
  /** Short id, unique in the region; the trigger id becomes `<region>-beat-<id>`. */
  id: string;
  area: string;
  /** A tile rectangle; without it the beat plays on entering the area. */
  rect?: Rect;
  /** Plays only while this holds (e.g. a story flag, `!` of the beat's own `sets`). */
  when?: FlagExpr;
  /** Plays once (default true). */
  once?: boolean;
  /** Someone walks in for it (dressed by the actor id), and walks off after. */
  actor?: { id: string; from?: Direction };
  /** What is said, in order: [speaker, box]. A speaker of '' is the narrator. */
  lines: readonly (readonly [string, Box])[];
  /** Flags the beat sets once it has played (e.g. to open a quest or clear a roadblock). */
  sets?: readonly string[];
  /** Extra commands after the lines (a `give`, a `quest` start…). */
  then?: readonly EventCmd[];
  /**
   * A battle after the lines (a rival at a route exit, a faction patrol). The beat plays until it
   * is won: a loss plays `lost` and the beat comes back on the next visit; `sets` and `then` run
   * after the win.
   */
  battle?: { trainer: string; format?: 'singles' | 'doubles'; lost?: readonly (readonly [string, Box])[] };
}

/** A story beat on a route: a meeting, an event, something to learn (export it in `*_BEATS`). */
export function routeBeat(region: RegionId, b: RouteBeatSpec): BeatTrigger {
  const lines = b.lines.map(
    ([speaker, box]): EventCmd => (speaker ? say(speaker, box) : { cmd: 'say', lines: [...box] }),
  );
  const id = `${region}-beat-${b.id}`;
  const won = `${id}-won`;
  const after: EventCmd[] = [
    ...(b.sets ?? []).map((flag): EventCmd => ({ cmd: 'setFlag', flag })),
    ...(b.then ?? []),
  ];
  const fight: EventCmd[] = b.battle
    ? [
        {
          cmd: 'battle',
          trainer: b.battle.trainer,
          format: b.battle.format ?? 'singles',
          win: [{ cmd: 'setFlag', flag: won }, ...after],
          lose: (b.battle.lost ?? []).map(
            ([sp, box]): EventCmd => (sp ? say(sp, box) : { cmd: 'say', lines: [...box] }),
          ),
        },
      ]
    : after;
  const script: EventCmd[] = [
    ...(b.actor ? [{ cmd: STAGE_ENTER, actor: b.actor.id, from: b.actor.from ?? 'left', steps: 3 }] : []),
    ...lines,
    ...(b.actor ? [{ cmd: STAGE_LEAVE, actor: b.actor.id, steps: 3 }] : []),
    ...fight,
  ];
  const guard = b.battle ? (b.when !== undefined ? `(${b.when}) && !${won}` : `!${won}`) : b.when;
  const common = {
    id,
    areaId: b.area,
    region,
    ...(guard !== undefined ? { when: guard } : {}),
    // A battle beat comes back after a loss; its own won flag ends it.
    once: b.battle ? false : (b.once ?? true),
    script,
  };
  return b.rect ? { ...common, on: 'enterTile', rect: b.rect } : { ...common, on: 'enterArea' };
}

export interface RoadblockSpec {
  /** Short id, unique in the region; the trigger id becomes `<region>-block-<id>`. */
  id: string;
  area: string;
  /** The tiles the player may not pass yet. */
  rect: Rect;
  /** The story flag that clears the way. */
  until: FlagExpr;
  /** Who or what says why (a speaker of '' is the narrator). */
  speaker: string;
  lines: readonly Box[];
  /** The step back the player takes off the blocked tiles. */
  back: Direction;
}

/**
 * A roadblock cleared by the story: until `until` holds, stepping onto `rect` plays the lines
 * and steps the player back. Put something there the player can see (a fallen tree prop, a
 * guard, a flooded ford): an NPC object, or a sign that says why.
 */
export function roadblock(region: RegionId, r: RoadblockSpec): BeatTrigger {
  return {
    id: `${region}-block-${r.id}`,
    on: 'enterTile',
    areaId: r.area,
    rect: r.rect,
    region,
    when: `!(${r.until})`,
    script: [
      ...r.lines.map((box): EventCmd => (r.speaker ? say(r.speaker, box) : { cmd: 'say', lines: [...box] })),
      { cmd: 'moveActor', actor: 'player', path: [r.back] },
    ],
  };
}

// ---- Quest items ----------------------------------------------------------------------------

/** One keepsake: a key item a quest sends the player to find or deliver. */
export interface KeepsakeSpec {
  /** Item id, unique in the whole game: start it with the region's id (`tidewater-torn-mesh`). */
  id: string;
  name: string;
  description: string;
}

/**
 * A region's own quest keepsakes (track TOWNLIFE-CORE): key items, kept, never used up, doing
 * nothing in battle, the quest taking them back. Export the pack from any module in the region's
 * folder that the content registry reads (e.g. `world/keepsakes.ts`; not `*.area.ts`, not a test)
 * and the registry picks it up; no edit to `content/items` is needed.
 *
 *   export const TIDEWATER_KEEPSAKES = keepsakes('tidewater', [
 *     { id: 'tidewater-torn-mesh', name: 'Torn Mesh', description: 'A ragged bit of net…' },
 *   ]);
 */
export function keepsakes(region: RegionId, entries: readonly KeepsakeSpec[]): ContentPack<'item'> {
  for (const e of entries)
    if (!e.id.startsWith(`${region}-`))
      throw new Error(`keepsakes: "${e.id}" must start with "${region}-" (item ids are game-wide)`);
  return defineContent(
    'item',
    {
      method: 'hand-written',
      author: 'assistant',
      brief: `planning/townlife-${region}/STATUS.md; content/_lib/quests.ts`,
      briefVersion: 1,
      reviewedBatch: 'unreviewed',
      date: '2026-12-09',
    },
    entries.map((e) => ({
      id: e.id,
      name: e.name,
      kind: 'key' as const,
      description: e.description,
      effects: [],
      consumable: false,
    })),
  );
}
