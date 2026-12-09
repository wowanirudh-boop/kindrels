/**
 * Town services and townsfolk as interact triggers (track TOWNS): the healer, the shop clerk and
 * the people who live in a district, in the shape of the script engine's `interact` trigger.
 * A region's `world/scripts.ts` exports an array of these and the region loader picks it up
 * (`src/game/campaign/regions.ts`). Content may import only contracts, so the healer's command
 * name is written here and a test checks it against the game's (`HEAL_COMMAND`).
 */
import type { RegionId } from '../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../src/contracts/story';
import { mendingHouseId, SERVICE_NPCS, serviceFolkIds, storeId } from './services';

/** The game's heal command (registered by the playable game): full HP, no status, whole party. */
export const TOWN_HEAL_COMMAND = 'slice.heal';
/** The mending house coach's training (track ECON): `src/game/campaign/training.ts`. */
export const TOWN_TRAIN_COMMAND = 'campaign.train';
/** The coach's speaker name and greeting. */
export const COACH_SPEAKER = 'Coach';
export const COACH_GREETING: Box = [
  'I coach moves. A few drills can take a move to mastery rank 2.',
  'Past that, only real battles teach.',
];
/**
 * The game's combo workshop command (track gap-combos; GDD §15: the player creates and names
 * combos at a facility): the coach in every mending house opens it.
 */
export const COMBO_WORKSHOP_COMMAND = 'slice.comboWorkshop';
/** The coach asks what to work on: move training (track ECON) or combos (track gap-combos). */
export const COACH_ASK_LINE = 'What shall we work on?';
export const COACH_OPTIONS = ['Train moves', 'Build combos', 'Not now'] as const;

/** An `interact` trigger, the shape `content/hub/world/scripts.ts` uses. */
export interface TownTrigger {
  id: string;
  on: 'interact';
  areaId: string;
  /** The NPC object's id in the area. */
  target: string;
  region: RegionId;
  /** What the NPC is, so checks can find the services. */
  role: 'healer' | 'shop' | 'townsfolk' | 'coach';
  script: readonly EventCmd[];
}

/**
 * What every mending house healer says after a heal (owner direction v0.62; the earlier game's
 * nurse said the same): the player learns where a lost battle leaves them.
 */
export const WAKE_HERE_BOX: Box = ['If a battle ever goes badly,', 'you will wake up here, rested.'];

/** What the healer says to a player who wakes up in the mending house after a lost battle. */
export const WOKE_HERE_BOX: Box = [
  'There you are. Your team is rested.',
  'You can always wake up safe here.',
];

/**
 * Set once the player has met a region's mending house healer (track NEWGAME): the region's
 * first healer greets them by name (`{player}`, the dialogue token) before the house's own
 * greeting. The flag is the region's own, as region people read only their region's flags.
 */
export const healerMetFlag = (region: RegionId | string): string => `${region}-healer-met`;
/** The first healer's greeting by name. */
export const FIRST_HEALER_BOX: readonly string[] = ['Oh, a new face! Welcome, {player}.'];
/**
 * Set once a region's healer has said where a lost battle leaves the player (`WAKE_HERE_BOX`;
 * FIX-DIALOGUE, blind speedruns: a repeat heal was three or four boxes every time). Later heals
 * in the region say the house's greeting and farewell only.
 */
export const healerWakeToldFlag = (region: RegionId | string): string => `${region}-healer-wake-told`;

/** One dialogue box: 1–3 lines. */
export type Box = readonly string[];

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });

/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

/** Says the boxes in order. */
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));

/**
 * A line that changes with the story: `after` once `flag` holds, `before` until then. `flag` is
 * one of the region's own story flags (its `spine.ts`).
 */
export interface StoryLine {
  flag: FlagExpr;
  before: readonly Box[];
  after: readonly Box[];
}

/**
 * One step of a reacting NPC (track NPC-CORE): the boxes it says once `flag` holds. A step with
 * no `flag` is the default and comes first. `emote` shows a mark over the NPC (such as "!")
 * before it speaks; `act` runs staged commands (`walk`, `face`, `emote`) before the boxes.
 */
export interface ReactStep {
  flag?: FlagExpr;
  lines: readonly Box[];
  emote?: string;
  act?: readonly EventCmd[];
}

/**
 * An ordered list of steps: the LAST step whose flag holds wins, so list them in story order
 * (default first, then e.g. a story flag, a crest flag `hallWon(id)`, a quest flag). Built
 * with `react(...)`.
 */
export interface Reacting {
  readonly react: readonly ReactStep[];
}

/** Ordered reactions (the last matching step wins); the first step is the default. */
export function react(...steps: readonly ReactStep[]): Reacting {
  if (steps.length === 0) throw new Error('react: give at least one step');
  steps.slice(1).forEach((st, i) => {
    if (st.flag === undefined)
      throw new Error(`react: step ${i + 2} needs a flag (only the first is the default)`);
  });
  return { react: steps };
}

