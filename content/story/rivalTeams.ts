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
import type { ClassId, FamilyId, RegionId, RivalId, TrainerId } from '../../src/contracts/ids';
import type { RivalSlot } from '../../src/contracts/story';
import type { TrainerDef } from '../../src/contracts/trainer';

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
}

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
 * sets the band position, the story position and how many of the signature team come out.
 */
export function rivalStoryTrainerDef(region: RegionId, rivalId: string, w: RivalSlotWindow): TrainerDef {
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
    intro: [r.intro],
    defeat: [r.defeat],
  };
}
