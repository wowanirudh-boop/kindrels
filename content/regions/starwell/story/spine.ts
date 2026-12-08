/**
 * Starwell Desert, "Stone Rush" (bible §4.4; no local villain): the five-beat spine, the
 * championship lead-in and the handoff.
 *
 *   Arrival       starwell-arrival          Oasis Rest; the first region's partner; arrival slot
 *   Problem       starwell-caravan          Duneward's camp at the salt lake: the wells are dropping
 *                 starwell-claim            Moreno's claim at the crater; the crates for "S." (Ascendancy, in part)
 *                 starwell-observatory      Quell in Starwell: survey, petition, the tombs' old record
 *   Escalation    starwell-guardian-wakes   the tomb guardian wakes and rages; the diggers get out; mid slot
 *   (clue)        starwell-star-chart       the vault charts: `star-chart`
 *   Confrontation starwell-confrontation    Moreno's crew at the dais; stance choice; the guardian (wild boss)
 *   Resolution    starwell-resolution       the stone charter; the last crate for "S." cancelled; story done
 *   Championship  starwell-championship     the observatory arena; pre-championship slot
 *   Handoff       starwell-handoff          Quell lends a copy of the chart for the Atlas board
 *
 * plus five short arrivals (Canyonmouth, Grassreach, Fogwharf, Starwell, the arena). Every scene
 * reads and sets only `starwell-` flags, the runtime's `story-count`, the rivals' beat flags and,
 * for one optional line, `hub-chapter-4-done` (bible §1 rule 1 and §4.4), so it plays in any
 * region order. No line names another region.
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

const R = 'starwell';

/** The region's flags. `storyDone` is `story:starwell:done` in the bible's notation. */
export const SW = {
  arrived: 'starwell-arrived',
  caravanMet: 'starwell-caravan-met',
  claimMet: 'starwell-claim-met',
  observatoryMet: 'starwell-observatory-met',
  guardianWoke: 'starwell-guardian-woke',
  clue: 'starwell-clue',
  heard: 'starwell-stance-heard',
  opposed: 'starwell-stance-opposed',
  guardianCalmed: 'starwell-guardian-calmed',
  storyDone: 'starwell-story-done',
  /** The world's championship flag (`championshipFlag('starwell')`). */
  championship: 'starwell-championship-complete',
  handoffDone: 'starwell-handoff-done',
} as const;

/** The one hub flag Starwell reads, for an optional line only (bible §1 rule 1, §4.4). */
export const CONFESSION_FLAG = 'hub-chapter-4-done';

export const STARWELL_CLUE = clueId('star-chart');

/**
 * The event that asks the creatures system to offer the first partner. It fires only in the
 * player's first region (count 0), whichever region that is (bible §3, chapter 0). The same
 * event Tidewater emits.
 */
export const STARTER_OFFER_EVENT = 'starter-offer';

/** The gate of the arrival's first-partner block: the player's first region. */
export const STARTER_GATE = `${STORY_COUNT} == 0`;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * The tomb guardian is a story legendary fought as a one-Kindrel trainer battle, never captured
 * in the story (bible §1 rule 6; content/endgame/storyLegendaries.ts).
 */