/** What a person says: boxes, a two-state `StoryLine`, or ordered `react(...)` steps. */
export type Lines = readonly Box[] | StoryLine | Reacting;

/** The flag a won hall sets (`hall-<id>-won`, as the game's `hallWonFlag`). */
export const hallWon = (hallId: string): FlagExpr => `hall-${hallId}-won`;
/** The flag a beaten trainer sets (`trainer-<id>-defeated`, as the game's travel system). */
export const trainerBeaten = (trainerId: string): FlagExpr => `trainer-${trainerId}-defeated`;

/** Staged moments for folk scripts: an emote over an actor ("!", "?", "…", "♪"). */
export const emote = (actor: string, mark = '!'): EventCmd => ({ cmd: 'emote', actor, emote: mark });
/** Walks an actor (an NPC id, or 'player') along a path of directions. */
export const walk = (actor: string, path: readonly Direction[]): EventCmd => ({
  cmd: 'moveActor',
  actor,
  path: [...path],
});
/** Turns an actor. */
export const face = (actor: string, dir: Direction): EventCmd => ({ cmd: 'face', actor, dir });

type Direction = 'up' | 'down' | 'left' | 'right';

function stepScript(speaker: string, actor: string, st: ReactStep): EventCmd[] {
  return [...(st.emote ? [emote(actor, st.emote)] : []), ...(st.act ?? []), ...sayAll(speaker, st.lines)];
}

function linesScript(speaker: string, lines: Lines, actor = ''): EventCmd[] {
  if (Array.isArray(lines)) return sayAll(speaker, lines as readonly Box[]);
  if ('react' in lines) {
    const steps = (lines as Reacting).react;
    const [first, ...rest] = steps as [ReactStep, ...ReactStep[]];
    // The last step that holds wins: test the last first, each `else` falling back a step.
    let out = stepScript(speaker, actor, first);
    for (const st of rest) out = [ifCmd(st.flag as FlagExpr, stepScript(speaker, actor, st), out)];
    return out;
  }
  const s = lines as StoryLine;
  // Shorthand `then`, as the story scripts build an `if` (a `then:` key reads as a thenable).
  const then = sayAll(speaker, s.after);
  return [{ cmd: 'if', when: s.flag, then, else: sayAll(speaker, s.before) }];
}

/** A gift (track NPC-CORE): what the NPC says before and after it hands the item over once. */
export interface GiftSpec {
  before: Lines;
  item: string;
  qty?: number;
  /** Said right after the gift, and every time after. */
  after: Lines;
  /** The flag that marks the gift given; default `<region>-gift-<area>-<npc>`. */
  flag?: string;
  /** Only gives while this holds (e.g. a crest); otherwise says `before` alone. */
  when?: FlagExpr;
}

/** The flag a gift NPC sets once it has given its item. */
export const giftFlag = (region: RegionId, areaId: string, target: string): string =>
  `${region}-gift-${areaId}-${target}`;

