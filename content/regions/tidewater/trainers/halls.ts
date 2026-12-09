/**
 * The six Tidewater halls (track T24; owner answer M4a for the buildings and themes, story
 * bible §4.2 for the people). Each hall has a master and three hall trainers who stand between
 * the door and the dais. Halls differ by element and by strategy:
 *
 *   1 Stiltmoor       water and grass   reads the tide: rain and recovery           singles, 4
 *   2 Upriver Mill    doubles           two sisters who never agree, until they battle  doubles, 4
 *   3 Lantern Market  electric          barges that rearrange: switching and tempo  singles, 5
 *   4 Saltreach       bug and poison    patience, hiding and slow pressure          singles, 5
 *   5 Headwater       ice               the miller who stops the river each winter  singles, 6
 *   6 Cinderfen       fire              heat that wears a team down, round by round singles, 6
 *
 * The bible lists the ice hall at Upriver Mill and the doubles hall at Delta Crown; the world
 * (M4a) puts the doubles hall at Upriver Mill and the ice hall at Headwater Pass. The buildings
 * win; the characters moved with their themes (logged in planning/decisions/T24-tidewater.md).
 *
 * Levels and stages come from the engine (band position and story position, design document
 * §10): the first hall's master fields first-stage Kindrels at any k; their threat at k = 7 is
 * AI tier 4 and kit 9, not their stage. Hall trainers have the route role (the contract has no
 * hall-trainer role), so their prizes and kit are a route trainer's.
 */
import type { AreaId, CrestId, HallId, RegionId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef } from '../../../../src/contracts/trainer';
import { placementsOf, type TrainerSpot, trainer } from './define';
import { applyDifficultyContent } from './difficulty';
import { TIDEWATER_LEADER_PLANS } from './leader-plans';
import { TIDEWATER_HALL_ORDER } from './plan';

const [H1, H2, H3, H4, H5, H6] = TIDEWATER_HALL_ORDER;

/** Master on the dais; hall trainers along the hall, left, right and near the door. */
const DAIS = [7, 2] as const;
const LEFT = [3, 7] as const;
const RIGHT = [12, 7] as const;
const NEAR = [10, 10] as const;

