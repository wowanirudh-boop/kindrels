/**
 * The five rivals' overworld battles (track STORY2). Every rival beat ends in a battle with the
 * rival (bible §1 rule 5: a `lose` branch too, so the arc reads the same either way). A beat is
 * region-neutral and may play in any standard region and any of its three rival slots, so each
 * standard region holds one trainer per rival per slot, `<region>-rival-<rival>-<slot>`; the
 * story runtime picks the one for the region and slot the beat plays in
 * (`src/game/story/runtime.ts`, `rivalTrainerId`).
 *
 * Levels and team sizes come from the engine's rules, not from hand-tuning: a trainer's level is
 * its position in the band the region was entered at (`relLevel`), its stages follow its story
 * position, and the first leg of the first region is eased (`src/engine/trainers/buildTeam.ts`:
 * 90% levels, at most three Kindrels). The windows below follow the regions' own pacing plans:
 *
 * - `arrival`: the first town, before the first hall: the band position of the first town's
 *   first route trainers (20–60 per mille, well under the first hall master's ~190), and a story position
 *   before any catch, so the first region's first rival fields one Kindrel (the engine's opening
 *   rule for route trainers and rivals);
 * - `mid`: the middle of the story, around the third hall;
 * - `preChampionship`: after the last hall, just under the championship.
 *
 * Each rival keeps one signature team all game (their lead first); a slot fields the first
 * three, four or five members, so the team visibly grows region by region.
 */
import type { RelLevel } from '../../src/contracts/bands';
import type {
  CallId,
  ClassId,
  FamilyId,
  MoveId,
  RegionId,
  RivalId,
  TrainerId,
} from '../../src/contracts/ids';
import type { RivalSlot } from '../../src/contracts/story';
import type { TrainerDef, TrainerPlan } from '../../src/contracts/trainer';

/** Where in its region a rival slot plays: band position and story position. */
export interface RivalSlotWindow {
  rel: RelLevel;
  story: number;
  /** How many of the signature team come out. */
  members: number;
}

/** The slot windows shared by the five standard regions (see the file comment). */
export const RIVAL_SLOT_WINDOWS: Readonly<Record<RivalSlot, RivalSlotWindow>> = {
  arrival: { rel: [20, 60], story: 50, members: 2 },
  mid: { rel: [420, 480], story: 420, members: 4 },
  preChampionship: { rel: [740, 790], story: 800, members: 5 },
};

/** One rival's battle data: who they are on the battle screen, their AI and team. */
export interface RivalTeam {
  rivalId: RivalId;
  name: string;
  title: string;
  ai: string;
  classId: ClassId;
  /** The signature team, lead first; `offset` is per mille of the band below the lead. */
  team: readonly { family: string; offset?: number }[];
  intro: string;
  defeat: string;
  /**
   * The rival's signature plan at each stage of their career (track LEADERS-CORE, owner decision
   * 2026-12-09): the plan grows from a simple habit at arrival to the full plan at the
   * championship. Key moves are listed with fallbacks; the team builder slots in the ones each
   * member has learned by its level, so the plan also grows as the team levels.
   */
  plans: Readonly<Record<RivalCareerStage, TrainerPlan>>;
}

/** A rival's career stages: the three story slots, then the championship (and the World Arena). */
export type RivalCareerStage = RivalSlot | 'championship';

const fam = (...ids: string[]) => ids as FamilyId[];
const mv = (...ids: string[]) => ids as MoveId[];
const calls = (...ids: string[]) => ids as CallId[];

const rid = (s: string) => s as RivalId;

