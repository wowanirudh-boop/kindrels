/**
 * Canopy Ruins, "The Loom" (bible §4.6; no local villain): the five-beat spine, the
 * championship lead-in and the handoff.
 *
 *   Arrival       canopy-arrival           Rootfall; the first region's partner; arrival slot
 *   Problem       canopy-council           Amaro and the Council at the warden lodge, day seven
 *   Escalation    canopy-river             the change spreads down the river; nine days; mid slot
 *                 canopy-dig               Achterberg at the Sinkward dig; the Loom is running
 *   (clue)        canopy-loom              the inscription, and the Ministry copying it: `loom-engine`
 *   Confrontation canopy-guardian          the Loom's guardian (a forced-evolved ancient; not captured)
 *   Resolution    canopy-migration         the Loom stopped; the migration resumes; story done
 *   Championship  canopy-championship      Sunspire; pre-championship slot
 *   Handoff       canopy-handoff           Achterberg's rubbing for the Atlas board
 *
 * plus three short optional scenes (Highbough's arrival, the Ministry's survey camp on the
 * aqueduct, Sunspire's arrival). Every scene reads and sets only `canopy-` flags, the runtime's
 * `story-count` and the rivals' beat flags, so it plays in any region order (bible §1 rule 1).
 * No line names another standard region.
 *
 * Canopy has no faction leader and no local lead standing in for one, so the confrontation's
 * tone choice sets no stance flag (bible §1: the stance belongs to confrontations with a leader;
 * the epilogue reads only the five leaders' stances).
 */
import { clueId } from '../../../../src/contracts/ids';
import type { StoryScene } from '../../../../src/contracts/story';
import {
  battle,
  byTier,
  championshipMarker,
  choose,
  clue,
  emit,
  rivalSlot,
  STORY_COUNT,
  say,
  scene,
  setFlag,
  setPieceBattle,
  when,
} from '../../../story/hub/script';
import { flavourAfterSlot } from './rivals';

const R = 'canopy';

/** The region's flags. `storyDone` is `story:canopy:done` in the bible's notation. */
export const CN = {
  arrived: 'canopy-arrived',
  councilMet: 'canopy-council-met',
  helpAsked: 'canopy-help-asked',
  digMet: 'canopy-dig-met',
  clue: 'canopy-clue',
  loomStopped: 'canopy-loom-stopped',
  storyDone: 'canopy-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('canopy')`). */
  championship: 'canopy-championship-complete',
  handoffDone: 'canopy-handoff-done',
} as const;

export const CANOPY_CLUE = clueId('loom-engine');

/**
 * The event that asks the creatures system to offer the first partner (the same event name
 * Tidewater emits). It fires only in the player's first region (count 0).
 */
export const CANOPY_STARTER_OFFER_EVENT = 'starter-offer';

/** The gate of the arrival's first-partner block: the player's first region. */
export const CANOPY_STARTER_GATE = `${STORY_COUNT} == 0`;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * The guardian is a wild ancient met as a boss battle and never captured in the story (bible §1
 * rule 6).
 */