export const STARWELL_TRAINERS = {
  claimForeman: 'starwell-claim-foreman-rusk',
  tombGuardian: 'starwell-tomb-guardian',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('starwell-arrival', R, 'true', [
  byTier(
    [
      say(
        'oasis-keeper',
        'Water first, questions after. Welcome to Oasis Rest.',
        'You’re the Atlas student.',
      ),
    ],
    [
      say(
        'oasis-keeper',
        'An Atlas student with a few halls behind you. The caravans talk.',
        'Welcome to Oasis Rest.',
      ),
    ],
    [say('oasis-keeper', 'From the rankings, at my well! Welcome to Oasis Rest.', 'Water first, anyway.')],
  ),
  when(STARTER_GATE, [
    say('oasis-keeper', 'The professor wrote ahead. Every Atlas student meets someone young here.'),
    say('oasis-keeper', 'The little ones sleep in the shade by the pool. Sit with them a while.'),
    emit(STARTER_OFFER_EVENT, { region: R }),
    say('oasis-keeper', 'It came to you on its own. Good. Out here, that matters.'),
  ]),
  say('oasis-keeper', 'My well has dropped a hand’s width this month.', 'Never in my life has it done that.'),
  say(
    'oasis-keeper',
    'They found star-stone in the crater, and now they blast for it.',
    'The ground hums at night.',
  ),
  say(
    'oasis-keeper',
    'Duneward’s caravan camps by the salt lake, south of town.',
    'Go and hear them out. They’ll tell it better.',
  ),
  rivalSlot('arrival'),
  ...flavourAfterSlot(),
  setFlag(SW.arrived),
]);

const caravan = scene('starwell-caravan', R, SW.arrived, [
  byTier(
    [say('caravan-lead', 'Hesper Vale. I lead Duneward. Such as it is, this week.')],
    [say('caravan-lead', 'Hesper Vale, Duneward. I know your name. Sit, there’s tea.')],
    [say('caravan-lead', 'A ranked trainer at our fire. Hesper Vale. Duneward is honoured.')],
  ),
  say('caravan-lead', 'Duneward was a stone town for three hundred years.', 'Now it’s a town of wagons.'),
  say('caravan-lead', 'The old wells cracked. The salt came up.', 'We packed what we could carry.'),
  say('caravan-lead', 'The prospectors blast at the crater every morning. The wells crack every evening.'),
  choose(
    ['Who started the digging?', 'Can the wells be fixed?', 'Where will you go?'],
    [
      [say('caravan-lead', 'Dez Moreno’s claim company. He’s not cruel. He’s just loud, and in a hurry.')],
      [say('caravan-lead', 'The observatory says maybe, if the blasting stops. Nobody stops for maybe.')],
      [say('caravan-lead', 'Where the water is. Wherever that turns out to be.')],
    ],
  ),
  say(
    'caravan-lead',
    'See the crater for yourself. It’s in the Ember Fields,',
    'up the slot canyon east of Canyonmouth. Moreno talks to anyone.',
  ),
  say(
    'caravan-lead',
    'You’ll need a grapple line for the canyon wall.',
    'The guide in Canyonmouth has them.',
  ),
  setFlag(SW.caravanMet),
]);

const claim = scene('starwell-claim', R, SW.caravanMet, [
  byTier(
    [say('moreno', 'Dez Moreno, Crater Claim Company! Welcome, friend. Mind the cinders.')],
    [say('moreno', 'Friend! I’ve read about you. Come see the richest hole in the desert.')],
    [say('moreno', 'A ranked trainer at my claim! Friend, this is the best day of my week.')],
  ),
  say('moreno', 'Star-stone. A whole seam of it, right there in the crater.'),
  say('moreno', 'Two years ago these towns were dying.', 'Now the diggers eat meat on weekdays.'),
  say('claim-foreman', 'Crates nine to fourteen sealed, boss. Same label as always.'),
  say('moreno', 'One buyer takes all of it, by air. Pays in full, on time. Signs only “S.”'),
  choose(
    ['Who is S.?', 'The wells are cracking.', 'Where do the crates go?'],
    [
      [say('moreno', 'A man who pays on time. I don’t ask the rest, friend.')],
      [say('moreno', 'Wells crack in a dry year. Every year is a dry year. You can’t blame stone.')],
      [say('moreno', 'An address on no map I own. The airship knows the way. That’s its job.')],
    ],
  ),
  when(CONFESSION_FLAG, [
    say('moreno', 'You’ve gone quiet, friend. Does that letter mean something to you?'),
  ]),
  say('claim-foreman', 'Boss wants to know if you battle as well as you ask. So do I.'),
  battle(STARWELL_TRAINERS.claimForeman, 'story', [
    say('claim-foreman', 'Fair enough. You’ve got more grit than my sieve.'),
  ]),
  say(
    'moreno',
    'The observatory folk say we’re cracking their tombs.',
    'Their town is Starwell, north up the range. Go and hear them.',
  ),
  say('moreno', 'Then come back and tell me who’s right.', 'I’m paying for lunch either way.'),
  setFlag(SW.claimMet),
]);

const observatory = scene('starwell-observatory', R, SW.claimMet, [
  byTier(
    [say('quell', 'Director Quell. You’re the Atlas student. Ashdown’s, are you? Sit. Touch nothing.')],
    [say('quell', 'Director Quell. You have a few regions behind you. Good. You’ll listen faster.')],
    [say('quell', 'Director Quell. The ranked student. I hope the rankings taught you patience.')],
  ),
  say('quell', 'Every blast at the crater shakes the sun tombs.', 'Our seismograph counts them.'),
  say('quell', 'Forty-one this month. Thirty-nine. I recounted.'),
  say('quell', 'The tombs hold the old wells. You can dig a tomb once. After that it’s a hole.'),
  say('quell', 'I’ve petitioned the towns. Moreno signs everything I send him, unread.'),
  choose(
    ['Moreno saved those towns.', 'What do you want stopped?', 'What’s in the tombs?'],
    [
      [say('quell', 'He did. I said so in the petition. He didn’t read that part either.')],
      [say('quell', 'Not the digging. The digging everywhere. A line on a map would do.')],
      [say('quell', 'Water channels, sun-clocks, and a dais the builders kept clear for something.')],
    ],
  ),
  say('quell', 'The tomb-builders wrote of a keeper under the dais. A sleeper.'),
  say(
    'quell',
    'Check the tomb seals for me. The stair is by the salt lake.',
    'Take a glow lantern from Grassreach. Wake nothing.',
  ),
  setFlag(SW.observatoryMet),
]);

const guardianWakes = scene('starwell-guardian-wakes', R, SW.observatoryMet, [
  say('digger', 'Atlas! Down here! The blast broke our tunnel into the galleries!'),
  say('digger', 'There’s something under the dais. Something big. And it’s angry.'),
  say('digger', 'It’s standing up! The whole gallery is shaking!'),
  say('digger', 'Four of my crew are cut off past the dais.', 'They’re frightened stiff.'),
  choose(
    ['Draw its eye. Let the diggers run.', 'Lead them out through the water channels.'],
    [
      [say('digger', 'It’s turning to you. Go, everyone, go!')],
      [say('digger', 'The old channels still hold. Follow the student!')],
    ],
  ),
  say('digger', 'Two, three, four. All out. It’s gone back into the dark, but it’s not asleep.'),
  say('moreno', 'My people! Are they… they’re out. Thank you, friend. Thank you.'),
  say('moreno', 'I didn’t know there was anything down there. I swear it.'),
  choose(
    ['You know now.', 'The wells are its home.', 'Stop blasting until we know more.'],
    [
      [say('moreno', 'I do. I don’t like knowing it.')],
      [say('moreno', 'And my diggers’ wages are theirs. Both true. I hate that.')],
      [say('moreno', 'A day. I can give a day. After that the buyer starts writing letters.')],
    ],
  ),
  rivalSlot('mid'),
  ...flavourAfterSlot(),
  say('moreno', 'Quell keeps old charts in the starfall vault,', 'in the rocks on the Observatory Range.'),
  say('moreno', 'If anyone wrote down how to calm that thing, it’s them.', 'Go. I’ll keep my crews out.'),
  setFlag(SW.guardianWoke),
]);

const starChart = scene('starwell-star-chart', R, SW.guardianWoke, [
  say('quell', 'You woke it. No, the blasting woke it. You got everyone out. I heard.'),
  say(
    'quell',
    'These charts are three hundred years old.',
    'Look: a line across the sky, falling. The Starfall.',
  ),
  say(
    'quell',
    'And here, pieces breaking off. Most came down.',
    'These ones, the builders marked as staying.',
  ),
  say('quell', 'The Starfall came from there. And some of it never came down.'),
  choose(
    ['Copy the falling star.', 'Copy the pieces that stayed.'],
    [
      [say('quell', 'Good hand. Copy the pieces too. Your professor will ask about them.')],
      [say('quell', 'Sharp eyes. Take the path of the fall as well. One is no use without the other.')],
    ],
  ),
  clue(STARWELL_CLUE),
  setFlag(SW.clue),
  say(
    'quell',
    'The note in the margin: “The keeper rests while the wells',
    'are quiet. Do not dig the wells.”',
  ),
  say('quell', 'Simple. They wrote it for us, I think.'),
  say(
    'quell',
    'Moreno’s crews mean to seal the guardian in.',
    'Meet me at the guardian’s dais in the sun tombs, before they do.',
  ),
]);

const confrontation = scene('starwell-confrontation', R, SW.clue, [
  say('moreno', 'Friend. Director. The charges are set.', 'We wall it in and go back to work.'),
  say('quell', 'Wall it in and you crack every well under Duneward.', 'The builders’ note says so.'),
  say('moreno', 'This desert was dying two years ago.', 'I can’t send three hundred diggers home on a note.'),
  choose(
    ['Hear him out.', 'Stand firm.'],
    [
      [
        setFlag(SW.heard),
        clearFlag(SW.opposed),
        say(
          'moreno',
          'Thank you. The stone fed this desert. I won’t pretend it didn’t.',
          'Calm it, then. If you can, we’ll talk about lines on maps.',
        ),
      ],
      [
        setFlag(SW.opposed),
        clearFlag(SW.heard),
        say('moreno', 'Firm, is it? All right. Show me there’s another way, and I’ll pull the charges.'),
      ],
    ],
  ),
  say('quell', 'It’s coming up. Steady. It isn’t angry at you. It’s angry at the noise.'),
  battle(STARWELL_TRAINERS.tombGuardian, 'boss', [
    say('quell', 'It’s settling. Back under the dais. Listen: the wells are quiet. So is it.'),
    say('moreno', '…I’ll pull the charges. Every one of them.'),
    setFlag(SW.guardianCalmed),
  ]),
]);

const resolution = scene('starwell-resolution', R, SW.guardianCalmed, [
  say('quell', 'A charter, then. Where the stone may be dug, and where it may not. In ink.'),
  say('moreno', 'Ink is fine. My diggers get paid first. That goes on the first line.'),
  choose(
    ['Dig the crater rim, never the tombs.', 'Dig only where the charts say no wells run.'],
    [
      [say('quell', 'The rim. Yes. The seam is richest there anyway, Moreno. I checked. Twice.')],
      [say('quell', 'The charts again. I like this student. Moreno, sign under the well line.')],
    ],
  ),
  say('claim-foreman', 'Boss. The airship’s here for crates fifteen to twenty. Same label.'),
  say(
    'moreno',
    'Signed, grumbling. And send that airship back empty.',
    'Tell “S.” the desert has a charter now. Last shipment’s cancelled.',
  ),
  say('caravan-lead', 'The wells will fill again, given time. Duneward can stop where it stands.'),
  when(
    SW.heard,
    [say('moreno', 'You listened to me first. Not many do, friend. I won’t forget it.')],
    [say('moreno', 'You stood your ground against me. Fair. My grandmother would have liked you.')],
  ),
  say(
    'quell',
    'The desert’s business is settled. The observatory arena in Starwell',
    'will open its bracket to you now. Go when you’re ready.',
  ),
  setFlag(SW.storyDone),
]);

const championship = scene('starwell-championship', R, SW.storyDone, [
  byTier(
    [say('arena-marshal', 'The observatory arena welcomes a new challenger! From the Atlas Project!')],
    [say('arena-marshal', 'A challenger with halls in other regions behind them! Starwell is watching!')],
    [say('arena-marshal', 'From the world rankings, under our open roof! Starwell, let them hear you!')],
  ),
  say(
    'arena-marshal',
    'Sixty-four trainers. One bracket. The High Council waits at the top,',
    'and the champion waits above them.',
  ),
  say('moreno', 'The company bought a row of seats. Win, and dinner’s on me. Lose, and it still is.'),
  rivalSlot('preChampionship'),
  ...flavourAfterSlot(),
  say('arena-marshal', 'Challenger, take your place!'),
  battle(STARWELL_TRAINERS.championship, 'championship', [
    setFlag(SW.championship),
    say('arena-marshal', 'The Starwell championship is decided! Under the stars, a new champion!'),
  ]),
]);

const handoff = scene('starwell-handoff', R, SW.championship, [
  say('quell', 'A copy of the chart, for your professor’s board. I want it back. Eventually.'),
  say('quell', 'Ask her about the pieces that stayed in the sky. Then write and tell me.'),
  choose(
    ['I will.', 'Come and ask her yourself.'],
    [
      [say('quell', 'Good. Clear skies on the way out.')],
      [say('quell', 'Leave the observatory? With Moreno next door? …One day. Perhaps.')],
    ],
  ),
  setFlag(SW.handoffDone),
]);

// Town arrivals: short, optional, by reputation tier.
const canyonmouth = scene('starwell-canyonmouth', R, SW.arrived, [
  byTier(
    [say('canyon-guide', 'New boots? The canyon eats new boots. Welcome to Canyonmouth.')],
    [say('canyon-guide', 'The travelling student. Heard of you. The canyon hasn’t. Welcome.')],
    [say('canyon-guide', 'A ranked trainer in Canyonmouth. The walls are still taller than you.')],
  ),
  say('canyon-guide', 'Since the blasting started, the red wall sheds a rock a day.'),
  say(
    'canyon-guide',
    'The hall here trains Rock types.',
    'Grapple lines for the slot canyon are in my crate.',
  ),
]);

const grassreach = scene('starwell-grassreach', R, SW.arrived, [
  say('grassreach-lamplighter', 'The sun-clock pillars run three minutes slow since the crater shook.'),
  say(
    'grassreach-lamplighter',
    'The diggers say three minutes is nothing.',
    'The observatory says it’s everything.',
  ),
  say('grassreach-lamplighter', 'Going into the sun tombs? Take a glow lantern from my crate.'),
]);

const fogwharf = scene('starwell-fogwharf', R, SW.arrived, [
  say('harbourmaster', 'No ship has carried star-stone through this harbour. Not one crate.'),
  say('harbourmaster', 'It all goes by air, inland, over the fog.', 'Whoever buys it doesn’t like harbours.'),
]);

const starwellTown = scene('starwell-dome-city', R, SW.arrived, [
  say('dome-apprentice', 'Welcome to Starwell. The Director is in the dome. She is always in the dome.'),
  say('dome-apprentice', 'Visitors by arrangement.', 'No arrangement? Look busy and follow me to the dome.'),
]);

const venue = scene('starwell-venue', R, SW.arrived, [
  say('arena-marshal', 'The observatory arena. We battle under the open roof, whenever the sky is clear.'),
  when(
    SW.storyDone,
    [
      say(
        'arena-marshal',
        'The desert’s business is settled. Speak to me when you’re ready for the bracket.',
      ),
    ],
    [
      say(
        'arena-marshal',
        'The bracket opens once the desert’s business is settled.',
        'The Director’s orders, and Moreno’s. The only thing they agree on.',
      ),
    ],
  ),
]);

/** Starwell's scenes, in the order the stub driver tries them. */
export const STARWELL_SCENES: readonly StoryScene[] = [
  arrival,
  caravan,
  claim,
  observatory,
  guardianWakes,
  starChart,
  confrontation,
  resolution,
  championship,
  handoff,
  canyonmouth,
  grassreach,
  fogwharf,
  starwellTown,
  venue,
];