export const RIVAL_TEAMS: readonly RivalTeam[] = [
  {
    rivalId: rid('cassia'),
    name: 'Cassia Reyne',
    title: 'Rival',
    ai: 'aggressor',
    classId: 'combat-specialist' as ClassId,
    team: [
      { family: 'torchkin' },
      { family: 'brawlkin', offset: -30 },
      { family: 'kiteray', offset: -40 },
      { family: 'dukehop', offset: -50 },
      { family: 'glacinip', offset: -60 },
    ],
    intro: 'Winning proves everything.',
    defeat: 'Noted.',
    plans: {
      arrival: {
        archetype: 'setupSweeper',
        lead: 'torchkin' as FamilyId,
        winCondition: fam('torchkin'),
        keyMoves: mv('kindle', 'burnish'),
        setupStages: 1,
        switchRule: 'stay',
        counter: 'She never switches: hit the torch hard before it kindles.',
      },
      mid: {
        archetype: 'setupSweeper',
        lead: 'torchkin' as FamilyId,
        winCondition: fam('torchkin', 'brawlkin'),
        keyMoves: mv('kindle', 'battle-cry'),
        setupStages: 2,
        switchRule: 'stay',
        counter: 'Two sweepers now: lower their attack or knock them out the turn they set up.',
      },
      preChampionship: {
        archetype: 'weather',
        lead: 'torchkin' as FamilyId,
        winCondition: fam('torchkin'),
        keyMoves: mv('sun-call', 'kindle', 'favouring-wind', 'battle-cry'),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        counter: 'Sun and a tailwind feed the torch: outlast the sun or overwrite it, then strike.',
      },
      championship: {
        archetype: 'weather',
        lead: 'torchkin' as FamilyId,
        winCondition: fam('torchkin', 'glacinip'),
        keyMoves: mv('sun-call', 'favouring-wind', 'kindle', 'battle-cry', 'regal-poise'),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        keyCalls: calls('focus'),
        counter: 'The full engine: break the sun, slow the wind, and save an answer for the dragon.',
      },
    },
  },
  {
    rivalId: rid('theo'),
    name: 'Theo Brandt',
    title: 'Rival',
    ai: 'strategist',
    classId: 'tactician' as ClassId,
    team: [
      { family: 'cogwhorl' },
      { family: 'mesmit', offset: -30 },
      { family: 'lampip', offset: -40 },
      { family: 'silkchime', offset: -50 },
      { family: 'riftspin', offset: -60 },
    ],
    intro: 'For the data. Mostly.',
    defeat: 'Logged. Thank you. Really.',
    plans: {
      arrival: {
        archetype: 'speedControl',
        lead: 'cogwhorl' as FamilyId,
        winCondition: fam('cogwhorl', 'mesmit'),
        keyMoves: mv('orbit-shift', 'buffeting-wind', 'burnish', 'dim-thoughts', 'stare-down'),
        setupStages: 1,
        switchRule: 'threatened',
        counter: 'He weakens you first: attack through the drops instead of waiting.',
      },
      mid: {
        archetype: 'terrain',
        lead: 'cogwhorl' as FamilyId,
        winCondition: fam('mesmit', 'silkchime'),
        keyMoves: mv(
          'mindfield-weave',
          'calm-focus',
          'numbing-pulse',
          'read-intent',
          'dim-thoughts',
          'burnish',
        ),
        setupStages: 2,
        switchRule: 'pivot',
        keyCalls: calls('analyse', 'withdraw'),
        counter: 'His psychic field powers the sweepers: wait it out or hit them before the boosts.',
      },
      preChampionship: {
        archetype: 'hazards',
        lead: 'cogwhorl' as FamilyId,
        winCondition: fam('mesmit'),
        keyMoves: mv(
          'jagged-ground',
          'shard-scatter',
          'mindfield-weave',
          'calm-focus',
          'numbing-pulse',
          'dim-thoughts',
        ),
        setupStages: 2,
        switchRule: 'pivot',
        keyCalls: calls('analyse', 'withdraw'),
        counter: 'Every switch costs you: choose a lead that can stay in, and remove the layer-setter early.',
      },
      championship: {
        archetype: 'hazards',
        lead: 'cogwhorl' as FamilyId,
        winCondition: fam('mesmit', 'riftspin'),
        keyMoves: mv(
          'jagged-ground',
          'shard-scatter',
          'mindfield-weave',
          'calm-focus',
          'numbing-pulse',
          'storm-call',
        ),
        setupStages: 2,
        switchRule: 'pivot',
        keyCalls: calls('analyse', 'withdraw', 'disrupt'),
        counter: 'Hazards, terrain and paralysis together: stay in, cure, and press the boosted sweeper.',
      },
    },
  },
  {
    rivalId: rid('nadia'),
    name: 'Nadia Solis',
    title: 'Rival',
    ai: 'adaptive',
    classId: 'naturalist' as ClassId,
    team: [
      { family: 'boughkin' },
      { family: 'flitglow', offset: -30 },
      { family: 'gusherpup', offset: -40 },
      { family: 'sheenink', offset: -50 },
      { family: 'knotnymph', offset: -60 },
    ],
    intro: 'They said yes. So did we.',
    defeat: 'We did well. So did you.',
    plans: {
      arrival: {
        archetype: 'speedControl',
        lead: 'boughkin' as FamilyId,
        winCondition: fam('flitglow'),
        keyMoves: mv('sticky-sap', 'dig-in', 'dim-thoughts'),
        setupStages: 1,
        switchRule: 'threatened',
        counter: 'She slows you down: strike before the sap sticks, or switch to something already fast.',
      },
      mid: {
        archetype: 'pivot',
        lead: 'boughkin' as FamilyId,
        winCondition: fam('gusherpup'),
        keyMoves: mv('favouring-wind', 'sticky-sap', 'rain-chant', 'drowsy-pollen'),
        setupStages: 1,
        switchRule: 'pivot',
        keyCalls: calls('withdraw'),
        counter: 'She trades places to keep the right partner in front: punish the incoming Kindrel.',
      },
      preChampionship: {
        archetype: 'weather',
        lead: 'boughkin' as FamilyId,
        winCondition: fam('sheenink', 'gusherpup'),
        keyMoves: mv(
          'rain-chant',
          'favouring-wind',
          'calm-focus',
          'drowsy-pollen',
          'tidal-mend',
          'sticky-sap',
          'tide-pull',
        ),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        keyCalls: calls('withdraw'),
        counter: 'Rain behind a tailwind: knock out the setter when it comes back, not the lead.',
      },
      championship: {
        archetype: 'weather',
        lead: 'boughkin' as FamilyId,
        winCondition: fam('sheenink', 'knotnymph'),
        keyMoves: mv(
          'rain-chant',
          'favouring-wind',
          'calm-focus',
          'swarm-signal',
          'tidal-mend',
          'drowsy-pollen',
        ),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        keyCalls: calls('withdraw', 'recover'),
        counter: 'Every partner has a job: break the rain and the wind, then the two sweepers fall.',
      },
    },
  },
  {
    rivalId: rid('kasimir'),
    name: 'Kasimir Volk',
    title: 'Rival',
    ai: 'defensive',
    classId: 'warden' as ClassId,
    team: [
      { family: 'wardnub' },
      { family: 'scrapmutt', offset: -30 },
      { family: 'forgling', offset: -40 },
      { family: 'tuffcub', offset: -50 },
      { family: 'dingwhelk', offset: -60 },
    ],
    intro: 'Rule: a fair battle. Reason: there is no other kind.',
    defeat: 'Fair. Entirely fair.',
    plans: {
      arrival: {
        archetype: 'stall',
        lead: 'wardnub' as FamilyId,
        keyMoves: mv('plate-up', 'granite-set', 'stare-down', 'battle-cry'),
        setupStages: 2,
        switchRule: 'stay',
        counter: 'A wall that hardens: use special attacks, or hit it before the plates go up.',
      },
      mid: {
        archetype: 'hazards',
        lead: 'wardnub' as FamilyId,
        winCondition: fam('forgling'),
        keyMoves: mv('shard-scatter', 'plate-up', 'quicksand-trap', 'granite-set', 'dig-in', 'stare-down'),
        setupStages: 2,
        switchRule: 'stay',
        counter: 'Shards on your side punish switching: lead with your answer and stay in.',
      },
      preChampionship: {
        archetype: 'hazards',
        lead: 'wardnub' as FamilyId,
        winCondition: fam('tuffcub', 'forgling'),
        keyMoves: mv(
          'shard-scatter',
          'jagged-ground',
          'bulwark-plating',
          'plate-up',
          'quicksand-trap',
          'second-wind',
          'granite-set',
          'dig-in',
        ),
        setupStages: 2,
        switchRule: 'stay',
        keyCalls: calls('brace'),
        counter: 'Two hazards and a barrier: switch little, break the barrier, wear the walls with status.',
      },
      championship: {
        archetype: 'stall',
        lead: 'wardnub' as FamilyId,
        winCondition: fam('dingwhelk', 'tuffcub'),
        keyMoves: mv(
          'shard-scatter',
          'bulwark-plating',
          'second-wind',
          'sand-call',
          'plate-up',
          'jagged-ground',
        ),
        setupStages: 2,
        switchRule: 'stay',
        keyCalls: calls('brace', 'recover'),
        counter: 'Patience beats patience: drain stamina with Disrupt and outlast the sandstorm.',
      },
    },
  },
  {
    rivalId: rid('rafe'),
    name: 'Rafe Mallory',
    title: 'Rival',
    ai: 'opportunist',
    classId: 'beastmaster' as ClassId,
    team: [
      { family: 'bellowpip' },
      { family: 'logcub', offset: -30 },
      { family: 'veerpip', offset: -40 },
      { family: 'mudlid', offset: -50 },
      { family: 'rungkin', offset: -60 },
    ],
    intro: 'Okay. Okay okay okay. Let’s go!',
    defeat: 'Writing that down. All of it.',
    plans: {
      arrival: {
        archetype: 'callDriven',
        lead: 'bellowpip' as FamilyId,
        winCondition: fam('bellowpip'),
        keyMoves: mv('hold-fast', 'stare-down'),
        setupStages: 1,
        switchRule: 'threatened',
        keyCalls: calls('rally', 'focus'),
        counter: 'He spends his Calls early: make him waste them, then press.',
      },
      mid: {
        archetype: 'speedControl',
        lead: 'bellowpip' as FamilyId,
        winCondition: fam('logcub'),
        keyMoves: mv('favouring-wind', 'kindle', 'quicksand-trap'),
        setupStages: 1,
        switchRule: 'threatened',
        keyCalls: calls('focus', 'rally'),
        counter: 'A tailwind for his fire: wait out the wind before you trade hits.',
      },
      preChampionship: {
        archetype: 'setupSweeper',
        lead: 'bellowpip' as FamilyId,
        winCondition: fam('mudlid', 'logcub'),
        keyMoves: mv('favouring-wind', 'swarm-signal', 'shard-scatter', 'kindle', 'dark-scheme'),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        keyCalls: calls('focus', 'rally', 'brace'),
        counter: 'He sets one sweeper up behind a wind: lower its stats or knock it out on the setup turn.',
      },
      championship: {
        archetype: 'callDriven',
        lead: 'bellowpip' as FamilyId,
        winCondition: fam('mudlid', 'logcub'),
        keyMoves: mv('favouring-wind', 'swarm-signal', 'shard-scatter', 'dark-scheme', 'goad'),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        keyCalls: calls('focus', 'rally', 'brace', 'disrupt'),
        counter: 'Calls are his engine: drain his CP with pressure turns, then his sweepers stall out.',
      },
    },
  },
];

