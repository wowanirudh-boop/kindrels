/**
 * Tidewater Delta, "The Sluice" (bible §4.2): the five-beat spine, the championship lead-in
 * and the handoff.
 *
 *   Arrival       tidewater-arrival          Cradlewater (the gate village); first partner; arrival slot
 *   Problem       tidewater-guild            Marsh, the sluices, the Ministry's offer (Dominion, in part)
 *                 tidewater-order-cell       Teague's cell in the customs cellars
 *   Escalation    tidewater-catacomb-flood   the flood and the rescue; mid slot
 *   (clue)        tidewater-mosaic           the mosaic: `starfall-mosaic`
 *   Confrontation tidewater-confrontation    Teague at the sluice on the spring tide; stance choice
 *   Resolution    tidewater-resolution       the compromise; Brae, at a distance; story done
 *   Championship  tidewater-championship     Delta Crown; pre-championship slot
 *   Handoff       tidewater-handoff          the rubbing for the Atlas board
 *
 * plus three short town arrivals. Every scene reads and sets only `tidewater-` flags, hub-free
 * runtime values (`story-count`) and the rivals' beat flags, so it plays in any region order
 * (bible §1 rule 1). No line names another region.
 */
import { clueId } from '../../../../src/contracts/ids';
import type { StoryScene } from '../../../../src/contracts/story';
import {
  battle,
  byTier,
  championshipMarker,
  choose,
  clearFlag,
  clue,
  emit,
  rivalSlot,
  STORY_COUNT,
  say,
  scene,
  setFlag,
  when,
} from '../../../story/hub/script';
import { flavourAfterSlot } from './rivals';

const R = 'tidewater';

/** The region's flags. `STORY_DONE` is `story:tidewater:done` in the bible's notation. */
export const TW = {
  arrived: 'tidewater-arrived',
  guildMet: 'tidewater-guild-met',
  orderMet: 'tidewater-order-met',
  rescueDone: 'tidewater-rescue-done',
  clue: 'tidewater-clue',
  heard: 'tidewater-stance-heard',
  opposed: 'tidewater-stance-opposed',
  teagueBeaten: 'tidewater-teague-beaten',
  storyDone: 'tidewater-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('tidewater')`). */
  championship: 'tidewater-championship-complete',
  handoffDone: 'tidewater-handoff-done',
} as const;

export const TIDEWATER_CLUE = clueId('starfall-mosaic');

/**
 * The event that asks the creatures system to offer the first partner. It fires only in the
 * player's first region (count 0), whichever region that is (bible §3, chapter 0).
 */
export const STARTER_OFFER_EVENT = 'starter-offer';