/** Builds a region's town triggers. */
export function townsfolkFor(region: RegionId) {
  const folkTrigger = (areaId: string, target: string, speaker: string, lines: Lines): TownTrigger => ({
    id: `${areaId}-${target}`,
    on: 'interact',
    areaId,
    target,
    region,
    role: 'townsfolk',
    script: linesScript(speaker, lines, target),
  });
  return {
    /** The district's healer: a greeting, a full heal, and the district becomes the respawn point. */
    healer(areaId: string, target: string, speaker: string, greeting: Box, farewell: Box): TownTrigger {
      return {
        id: `${areaId}-${target}`,
        on: 'interact',
        areaId,
        target,
        region,
        role: 'healer',
        script: [
          say(speaker, greeting),
          { cmd: TOWN_HEAL_COMMAND },
          { cmd: 'setRespawn', area: areaId },
          say(speaker, farewell),
        ],
      };
    },
    /** The district's shop: what the counter sells, then the shop (shop id: the area id). */
    shop(areaId: string, target: string, speaker: string, lines: Lines): TownTrigger {
      return {
        id: `${areaId}-${target}`,
        on: 'interact',
        areaId,
        target,
        region,
        role: 'shop',
        script: [...linesScript(speaker, lines), { cmd: 'shop', shop: areaId }],
      };
    },
    /**
     * The people inside a town's mending house (`content/_lib/services.ts`): the healer at the
     * counter, who rests the team and makes this house the respawn point, and up to two
     * visitors with tips. Speakers default to "Healer" and "Visitor" / "Resident".
     */
    mendingHouse(
      town: string,
      o: {
        greeting: Box;
        farewell: Box;
        healer?: string;
        folk?: readonly { speaker: string; lines: Lines }[];
      },
    ): TownTrigger[] {
      const areaId = mendingHouseId(town);
      const speaker = o.healer ?? 'Healer';
      // Shorthand `then` (a `then:` key reads as a thenable): nothing once the region's healer is met.
      const then: EventCmd[] = [];
      const wakeTold: EventCmd[] = [
        say(speaker, WAKE_HERE_BOX),
        { cmd: 'setFlag', flag: healerWakeToldFlag(region) },
      ];
      const healer: TownTrigger = {
        id: `${areaId}-${SERVICE_NPCS.healer}`,
        on: 'interact',
        areaId,
        target: SERVICE_NPCS.healer,
        region,
        role: 'healer',
        script: [
          {
            cmd: 'if',
            when: healerMetFlag(region),
            then,
            else: [say(speaker, FIRST_HEALER_BOX), { cmd: 'setFlag', flag: healerMetFlag(region) }],
          },
          say(speaker, o.greeting),
          { cmd: TOWN_HEAL_COMMAND },
          { cmd: 'setRespawn', area: areaId },
          say(speaker, o.farewell),
          ifCmd(healerWakeToldFlag(region), [], wakeTold),
        ],
      };
      // One trigger per visitor line; past the two fixed ids they are `visitor-3`… (a plan with
      // that many visitor spots, `content/_lib/interiors.ts`).
      const folk = o.folk ?? [];
      const careIds = serviceFolkIds('care', folk.length);
      const coach: TownTrigger = {
        id: `${areaId}-${SERVICE_NPCS.coach}`,
        on: 'interact',
        areaId,
        target: SERVICE_NPCS.coach,
        region,
        role: 'coach',
        // One coach for both services: move training (track ECON), then the combo workshop.
        script: [
          say(COACH_SPEAKER, COACH_GREETING),
          {
            cmd: 'choose',
            speaker: COACH_SPEAKER,
            lines: [COACH_ASK_LINE],
            options: [...COACH_OPTIONS],
            branches: [[{ cmd: TOWN_TRAIN_COMMAND }], [{ cmd: COMBO_WORKSHOP_COMMAND }], []],
          },
        ],
      };
      return [
        healer,
        ...folk.map((f, i) => folkTrigger(areaId, careIds[i] as string, f.speaker, f.lines)),
        coach,
      ];
    },
    /**
     * The people inside a town's store: the clerk at the counter (the shop id stays the town's
     * area id) and up to one shopper with a tip.
     */
    store(
      town: string,
      o: { lines: Lines; clerk?: string; folk?: readonly { speaker: string; lines: Lines }[] },
    ): TownTrigger[] {
      const areaId = storeId(town);
      const clerk: TownTrigger = {
        id: `${areaId}-${SERVICE_NPCS.clerk}`,
        on: 'interact',
        areaId,
        target: SERVICE_NPCS.clerk,
        region,
        role: 'shop',
        script: [...linesScript(o.clerk ?? 'Shopkeeper', o.lines), { cmd: 'shop', shop: town }],
      };
      const folk = o.folk ?? [];
      const storeIds = serviceFolkIds('store', folk.length);
      return [clerk, ...folk.map((f, i) => folkTrigger(areaId, storeIds[i] as string, f.speaker, f.lines))];
    },
    /** Someone who lives or works here, with lines that fit the region's story. */
    folk: folkTrigger,
    /**
     * Someone who gives an item once (track NPC-CORE): `before`, then the item and its count,
     * then `after`; every later talk says `after` only. Gated by a flag (`giftFlag`).
     */
    gift(areaId: string, target: string, speaker: string, g: GiftSpec): TownTrigger {
      const flag = g.flag ?? giftFlag(region, areaId, target);
      const give: EventCmd[] = [
        ...linesScript(speaker, g.before, target),
        { cmd: 'give', item: g.item, count: g.qty ?? 1 },
        { cmd: 'setFlag', flag },
        ...linesScript(speaker, g.after, target),
      ];
      const ready = g.when ? [ifCmd(g.when, give, linesScript(speaker, g.before, target))] : give;
      return {
        id: `${areaId}-${target}`,
        on: 'interact',
        areaId,
        target,
        region,
        role: 'townsfolk',
        script: [ifCmd(flag, linesScript(speaker, g.after, target), ready)],
      };
    },
    /**
     * Someone outside a mending house who rests the team (a camp medic on a route): a greeting,
     * a full heal, a farewell. It does not move the respawn point (only mending houses do).
     */
    healFolk(areaId: string, target: string, speaker: string, greeting: Box, farewell: Box): TownTrigger {
      return {
        id: `${areaId}-${target}`,
        on: 'interact',
        areaId,
        target,
        region,
        role: 'townsfolk',
        script: [say(speaker, greeting), { cmd: TOWN_HEAL_COMMAND }, say(speaker, farewell)],
      };
    },
  };
}