/** The hall trainers; the masters carry their Hard and Master content (GDD v0.76, `./difficulty.ts`). */
export const TIDEWATER_HALL_TRAINERS: readonly TrainerSpot[] = (
  [
    // --- 1. Stiltmoor Hall: water and grass ---
    // PERFBAL: juniors 30 below their first bands, master 170–180 (plan.ts), and Osk leads with
    // Langlet, not Folihop (Air/Grass walled the Grass starter): naive first-hall wins 83% → 100%.
    trainer({
      id: 'tidewater-master-garrow',
      name: 'Nell Garrow',
      title: 'Hall master',
      role: 'hallMaster',
      rel: H1.master,
      story: H1.story,
      ai: 'strategist',
      plan: TIDEWATER_LEADER_PLANS.garrow,
      classId: 'naturalist',
      // LEADERS-tidewater: speed control, "the tide pulls you under". Tide Pull and Sticky Sap lower
      // the challenger's Speed, Burnish raises hers; the counter is a switch, which washes the drops
      // away. The first leg cut (curve1) keeps the ace and the water Kindrels: Bullfry and Langlet.
      archetype: 'tide-pull',
      team: [
        'bullfry@water-charm:tide-pull,spray-shot,mandible-nip,shoulder-bump',
        'nookfern:sticky-sap,burnish,thorn-flick,shoulder-bump',
        'bobspin:spray-shot,mandible-nip,battle-cry,shoulder-bump',
      ],
      intro: 'The tide turns twice a day here. Let us see if you can turn with it.',
      defeat: 'You stepped out of the pull and came back fresh. Take the Tide Crest.',
      after: 'Next is Upriver Mill, past the floodplain. The Vane twins battle in pairs.',
      at: [H1.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall1-lio',
      name: 'Lio',
      title: 'Ferryhand',
      role: 'route',
      rel: [110, 140],
      story: H1.story,
      ai: 'aggressor',
      team: ['bobspin', 'elmsprig'],
      intro: 'Every ferry crossing starts with a push off the bank. Here is mine.',
      defeat: 'Swamped. Garrow will not go so easy on you.',
      after: 'Garrow’s Kindrels pull your Speed down. Switch out and the pull lets go.',
      at: [H1.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall1-mags',
      name: 'Mags',
      title: 'Reed-cutter',
      role: 'route',
      rel: [120, 150],
      story: H1.story,
      ai: 'defensive',
      team: ['nookfern', 'langlet'],
      intro: 'Reeds bend, reeds grow back. So do my Kindrels.',
      defeat: 'Cut clean. Well done.',
      after: 'Sticky Sap slows you, a step at a time. A fresh Kindrel starts dry.',
      at: [H1.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall1-osk',
      name: 'Osk',
      title: 'Tide-watcher',
      role: 'route',
      rel: [100, 130],
      story: H1.story,
      ai: 'adaptive',
      team: ['langlet', 'bullfry'],
      intro: 'I log every tide in this hall. You are not on the chart yet.',
      defeat: 'Noted. High water, your favour.',
      after: 'Slowed twice? I log it every time: the ones who switch beat Garrow.',
      at: [H1.areaId, ...NEAR, 'left'],
    }),

    // --- 2. Upriver Mill Hall: doubles ---
    // LEADERS-tidewater: doubles synergy, "one holds fast, one strikes". The lead pair is a guard
    // (Hold Fast, legal from level 15 by manual) beside a striker; a player who aims both attacks at
    // the nearest foe hits the guard. Band 360–370 (was 320–340) so the guards are level 15.
    trainer({
      id: 'tidewater-master-vane',
      name: 'Ines and Clemence Vane',
      title: 'Hall masters',
      role: 'hallMaster',
      rel: H2.master,
      story: H2.story,
      ai: 'comboSpecialist',
      plan: TIDEWATER_LEADER_PLANS.vane,
      classId: 'combat-specialist',
      archetype: 'guard-and-strike',
      format: 'doubles',
      team: [
        'bullfry@water-charm:hold-fast,gentle-glow,tide-pull,spray-shot',
        'charlug~-30:kindle,cinder-flick,shoulder-bump,thorn-flick',
        'bilgewig~60:hold-fast,stare-down,silk-snare,mandible-nip',
      ],
      intro: 'Ines holds the gate. Clemence opens the sluice. We never agree, except on this.',
      defeat: 'You hit the one who was not holding. Nobody does. Take the Millrace Crest.',
      after: 'Next is Jory Pask in Lantern Market. Take a skiff past the mangrove.',
      at: [H2.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall2-rook',
      name: 'Rook',
      title: 'Miller’s hand',
      role: 'route',
      rel: [270, 300],
      story: H2.story,
      ai: 'comboSpecialist',
      format: 'doubles',
      team: ['bellowpip', 'axomere'],
      intro: 'Two at once. Like millstones.',
      defeat: 'Ground down. Fair enough.',
      after: 'One of the twins always holds fast. Hit the other one.',
      at: [H2.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall2-sorrel',
      name: 'Sorrel',
      title: 'Sack-carrier',
      role: 'route',
      rel: [280, 310],
      story: H2.story,
      ai: 'opportunist',
      format: 'doubles',
      team: ['bilgewig', 'axomere'],
      intro: 'The sisters taught me one thing: cover your partner.',
      defeat: 'I forgot my own lesson.',
      after: 'Both your hits on a guard is a turn thrown in the millrace.',
      at: [H2.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall2-wick',
      name: 'Wick',
      title: 'Wheelwright',
      role: 'route',
      rel: [260, 290],
      story: H2.story,
      ai: 'adaptive',
      format: 'doubles',
      team: ['bristlepig', 'usnipede', 'cloakit'],
      intro: 'A wheel turns on two sides. Let us see yours.',
      defeat: 'Off the axle. You are ready.',
      after: 'Two wheels, one axle: one guards, one turns. Stop the one that turns.',
      at: [H2.areaId, ...NEAR, 'left'],
    }),

    // --- 3. Lantern Market Hall: electric ---
    // LEADERS-tidewater: pivoting, "the barges move". Fast sparks and Static Hum (special defence
    // down) punish a Kindrel that stays in front of them; the ace guards the turn a big answer
    // comes. The counter is the player's own pivot: a Kindrel the sparks cannot hurt.
    trainer({
      id: 'tidewater-master-pask',
      name: 'Jory Pask',
      title: 'Hall master',
      role: 'hallMaster',
      rel: H3.master,
      story: H3.story,
      ai: 'opportunist',
      plan: TIDEWATER_LEADER_PLANS.pask,
      classId: 'tactician',
      archetype: 'spark-tempo',
      team: [
        'cymbolt@electric-charm:hold-fast,jolt-dash,scale-swipe,static-nip',
        'tanglewisp>tanglevolt:static-hum,spectral-tap,sly-nip,eerie-whisper',
        'tinsbill:static-nip,glimmer,spray-shot,gentle-glow',
        'revclick:static-nip,mandible-nip,mud-fling,silk-snare',
        'cablefry:static-hum,static-nip,pebble-shot,shoulder-bump',
        'flitglow',
      ],
      intro: 'The barges move between rounds. So do my Kindrels. Keep up.',
      defeat: 'You stepped off the barge before the spark landed. The Lantern Crest is yours.',
      after: 'Next is Hesper Quayle in Saltreach, east of Eveningtide Flats.',
      at: [H3.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall3-fen',
      name: 'Fen',
      title: 'Lamplighter',
      role: 'route',
      rel: [370, 400],
      story: H3.story,
      ai: 'aggressor',
      team: ['cablefry', 'tinsbill'],
      intro: 'I light the market every dusk. Tonight I light you up.',
      defeat: 'Fuse blown.',
      after: 'Jory’s sparks hit fast. Terra Kindrels don’t feel them at all.',
      at: [H3.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall3-dory',
      name: 'Dory',
      title: 'Barge pilot',
      role: 'route',
      rel: [380, 410],
      story: H3.story,
      ai: 'counterSpecialist',
      team: ['crysflit', 'bitternook'],
      intro: 'Pask moves the barges. I move the Kindrels. Ready?',
      defeat: 'Run aground. Nicely steered.',
      after: 'Don’t stand in front of a spark. Switch to something it can’t hurt.',
      at: [H3.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall3-quill',
      name: 'Quill',
      title: 'Stall-keeper',
      role: 'route',
      rel: [360, 390],
      story: H3.story,
      ai: 'opportunist',
      team: ['revclick', 'lampip'],
      intro: 'Everything at my stall has a price. This battle costs you nerve.',
      defeat: 'Sold out. Go on through.',
      after: 'Static Hum softens you up for the next spark. Don’t stay to find out.',
      at: [H3.areaId, ...NEAR, 'left'],
    }),

    // --- 4. Saltreach Hall: bug and poison ---
    // LEADERS-tidewater: stall and status, "salt takes a season". Venom Prick and Bile Spit poison,
    // Hold Fast waits for the big move, Foul Mist softens; poison does the rest. The counter is the
    // Recover Call and pacing: a small move into a guard, the big one after.
    trainer({
      id: 'tidewater-master-quayle',
      name: 'Hesper Quayle',
      title: 'Hall master',
      role: 'hallMaster',
      rel: H4.master,
      story: H4.story,
      ai: 'defensive',
      plan: TIDEWATER_LEADER_PLANS.quayle,
      classId: 'warden',
      archetype: 'salt-and-sting',
      team: [
        'spurbrawl@bug-charm:venom-prick,gall-strike,hold-fast,snap-jab',
        'chimarrow:venom-prick,bile-spit,hold-fast,spectral-tap',
        'bowreed:silk-snare,hold-fast,chitter,mandible-nip',
        'coronip:bile-spit,mind-prod,hold-fast,dim-thoughts',
        'nettlepuff:venom-prick,buffeting-wind,hold-fast,breeze-cut',
        'bilgewig',
      ],
      intro: 'Salt takes a season to dry. I am just as patient.',
      defeat: 'You cleared the salt and kept your strength. The Salt Crest, then.',
      after: 'Next is Tobin Kerrow, up Headwater Pass, north of Upriver Mill.',
      at: [H4.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall4-brine',
      name: 'Tamsel',
      title: 'Salt raker',
      role: 'route',
      rel: [470, 500],
      story: H4.story,
      ai: 'attrition',
      team: ['icequill', 'usnipede'],
      intro: 'A little sting at a time. That is the Saltreach way.',
      defeat: 'Raked over. Quayle is waiting.',
      after: 'Poison works while she guards. Recover clears it.',
      at: [H4.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall4-cobb',
      name: 'Cobb',
      title: 'Pan hand',
      role: 'route',
      rel: [480, 510],
      story: H4.story,
      ai: 'disruptor',
      team: ['bilgewig', 'spurbrawl'],
      intro: 'You will be itching before the second turn.',
      defeat: 'All right, I am the one itching.',
      after: 'Poisoned? Call Recover, or a Remedy Tonic. Then keep the pressure on.',
      at: [H4.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall4-adeline',
      name: 'Adeline',
      title: 'Brine tester',
      role: 'route',
      rel: [460, 490],
      story: H4.story,
      ai: 'defensive',
      team: ['tarnewtle', 'chillcurl'],
      intro: 'I test the brine by taste. I test challengers the same way.',
      defeat: 'Too salty for me.',
      after: 'Her guard waits for your big move. Make it wait for a small one.',
      at: [H4.areaId, ...NEAR, 'left'],
    }),

    // --- 5. Headwater Hall: ice ---
    // LEADERS-tidewater: defensive wall, "the weir holds". Every Kindrel guards (Hold Fast) and
    // lowers Attack or Speed; it wins when the challenger burns its stamina into the guards.
    trainer({
      id: 'tidewater-master-kerrow',
      name: 'Tobin Kerrow',
      title: 'Hall master',
      role: 'hallMaster',
      rel: H5.master,
      story: H5.story,
      ai: 'defensive',
      plan: TIDEWATER_LEADER_PLANS.kerrow,
      classId: 'beastmaster',
      archetype: 'weir-wall',
      team: [
        'jamkit@ice-charm:hold-fast,biting-chill,clod-hurl,frost-nip',
        'nivisnout:hold-fast,stare-down,glacier-glide,mandible-nip',
        'firnfinch>firnlammer:hold-fast,stare-down,whistling-wind,rime-dart',
        'cindrime:hold-fast,stare-down,rime-dart,cinder-flick',
        'crysflit:hold-fast,biting-chill,static-nip,rime-dart',
        'icequill:hold-fast,foul-mist,frost-nip,bile-spit',
        'chillcurl',
        'cobblecalf',
      ],
      intro: 'Every winter I stop the river at the weir. Today I stop you.',
      defeat: 'You paced yourself and waited for the gate to open. The Weir Crest is yours.',
      after: 'Last is Sable Wickett in Cinderfen, over the cliff band.',
      at: [H5.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall5-hask',
      name: 'Hask',
      title: 'Ice cutter',
      role: 'route',
      rel: [570, 600],
      story: H5.story,
      ai: 'aggressor',
      team: ['loamsnout>loamhulk', 'cragpup'],
      intro: 'I cut blocks from the tarn all winter. Your team looks softer.',
      defeat: 'Cracked through.',
      after: 'Kerrow guards every other turn. Don’t spend your best move on ice.',
      at: [H5.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall5-ivy',
      name: 'Ivy',
      title: 'Mountaineer',
      role: 'route',
      rel: [580, 610],
      story: H5.story,
      ai: 'counterSpecialist',
      team: ['nivisnout', 'jamkit'],
      intro: 'Rope, crampons, Kindrels. Never climb without all three.',
      defeat: 'Belay that. You win.',
      after: 'Climb slow, battle slow: keep stamina for when the guard drops.',
      at: [H5.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall5-anselm',
      name: 'Anselm',
      title: 'Weir hand',
      role: 'route',
      rel: [560, 590],
      story: H5.story,
      ai: 'defensive',
      team: ['lockantler', 'firnfinch>firnlammer'],
      intro: 'The weir holds because we hold. Show me you can hold.',
      defeat: 'The ice gave. Kerrow will not.',
      after: 'Attack lowered? Switch out. A fresh Kindrel hits at full strength.',
      at: [H5.areaId, ...NEAR, 'left'],
    }),

    // --- 6. Cinderfen Hall: fire ---
    // LEADERS-tidewater: set-up sweeper behind a screen, "slow boil". The screen lowers Attack,
    // special attack and aim (Gentle Glow, Dim Thoughts, Ash Cloud, Stare Down) and guards; Ruckblaze
    // raises its Attack with Battle Cry and boils over. The counter: hit the one getting stronger.
    trainer({
      id: 'tidewater-master-wickett',
      name: 'Sable Wickett',
      title: 'Hall master',
      role: 'hallMaster',
      rel: H6.master,
      story: H6.story,
      ai: 'defensive',
      plan: TIDEWATER_LEADER_PLANS.wickett,
      classId: 'artificer',
      archetype: 'slow-boil',
      team: [
        'oasthatch>oastcrown@fire-charm:hold-fast,gentle-glow,hot-paw,halo-strike',
        'ruckspur>ruckblaze:battle-cry,hot-paw,snap-jab,hold-fast',
        'ignitad>ignaugur:hold-fast,dim-thoughts,thought-lance,cinder-flick',
        'brewdash:hold-fast,tide-pull,current-ram,cinder-flick',
        'bonfox:hold-fast,buffeting-wind,whistling-wind,cinder-flick',
        'boilcalf:hold-fast,stare-down,hot-paw,ash-cloud',
        'roastork',
        'brazflit',
      ],
      intro: 'Mud springs never boil over at once. They wear you down, round after round.',
      defeat: 'You hit the pot before it boiled. Take the Ember Crest.',
      after: 'That’s all six crests. The championship waits at Delta Crown’s arena.',
      at: [H6.areaId, ...DAIS, 'down'],
    }),
    trainer({
      id: 'tidewater-hall6-cinder',
      name: 'Marten',
      title: 'Spring stoker',
      role: 'route',
      rel: [660, 690],
      story: H6.story,
      ai: 'aggressor',
      team: ['ruckspur>ruckblaze', 'tektibun>tektiflare'],
      intro: 'Keep the springs hot, Wickett says. I keep them very hot.',
      defeat: 'Banked. For now.',
      after: 'Wickett lets the pressure build. Hit the one who is getting stronger.',
      at: [H6.areaId, ...LEFT, 'right'],
    }),
    trainer({
      id: 'tidewater-hall6-ember',
      name: 'Ember',
      title: 'Bather',
      role: 'route',
      rel: [670, 700],
      story: H6.story,
      ai: 'opportunist',
      team: ['roastork', 'brazflit'],
      intro: 'The springs are lovely. Losing in them is not.',
      defeat: 'Out of the water I go.',
      after: 'Ash Cloud spoils your aim. A switch clears your eyes.',
      at: [H6.areaId, ...RIGHT, 'left'],
    }),
    trainer({
      id: 'tidewater-hall6-sloane',
      name: 'Sloane',
      title: 'Mud-volcano guide',
      role: 'route',
      rel: [650, 680],
      story: H6.story,
      ai: 'attrition',
      team: ['hailcub', 'clodskip>clodcrater'],
      intro: 'I guide people around the vents. You walked straight into one.',
      defeat: 'Mind the steam on your way in.',
      after: 'Mind the steam: when one of hers raises its Attack, hit it that turn.',
      at: [H6.areaId, ...NEAR, 'left'],
    }),
  ] as TrainerSpot[]
).map(applyDifficultyContent);

const ids = (...xs: string[]) => xs as TrainerId[];

interface HallText {
  identity?: TypeId;
  philosophy: string;
  teaches: string;
  crest: string;
  size: number;
  juniors: string[];
  master: string;
}

const TEXT: Readonly<Record<string, HallText>> = {
  [H1.hallId]: {
    identity: 'water',
    philosophy: 'Read the tide and fight on it: rain, roots and steady recovery.',
    teaches: 'Weather and timing: when to press and when to wait for the turn.',
    crest: 'tidewater-crest-tide',
    size: 3,
    master: 'tidewater-master-garrow',
    juniors: ['tidewater-hall1-lio', 'tidewater-hall1-mags', 'tidewater-hall1-osk'],
  },
  [H2.hallId]: {
    philosophy: 'Two sides that never agree, until they battle together.',
    teaches: 'Doubles: covering a partner, spread moves and Coordinate.',
    crest: 'tidewater-crest-millrace',
    size: 3,
    master: 'tidewater-master-vane',
    juniors: ['tidewater-hall2-rook', 'tidewater-hall2-sorrel', 'tidewater-hall2-wick'],
  },
  [H3.hallId]: {
    identity: 'electric',
    philosophy: 'The barges rearrange between rounds: keep moving, keep the tempo.',
    teaches: 'Switching: Withdraw, momentum and reading the next matchup.',
    crest: 'tidewater-crest-lantern',
    size: 6,
    master: 'tidewater-master-pask',
    juniors: ['tidewater-hall3-fen', 'tidewater-hall3-dory', 'tidewater-hall3-quill'],
  },
  [H4.hallId]: {
    identity: 'poison',
    philosophy: 'Patience, hiding and slow pressure: salt dries a season at a time.',
    teaches: 'Status and attrition: poison, stamina drain and Recover.',
    crest: 'tidewater-crest-salt',
    size: 6,
    master: 'tidewater-master-quayle',
    juniors: ['tidewater-hall4-brine', 'tidewater-hall4-cobb', 'tidewater-hall4-adeline'],
  },
  [H5.hallId]: {
    identity: 'ice',
    philosophy: 'Stop the river each winter, and the fight with it.',
    teaches: 'Defence and stalling: Brace, bulky walls and outlasting a sweeper.',
    crest: 'tidewater-crest-weir',
    size: 8,
    master: 'tidewater-master-kerrow',
    juniors: ['tidewater-hall5-hask', 'tidewater-hall5-ivy', 'tidewater-hall5-anselm'],
  },
  [H6.hallId]: {
    identity: 'fire',
    philosophy: 'Heat that wears a team down, round after round.',
    teaches: 'Stamina budgeting: Rally, burns and a team that lasts.',
    crest: 'tidewater-crest-ember',
    size: 8,
    master: 'tidewater-master-wickett',
    juniors: ['tidewater-hall6-cinder', 'tidewater-hall6-ember', 'tidewater-hall6-sloane'],
  },
};

const region: RegionId = 'tidewater';

/** The six halls, in story order (`RegionDef.hallIds` should list `TIDEWATER_HALL_IDS`). */
export const TIDEWATER_HALLS: readonly HallDef[] = TIDEWATER_HALL_ORDER.map((h) => {
  const t = TEXT[h.hallId] as HallText;
  return {
    id: h.hallId as HallId,
    regionId: region,
    areaId: h.areaId as AreaId,
    relLevel: h.master,
    storyPos: h.story,
    ...(t.identity ? { identity: t.identity } : {}),
    philosophy: t.philosophy,
    format: h.hallId === H2.hallId ? 'doubles' : 'singles',
    leaderTeamSize: t.size,
    hallMasterId: t.master as TrainerId,
    juniorTrainerIds: ids(...t.juniors),
    crestId: t.crest as CrestId,
    teaches: t.teaches,
  };
});

/** The hall ids in story order, for the region's `hallIds`. */
export const TIDEWATER_HALL_IDS: readonly HallId[] = TIDEWATER_HALLS.map((h) => h.id);

export const TIDEWATER_HALL_PLACEMENTS = placementsOf(TIDEWATER_HALL_TRAINERS);