/** The gate of the arrival's first-partner block: the player's first region. */
export const STARTER_GATE = `${STORY_COUNT} == 0`;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 */
export const TIDEWATER_TRAINERS = {
  orderSentry: 'tidewater-order-sentry',
  teague: 'tidewater-teague',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('tidewater-arrival', R, 'true', [
  byTier(
    [
      say(
        'wren-alder',
        'Mind the planks, they bounce. Welcome to Cradlewater!',
        'You must be the Atlas student.',
      ),
    ],
    [
      say(
        'wren-alder',
        'A student with a few regions behind you. Word travels by boat here.',
        'Welcome to Cradlewater.',
      ),
    ],
    [
      say(
        'wren-alder',
        'You’re the one from the rankings! Welcome to Cradlewater.',
        'Mind the planks anyway.',
      ),
    ],
  ),
  when(STARTER_GATE, [
    say('wren-alder', 'The professor wrote ahead. You need a partner, and our nursery has three.'),
    say('wren-alder', 'They live in the shallows behind me. Go slowly. Let them come to you.'),
    emit(STARTER_OFFER_EVENT, { region: R }),
    say('wren-alder', 'There. It chose you back. That’s how it should be.'),
  ]),
  say(
    'wren-alder',
    'This is the delta: stilt towns, mangroves and channels.',
    'Most roads here are boardwalks or water.',
  ),
  say(
    'wren-alder',
    'Spring tides flood our houses. The guild is building gates to stop it.',
    'Someone keeps jamming them. Marsh, at Lantern Market, wants help. Take a skiff.',
  ),
  rivalSlot('arrival'),
  ...flavourAfterSlot(),
  setFlag(TW.arrived),
]);

const guild = scene('tidewater-guild', R, TW.arrived, [
  byTier(
    [say('marsh', 'Guildmistress Marsh. You’re new. New is fine; new listens.')],
    [say('marsh', 'Marsh. I know your name and you know the price of fish. We’ll get along.')],
    [say('marsh', 'A ranked trainer on my barge. Good for business. Sit.')],
  ),
  say('marsh', 'Every spring tide costs us three houses. I’m done paying.'),
  say('marsh', 'So: sluice gates across the delta mouth. Spring tide comes, gates close, houses stay.'),
  say('marsh', 'Three times now someone has jammed them. Reeds packed in the hinges. Patient work.'),
  say('surveyor-hollin', 'Surveyor Hollin, Ministry of Works. The Ministry would gladly pay for the gates.'),
  say('marsh', 'If Delta Crown gets a deep-water berth. Forty feet of water, for a ferry.', 'Odd, that.'),
  choose(
    ['Why so deep?', 'Free gates sound good.', 'Who keeps jamming them?'],
    [
      [say('surveyor-hollin', 'Ships grow, guildmistress. The Ministry plans ahead. It is what we do.')],
      [say('marsh', 'Nothing is free. I just haven’t found the price yet.')],
      [say('marsh', 'Folk who like mud more than houses. I have a guess. I want proof.')],
    ],
  ),
  say(
    'marsh',
    'Our watch saw reed-packers going into the old customs cellars at night.',
    'Would you take a look? I pay in fish. Good fish.',
  ),
  say(
    'marsh',
    'The cellars are under the old customs house, on Eveningtide Flats.',
    'Take your skiff south from Glasswater.',
  ),
  setFlag(TW.guildMet),
]);

const orderCell = scene('tidewater-order-cell', R, TW.guildMet, [
  say('teague', 'That’s far enough. The cellars are closed. Order business.'),
  say('teague', 'No silt, no mangroves. No mangroves, no nurseries. You see where that ends?'),
  say(
    'teague',
    'The guild’s gates would shut out the silt with the sea.',
    'Steward Brae says some places have to stay as they are. This is one.',
  ),
  choose(
    ['The floods take people’s houses.', 'Then talk to Marsh.', 'Show me, then.'],
    [
      [say('teague', 'I know. My aunt’s was one of them. I still say no gates.')],
      [say('teague', 'We did. Twice. She offered us lunch and kept building.')],
      [say('teague', 'Fine. Let’s see how stubborn the Atlas is.')],
    ],
  ),
  say('order-sentry', 'Lieutenant says you go. My Kindrels agree.'),
  battle(TIDEWATER_TRAINERS.orderSentry, 'story', [
    say('teague', 'You battle like the tide. Doesn’t make you right.'),
  ]),
  say('teague', 'Go home, Atlas student. The gates won’t hold. I’ll see to that.'),
  say('teague', 'Start with the old sluice by the Stiltmoor catacomb stair. It’s weak already.'),
  setFlag(TW.orderMet),
]);

const flood = scene('tidewater-catacomb-flood', R, TW.orderMet, [
  say(
    'foreman-dace',
    'You! Atlas! The sluice by the catacomb stair gave way an hour ago.',
    'The galleries are filling, and my crew is down there with the nursery’s night roost.',
  ),
  say('foreman-dace', 'Six people. A dozen hatchlings, frightened stiff. Your lantern’s brighter than ours.'),
  choose(
    ['The high gallery. Keep everyone above the water.', 'The drain channels. Follow the current out.'],
    [
      [say('foreman-dace', 'High and dry. Lead on. Hatchlings first, then my lot.')],
      [say('foreman-dace', 'The old channels still run? Lead on. Hatchlings first.')],
    ],
  ),
  say('foreman-dace', 'Four, five, six. And every hatchling, counted twice. Everyone’s out.'),
  say('teague', 'Is everyone out? Tell me everyone is out.'),
  say('foreman-dace', 'Everyone’s out. No thanks to you.'),
  say('teague', 'I didn’t mean for the catacombs to flood. I meant for the gates to stop.'),
  say('teague', 'I’m sorry. That isn’t enough, I know. It’s what I have.'),
  choose(
    ['Then help put it right.', 'Sorry is a start.', 'Stay away from the gates.'],
    [
      [say('teague', '…I’ll think about it. The Steward won’t like it.')],
      [say('teague', 'It is. I’ll find the rest.')],
      [say('teague', 'I can’t promise that. I won’t lie to you either.')],
    ],
  ),
  rivalSlot('mid'),
  ...flavourAfterSlot(),
  say('foreman-dace', 'The water’s dropping fast. Have a look at the far east wall before you go.'),
  setFlag(TW.rescueDone),
]);

const mosaic = scene('tidewater-mosaic', R, TW.rescueDone, [
  say(
    'foreman-dace',
    'The water’s gone down past the far wall. Twenty years in these galleries,',
    'and I never saw that.',
  ),
  say('teague', 'A star, falling. And Kindrels all around it, changing shape. No two the same.'),
  say(
    'foreman-dace',
    'And look at the bottom row. Channels under the old sluices, open at the floor.',
    'They let the silt through and kept the sea out.',
  ),
  say('teague', 'Our ancestors built gates that passed the mud. Why did nobody look?'),
  choose(
    ['Take a rubbing of the star.', 'Copy the channels for Marsh.'],
    [
      [say('foreman-dace', 'Paper’s in my bag. Copy the channels too, while you’re at it.')],
      [say('foreman-dace', 'Good thinking. Take the star as well. Your university will want it.')],
    ],
  ),
  clue(TIDEWATER_CLUE),
  setFlag(TW.clue),
  say('teague', 'The spring tide is tomorrow night. The cell means to break the gates for good.'),
  say(
    'teague',
    'Meet me at the sluice on the Eveningtide flats.',
    'Maybe I can stop them. Maybe you’ll have to stop me.',
  ),
]);

const confrontation = scene('tidewater-confrontation', R, TW.clue, [
  say('teague', 'The tide’s turning. So should you.'),
  say(
    'teague',
    'The cell voted. The gates come down tonight.',
    'I couldn’t stop them, so I came to do it right.',
  ),
  say('teague', 'Clean this time. No flood. Just no gates. Somewhere has to stay as it is.'),
  choose(
    ['Hear him out.', 'Stand firm.'],
    [
      [
        setFlag(TW.heard),
        clearFlag(TW.opposed),
        say(
          'teague',
          'Silt feeds the nurseries. The nurseries feed the delta. Gates without channels starve it.',
          'I’m not wrong about that. I’m wrong about how.',
        ),
      ],
      [
        setFlag(TW.opposed),
        clearFlag(TW.heard),
        say('teague', 'Then we settle it the delta way. On the water.'),
      ],
    ],
  ),
  battle(TIDEWATER_TRAINERS.teague, 'boss', [
    say('teague', 'You battle like someone who read the channels. All right. Show Marsh.'),
    setFlag(TW.teagueBeaten),
  ]),
]);

const resolution = scene('tidewater-resolution', R, TW.teagueBeaten, [
  say('marsh', 'My catacombs, my cellars and now my sluice. You have expensive habits.'),
  say('marsh', 'Let me see those channels. …Hm. Hm.'),
  say('marsh', 'Fine. Silt through the gates. Your design, my barges. Deal?'),
  say('teague', '…Deal. If the channels stay open. I’ll check them every spring tide.'),
  say('surveyor-hollin', 'The Ministry’s offer stands, guildmistress. With the berth, of course.'),
  say('marsh', 'Keep it. These gates cost twice as much and the guild pays. The channel stays shallow.'),
  choose(
    ['Good deal.', 'Twice as much?'],
    [
      [
        say(
          'marsh',
          'Best I’ve made. Don’t tell anyone.',
          'Now go win the championship at the Delta Crown arena.',
        ),
      ],
      [
        say(
          'marsh',
          'Floods cost more. I did the sums. Twice.',
          'Now go win the championship at the Delta Crown arena.',
        ),
      ],
    ],
  ),
  say('surveyor-hollin', 'As you like. The Ministry is patient.'),
  say('brae', 'Bram.'),
  say('teague', 'Steward. The catacombs… I’m sorry.'),
  say('brae', 'I know. Come home.', 'We’ll speak again, somewhere older than this.'),
  when(
    TW.heard,
    [say('teague', 'Thanks for hearing me out. Not many do.')],
    [say('teague', 'You were right to stop me. Doesn’t mean I liked it.')],
  ),
  setFlag(TW.storyDone),
]);

const championship = scene('tidewater-championship', R, TW.storyDone, [
  byTier(
    [say('arena-herald', 'Delta Crown welcomes a new challenger! From the Atlas Project, no less.')],
    [say('arena-herald', 'A challenger with halls in other regions behind them! Delta Crown is honoured!')],
    [say('arena-herald', 'From the world rankings, in our arena! Delta Crown, let them hear you!')],
  ),
  say(
    'arena-herald',
    'Sixty-four trainers. One bracket. The High Council waits at the top,',
    'and the champion waits above them.',
  ),
  say(
    'marsh',
    'The guild has a barge in the stands. Win, and the fish supper is on me.',
    'Lose, and it’s still on me. Don’t tell anyone.',
  ),
  rivalSlot('preChampionship'),
  ...flavourAfterSlot(),
  say('arena-herald', 'Challenger, take your place!'),
  battle(TIDEWATER_TRAINERS.championship, 'championship', [
    setFlag(TW.championship),
    say('arena-herald', 'The Tidewater championship is decided! Delta Crown, the new champion!'),
  ]),
]);

const handoff = scene('tidewater-handoff', R, TW.championship, [
  say('marsh', 'You’ll want the ferry. The guild is paying. Don’t argue; it’s bad for my reputation.'),
  say(
    'teague',
    'Take the rubbing to your professor. Ask her what the mosaic-makers saw.',
    'I’d like to know.',
  ),
  choose(
    ['I will.', 'Come and ask her yourself.'],
    [
      [say('teague', 'Good. Mind the planks on the way out.')],
      [say('teague', 'Me, at a university? …Maybe. When the channels can spare me.')],
    ],
  ),
  setFlag(TW.handoffDone),
]);

// Town arrivals: short, optional, by reputation tier.
const mill = scene('tidewater-upriver-mill', R, TW.arrived, [
  byTier(
    [say('mill-keeper', 'A visitor. Mind the wheel; it bites.')],
    [say('mill-keeper', 'The travelling student. Heard of you. Mind the wheel anyway.')],
    [say('mill-keeper', 'Well. A ranked trainer at my mill. The wheel’s still not impressed.')],
  ),
  say('mill-keeper', 'Floods reach us second. The wheel turns in mud for a month after.'),
  say(
    'mill-keeper',
    'Gates downstream would suit me. So would the silt, for my fields.',
    'Weather’s never simple.',
  ),
]);

const saltreach = scene('tidewater-saltreach', R, TW.arrived, [
  say('salt-panner', 'Spring tides wash our pans back into the sea. Gates would save us a fortune.'),
  say(
    'salt-panner',
    'Then again, the silt keeps the flats where they are. Depends who you ask.',
    'I ask everyone.',
  ),
]);

const deltaCrown = scene('tidewater-delta-crown', R, TW.guildMet, [
  say(
    'surveyor-hollin',
    'Don’t mind me. Measuring the channel, for the berth. The Ministry likes to know things.',
  ),
  say('surveyor-hollin', 'Forty-two feet at low water. Splendid. Good day to you.'),
]);

/** Tidewater's scenes, in the order the stub driver tries them. */
export const TIDEWATER_SCENES: readonly StoryScene[] = [
  arrival,
  guild,
  orderCell,
  flood,
  mosaic,
  confrontation,
  resolution,
  championship,
  handoff,
  mill,
  saltreach,
  deltaCrown,
];