/** The trainer id of a rival's battle in a region's slot. */
export function rivalTrainerId(
  region: RegionId | string,
  rival: RivalId | string,
  slot: RivalSlot,
): TrainerId {
  return `${region}-rival-${rival}-${slot}` as TrainerId;
}

/** The marker a beat's battle names; the story runtime swaps in the region and slot's trainer. */
export function rivalBattleMarker(rival: RivalId | string): string {
  return `rival-battle:${rival}`;
}

/** One region's fifteen rival trainers (five rivals, three slots). */
export function rivalTrainerDefs(region: RegionId): TrainerDef[] {
  const out: TrainerDef[] = [];
  for (const r of RIVAL_TEAMS)
    for (const slot of Object.keys(RIVAL_SLOT_WINDOWS) as RivalSlot[]) {
      const w = RIVAL_SLOT_WINDOWS[slot];
      out.push({
        id: rivalTrainerId(region, r.rivalId, slot),
        name: r.name,
        title: r.title,
        role: 'rival',
        regionId: region,
        relLevel: w.rel,
        storyPos: w.story,
        classId: r.classId,
        aiProfile: r.ai,
        team: {
          members: r.team.slice(0, w.members).map((m) => ({
            familyId: m.family as FamilyId,
            ...(m.offset ? { offset: m.offset } : {}),
          })),
        },
        format: 'singles',
        rivalId: r.rivalId,
        plan: r.plans[slot],
        intro: [r.intro],
        defeat: [r.defeat],
      });
    }
  return out;
}