export const CANOPY_TRAINERS = {
  councilWarden: 'canopy-council-warden',
  guardian: 'canopy-loom-guardian',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('canopy-arrival', R, 'true', [
  byTier(
    [
      say(
        'ranger-fenn',
        'Welcome to Mossgate, the gate of the Canopy Ruins.',
        'You’ll be the Atlas student.',
      ),
    ],
    [
      say(
        'ranger-fenn',
        'An Atlas student with a few regions behind them. Word climbs fast in the canopy.',
        'Welcome to Mossgate.',
      ),
    ],
    [say('ranger-fenn', 'The trainer from the rankings, at our gate! Welcome to Mossgate.')],
  ),
  when(CANOPY_STARTER_GATE, [
    say('ranger-fenn', 'The professor wrote ahead. Every Atlas student meets someone young on day one.'),
    say('ranger-fenn', 'The fern nursery is right behind me. Kneel down. Let them sniff your sleeve.'),
    emit(CANOPY_STARTER_OFFER_EVENT, { region: R }),
    say('ranger-fenn', 'There. It picked you as much as you picked it. Good start.'),
  ]),
  say(
    'ranger-fenn',
    'This is ruin country: old stone under giant trees.',
    'Watch your head. The roots grow at eye level.',
  ),
  say(
    'ranger-fenn',
    'Bad timing, though. The great migration is a week late, and the canopy is too quiet.',
    'Since the sinkhole fell in at Sinkward, the wild ones act strange.',
  ),
  say(
    'ranger-fenn',
    'Tired team? The red roof by this gate is the mending house. Rest is free.',
    'Every town here has one.',
  ),
  say(
    'ranger-fenn',
    'The first hall is in Rootfall, just east. Its master uses Bug and Grass types.',
    'Fire and Air moves hit both hard.',
  ),
  say(
    'ranger-fenn',
    'So: head east to Rootfall and try the hall. Fernroot Trail, past it, is full of wild ones.',
    'Then the council at Highbough wants to talk about the quiet.',
  ),
  rivalSlot('arrival'),
  ...flavourAfterSlot(),
  setFlag(CN.arrived),
]);

const council = scene('canopy-council', R, CN.arrived, [
  byTier(
    [
      say(
        'amaro',
        'Speaker Ruel Amaro, for the Canopy Council. You’re new to us.',
        'Sit; the council feels you should.',
      ),
    ],
    [say('amaro', 'The Atlas student. We have heard of you, even up here. Sit, please.')],
    [say('amaro', 'A ranked trainer at our lodge. The council feels honoured, and a little underdressed.')],
  ),
  say('amaro', 'When the migration stops, the canopy goes quiet. Then the towns do.'),
  say('amaro', 'The herds should be crossing the aqueduct by now. They reach the river and turn back.'),
  say('amaro', 'And the wild ones near Sinkward have changed overnight. Too big, too fast, and frightened.'),
  say(
    'amaro',
    'Some of us blame the sinkhole. Some blame the university’s dig. Some blame the weather.',
    'We are on day seven.',
  ),
  choose(
    ['What do you think?', 'Can I help?', 'Day seven?'],
    [
      [say('amaro', 'I think the dig found something old that should have stayed asleep. I am one voice.')],
      [say('amaro', 'The council has not decided to ask. I have decided to hope you’ll offer.')],
      [say('amaro', 'The council once took a month over a bridge. It is a very good bridge.')],
    ],
  ),
  say('warden-tolley', 'Speaker, if the student goes near the changed ones, they’d best be ready.', 'May I?'),
  say('amaro', 'The council feels that is wise. Gently, warden.'),
  say(
    'warden-tolley',
    'The changed ones do not tire. Stay standing for five exchanges.',
    'That is all I ask.',
  ),
  // A survive set piece (§17 v0.35): last five turns with a Kindrel standing.
  setPieceBattle(CANOPY_TRAINERS.councilWarden, 'story', { preset: 'story-survive' }, [
    say('warden-tolley', 'Steady hands. The changed ones will need that.'),
  ]),
  say(
    'amaro',
    'The boatwrights at Reefmouth watch the river. If the change is spreading, they’ll know.',
    'Would you ask them? The council will still be here. Talking.',
  ),
  say('warden-tolley', 'Take the east deck from the canopy plaza. The aqueduct runs straight to Reefmouth.'),
  setFlag(CN.councilMet),
]);

const river = scene('canopy-river', R, CN.councilMet, [
  say(
    'boatwright-sallow',
    'You came along the aqueduct? Then you saw the herds turn back.',
    'They won’t cross water that sounds like this.',
  ),
  say(
    'boatwright-sallow',
    'Listen. Under the harbour. A hum, like a loom running in the next room.',
    'It comes up the river caves, from Sinkward way.',
  ),
  say(
    'boatwright-sallow',
    'Three of my skiff-pullers changed last night. Didn’t ask to. Didn’t want to.',
    'They won’t look at me now.',
  ),
  choose(
    ['Where are they?', 'Were they ready?'],
    [
      [say('boatwright-sallow', 'In the boathouse, by the stove. Resting. Scared of their own new shape.')],
      [say('boatwright-sallow', 'Not even close. Change comes when they’re ready. This came anyway.')],
    ],
  ),
  say('amaro', 'Atlas student! I came down by skiff. The river is louder than the reports.'),
  say('amaro', 'The council has talked for nine days. We agree: please help.'),
  say(
    'amaro',
    'Dr Achterberg runs the university dig at Sinkward. Whatever woke, she found it first.',
    'Take the north road out of town, through the scrub, then west.',
  ),
  rivalSlot('mid'),
  ...flavourAfterSlot(),
  setFlag(CN.helpAsked),
]);

const dig = scene('canopy-dig', R, CN.helpAsked, [
  say('achterberg', 'You’re the Atlas student? Margo sent you? Professor Ashdown, I mean. Sorry.'),
  say(
    'achterberg',
    'Dr Imani Achterberg. This is the find of the century and it’s eating the forest.',
    'Brilliant. Terrible.',
  ),
  say(
    'achterberg',
    'When the sinkhole fell in, it opened a chamber. Wheels, frames, threads of stone.',
    'A loom. And it started running on its own.',
  ),
  say('achterberg', 'Every Kindrel near it changes. Not when it’s ready. Whenever the Loom says so.'),
  choose(
    ['Can we stop it?', 'Who built it?'],
    [
      [say('achterberg', 'Probably! Footnote: I have no idea how. There’s an inscription by the frame.')],
      [say('achterberg', 'The ruin-builders, the pyramid people. There’s an inscription by the frame.')],
    ],
  ),
  say('achterberg', 'The Ministry surveyors went down this morning. Very polite. Very many notebooks.'),
  say(
    'achterberg',
    'Get a lantern from the lamplighter, then take the cellar stair by the hole.',
    'I’ll meet you in the loom chamber, at the bottom.',
  ),
  setFlag(CN.digMet),
]);

const loom = scene('canopy-loom', R, CN.digMet, [
  say('achterberg', 'Here. Look at the frame. Those aren’t threads. They’re veins of Astra stone.'),
  say('surveyor-vell', 'Doctor. Atlas student. Don’t mind us; we are copying the inscription.'),
  say('achterberg', 'The Ministry of Works, surveying ruins. Who sends surveyors to ruins?'),
  say('surveyor-vell', 'People who like to know where things are, doctor. We have what we need. Good day.'),
  choose(
    ['Read the inscription.', 'Watch the surveyors go.'],
    [
      [say('achterberg', 'Yes. Help me with the old script; your eyes are younger than mine.')],
      [say('achterberg', 'Let them go. They copied every line. Help me read it before they do.')],
    ],
  ),
  say(
    'achterberg',
    '“We wove the spark faster than life could weave it.',
    'Our Kindrels grew strong, and hollow.”',
  ),
  say('achterberg', '“The first thread came from First Wilds.', 'Whoever finds this: let the Loom sleep.”'),
  say('achterberg', 'Margo taught me to ask what a thing was for. This was for forcing change.'),
  clue(CANOPY_CLUE),
  setFlag(CN.clue),
]);

const guardian = scene('canopy-guardian', R, CN.clue, [
  say('achterberg', 'Something’s moving behind the frame. Stay close to me. Closer than that.'),
  say(
    'achterberg',
    'Oh. Look at it. Stone grown right through its hide, and eyes like an empty window.',
    'It’s been guarding this Loom since before the pyramid.',
  ),
  say('achterberg', 'Forced to change, again and again, until nothing was left but the job.'),
  choose(
    ['Calm it.', 'Hold it back from the frame.'],
    [
      [say('achterberg', 'Gently, then. It’s frightened, not cruel. Show it the Loom can stop.')],
      [say('achterberg', 'Keep it off the frame and I’ll find the brake. There’s always a brake.')],
    ],
  ),
  battle(CANOPY_TRAINERS.guardian, 'boss', [
    say('achterberg', 'It’s lying down. It isn’t hurt. I think it’s just tired.'),
    say('achterberg', 'The brake! Pull with me, on three. One, two…'),
    say('achterberg', 'The hum’s stopped. Listen. It’s quiet all the way up the river.'),
    say(
      'achterberg',
      'Leave the guardian be. It isn’t ours to take.',
      'Come on. Back up the stair to the rim. You’ll want to see this.',
    ),
    setFlag(CN.loomStopped),
  ]),
]);

const migration = scene('canopy-migration', R, CN.loomStopped, [
  say('amaro', 'Atlas student! Up here, on the rim. Quickly; the council would hate for you to miss it.'),
  say('amaro', 'Watch. Here they come. The whole sky, moving at once.'),
  say('achterberg', 'Thousands of them. Every one the shape it chose. That’s how change should look.'),
  choose(
    ['It’s beautiful.', 'About time.'],
    [
      [say('amaro', 'It is. The council will take six days to say thank you. I’m saying it now.')],
      [say('amaro', 'Nine days of talk, and you did it in one. The council feels slightly embarrassed.')],
    ],
  ),
  say('surveyor-vell', 'Speaker. Doctor. The Ministry thanks you both. We have what we came for.'),
  say('achterberg', 'They copied every line of that inscription. I’d like to know who reads it.'),
  say('amaro', 'Then ask. The canopy remembers who helped. Go well, Atlas student.'),
  say(
    'amaro',
    'Sunspire’s championship can open now. Go north over Frostcap and the caldera.',
    'The lava tubes come up right under the arena.',
  ),
  setFlag(CN.storyDone),
]);

const championship = scene('canopy-championship', R, CN.storyDone, [
  byTier(
    [say('gatekeeper-ines', 'Sunspire welcomes a new challenger! Up the vent stair, no less. Brave.')],
    [
      say(
        'gatekeeper-ines',
        'A challenger with halls in other regions behind them! Sunspire is warm for you.',
      ),
    ],
    [say('gatekeeper-ines', 'From the world rankings, at our gate! Sunspire, make some noise!')],
  ),
  say(
    'gatekeeper-ines',
    'Sixty-four trainers. One bracket. The High Council waits at the top,',
    'and the champion waits above them.',
  ),
  say('achterberg', 'I closed the dig for the day. Footnote: I have never seen a championship. Go on, then.'),
  rivalSlot('preChampionship'),
  ...flavourAfterSlot(),
  say('gatekeeper-ines', 'Challenger, take your place!'),
  battle(CANOPY_TRAINERS.championship, 'championship', [
    setFlag(CN.championship),
    say('gatekeeper-ines', 'The Canopy championship is decided! Sunspire, your new champion!'),
  ]),
]);

const handoff = scene('canopy-handoff', R, CN.championship, [
  say('achterberg', 'Before you go. A rubbing of the inscription, for the Atlas board.'),
  say(
    'achterberg',
    'Give it to Margo. Professor Ashdown. Ask her what the builders were trying to make,',
    'and whether anyone has tried since.',
  ),
  choose(
    ['I will.', 'Come and give it to her yourself.'],
    [
      [say('achterberg', 'Good. Tell her I wrote the labels myself. She’ll know what that means.')],
      [say('achterberg', 'And leave my Loom alone with the Ministry’s notebooks? Next term. Maybe.')],
    ],
  ),
  setFlag(CN.handoffDone),
]);

// Optional scenes: short, by reputation tier where a local greets the player.
const highbough = scene('canopy-highbough', R, CN.arrived, [
  byTier(
    [say('runner-pia', 'Up the ladder and mind the gap! Welcome to Highbough.')],
    [say('runner-pia', 'Oh, you’re the travelling student! Welcome to Highbough. Mind the gap.')],
    [say('runner-pia', 'A ranked trainer, on my walkway! Welcome to Highbough. Mind the gap anyway.')],
  ),
  say(
    'runner-pia',
    'The council sits at the warden lodge, on the east walkway. I run their messages.',
    'Today’s message is: still talking. Climb up with a line and see for yourself.',
  ),
]);

const surveyCamp = scene('canopy-survey-camp', R, CN.councilMet, [
  say('surveyor-vell', 'Good day. Surveyor Vell, Ministry of Works. Mind the tripod.'),
  say(
    'surveyor-vell',
    'We are mapping the old aqueduct. And the new hole at Sinkward, and what is under it.',
  ),
  choose(
    ['Why the Ministry?', 'What is under it?'],
    [
      [say('surveyor-vell', 'The Ministry likes to know where things are. It is what we do.')],
      [
        say(
          'surveyor-vell',
          'Old stonework, I’m told. The university is very excited. We are merely thorough.',
        ),
      ],
    ],
  ),
  say('surveyor-vell', 'Good day to you.'),
]);

const sunspire = scene('canopy-sunspire', R, CN.arrived, [
  say('gatekeeper-ines', 'Up through the lava tubes? Most folk take the long way. Welcome to Sunspire.'),
  when(
    CN.storyDone,
    [
      say(
        'gatekeeper-ines',
        'The sky’s moving again, so the bracket is open. Come and find me at the court.',
      ),
    ],
    [
      say(
        'gatekeeper-ines',
        'Championship sign-ups open once the canopy settles.',
        'Nobody battles well with the sky that quiet.',
      ),
    ],
  ),
]);

/** Canopy's scenes, in the order the stub driver tries them. */
export const CANOPY_SCENES: readonly StoryScene[] = [
  arrival,
  council,
  river,
  dig,
  loom,
  guardian,
  migration,
  championship,
  handoff,
  highbough,
  surveyCamp,
  sunspire,
];