/**
 * A rival's fixed story battle in an advanced region (track GAP-STORYIDS). Advanced regions have
 * no rival slots; their scenes battle one rival by name (`<region>-<rival>`). The trainer is built
 * like a slot trainer, so the rival career (track CHAMP) fields their current roster: the window
 * sets the band position, the story position and how many of the signature team come out. The
 * advanced regions come after the standard championships, so the rival plays its championship plan.
 */
export function rivalStoryTrainerDef(
  region: RegionId,
  rivalId: string,
  w: RivalSlotWindow,
  stage: RivalCareerStage = 'championship',
): TrainerDef {
  const r = RIVAL_TEAMS.find((x) => x.rivalId === rivalId);
  if (!r) throw new Error(`unknown rival "${rivalId}"`);
  return {
    id: `${region}-${rivalId}` as TrainerId,
    name: r.name,
    title: r.title,
    role: 'rival',
    regionId: region,
    relLevel: w.rel,
    storyPos: w.story,
    classId: r.classId,
    aiProfile: r.ai,
    team: {
      members: r.team.slice(0, w.members).map((m) => ({
        familyId: m.family as FamilyId,
        ...(m.offset ? { offset: m.offset } : {}),
      })),
    },
    format: 'singles',
    rivalId: r.rivalId,
    plan: r.plans[stage],
    intro: [r.intro],
    defeat: [r.defeat],
  };
}

/** A rival's plan at a career stage (championship entrants and World Arena invitees use 'championship'). */
export function rivalPlan(rivalId: string, stage: RivalCareerStage): TrainerPlan | undefined {
  return RIVAL_TEAMS.find((x) => x.rivalId === rivalId)?.plans[stage];
}
