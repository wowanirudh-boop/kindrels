/**
 * Sky Shelf, "The Lift" (bible §4.7; chapter 6): the five-beat spine, the championship lead-in
 * and the handoff.
 *
 *   Arrival       sky-shelf-arrival          Anchorrest; Corrigan; the islands are sinking
 *   Problem       sky-shelf-academy          Driftmere; the academy's offer; Theo joins the lab
 *   Escalation    sky-shelf-lattice          Lattice; the forced Kindrels; Cassia refuses the academy
 *                 sky-shelf-lab              the Lattice Works door; the player gets in
 *                 sky-shelf-lab-core         the lab core; the pens; Theo stays inside
 *                 sky-shelf-falls            the Wardens' marker stone: the mines sink the islands
 *                 sky-shelf-root-door        Undershore; the Ministry's engines; the ore rigs stopped
 *   Confrontation sky-shelf-confrontation    Strand at Halo Spire; stance choice
 *   Resolution    sky-shelf-resolution       Strand's three truths; Theo's ledger; the Shelf holds
 *   Championship  sky-shelf-championship     Halo Spire's championship
 *   Handoff       sky-shelf-handoff          the freed lifts; the ledger to the professor
 *
 * Sky Shelf is always the sixth expedition (count 5): every standard region and chapter 5 are
 * done before it opens, whatever their order. The scenes read only `sky-shelf-` flags and the
 * chapter 5 flag, never the count or a standard region's flags, so they play the same after all
 * 120 standard orders. Advanced regions open no rival slots (story lint); Theo and Cassia speak
 * here in their own advanced-region parts (bible §5.1).
 */
import { rivalId } from '../../../../src/contracts/ids';
import type { StoryScene } from '../../../../src/contracts/story';
import {
  battle,
  championshipMarker,
  choose,
  clearFlag,
  regard,
  say,
  scene,
  setFlag,
  when,
} from '../../../story/hub/script';

const R = 'sky-shelf';

/** The flag that opens Sky Shelf: chapter 5 (Convergence) has played. */
export const SKY_SHELF_OPEN = 'hub-chapter-5-done';

/** The region's flags. `storyDone` is `story:sky-shelf:done` in the bible's notation. */
export const SKY = {
  arrived: 'sky-shelf-arrived',
  academyMet: 'sky-shelf-academy-met',
  latticeMet: 'sky-shelf-lattice-met',
  labEntered: 'sky-shelf-lab-entered',
  labCoreSeen: 'sky-shelf-lab-core-seen',
  markerRead: 'sky-shelf-marker-read',
  rigsStopped: 'sky-shelf-rigs-stopped',
  heard: 'sky-shelf-stance-heard',
  opposed: 'sky-shelf-stance-opposed',
  strandBeaten: 'sky-shelf-strand-beaten',
  /** The handoff flag (arc.ts `REGION_OUTLINES`): the ledger that makes Iron Capital next. */
  ledger: 'sky-shelf-ledger',
  storyDone: 'sky-shelf-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('sky-shelf')`). */
  championship: 'sky-shelf-championship-complete',
  handoffDone: 'sky-shelf-handoff-done',
} as const;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * Cassia and the rig boss exist only for these scenes (trainers/story.ts).
 */
export const SKY_SHELF_TRAINERS = {
  cassia: 'sky-shelf-cassia',
  labSupervisor: 'sky-shelf-asc-gate-3',
  rigBoss: 'sky-shelf-rig-boss',
  strand: 'sky-shelf-asc-strand',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const THEO = rivalId('theo');
const CASSIA = rivalId('cassia');

const arrival = scene('sky-shelf-arrival', R, SKY_SHELF_OPEN, [
  say(
    'corrigan',
    'You came. Good. The university wrote: one student, a lot of questions.',
    'Pell Corrigan, chief of the Lift Wardens.',
  ),
  say('corrigan', 'Five regions behind you, they said. Up here that buys you a cup of tea. Strong tea.'),
  say('corrigan', "The islands drop a hand's width a month. Faster since spring."),
  say('corrigan', 'The academy on Halo Spire says it’s the weather.', 'The academy says a lot of things.'),
  choose(
    ['Why are they sinking?', 'Who runs the academy?', 'What can I do?'],
    [
      [say('corrigan', 'Astra stone holds us up. Something is taking the stone out. I’d like to know what.')],
      [
        say(
          'corrigan',
          'Dr Strand. Scholarships for island kids, Kindrels made strong in a week.',
          'Folk love him. Hard not to.',
        ),
      ],
      [say('corrigan', 'Walk the islands. Ask questions. You’ve done that five times already, I hear.')],
    ],
  ),
  say(
    'corrigan',
    'One more thing. The lift engines aren’t ours this season.',
    'Grey coats run them now. Ministry of Supply, they say.',
  ),
  say(
    'corrigan',
    'Starstone Hall is up the steps here, when you’re ready for it.',
    'Then Driftmere: the gondola leaves from the east end of Meadow Steps.',
  ),
  setFlag(SKY.arrived),
]);

const academy = scene('sky-shelf-academy', R, SKY.arrived, [
  say(
    'academy-recruiter',
    'Halo Spire academy! Scholarships for every islander!',
    'Stronger Kindrels in a week, not a season!',
  ),
  say('academy-recruiter', 'Why wait for a change when the academy can give it? Ask anyone in Lattice!'),
  say('theo', 'Oh! You crossed too. I’m about ninety percent sure that gondola runs on hope.'),
  say(
    'theo',
    'Strand’s lab claims a change in hours, not seasons.',
    'If that’s true, what we know about the spark is about half right.',
  ),
  say('theo', 'They’re hiring field assistants in the Lattice labs. I applied. I start tomorrow.'),
  choose(
    ['Be careful, Theo.', 'Find out what they really do.', 'That’s a bad idea.'],
    [
      [say('theo', 'Careful is my whole personality. Mostly.'), regard(THEO, 1)],
      [say('theo', 'That’s the plan. About eighty percent of the plan.'), regard(THEO, 1)],
      [say('theo', 'Probably. I’d still like to see it with my own eyes. Wouldn’t you?')],
    ],
  ),
  say('academy-recruiter', 'A friend of yours? Splendid! The academy welcomes curious minds.'),
  say(
    'theo',
    'See you in Lattice. It’s past Orchard Rise, up the cliff wall.',
    'The rigger here has grapple lines for the climb.',
  ),
  setFlag(SKY.academyMet),
]);

const lattice = scene('sky-shelf-lattice', R, SKY.academyMet, [
  say('ida-fenn', 'Visitor? Mind the cables. Half the town hauls stone for the labs now.'),
  say(
    'ida-fenn',
    'My Pip went in for a scholarship change. Came back twice the size.',
    'She doesn’t know my voice any more. She just stands where she’s put.',
  ),
  say('cassia', 'I saw the labs. I saw what comes out.', 'Strong. Brittle. Nobody behind the eyes.'),
  say('cassia', 'The academy offered me a place. A changed team. Ready in a week.'),
  say('cassia', 'I said no. That is not winning. That is skipping.'),
  choose(
    ['Good call.', 'Were you tempted?'],
    [[say('cassia', 'Obviously.')], [say('cassia', 'For a second. Then one looked at me. Nobody was home.')]],
  ),
  say('cassia', 'Battle me. I want to remember what a real one feels like.'),
  battle(
    SKY_SHELF_TRAINERS.cassia,
    'rival',
    [say('cassia', 'Noted. That one was earned.'), regard(CASSIA, 1)],
    [say('cassia', 'Earned. Both sides. Remember that.'), regard(CASSIA, 1)],
  ),
  say(
    'ida-fenn',
    'The labs are in the Works, behind the big door on the east side.',
    'They don’t take visitors. They took Pip, though.',
  ),
  setFlag(SKY.latticeMet),
]);

const lab = scene('sky-shelf-lab', R, SKY.latticeMet, [
  say('theo', 'You got in? Keep your voice down. I’m about sixty percent sure the guards like me.'),
  say(
    'theo',
    'They feed Astra stone to the spark. A dial, a hum, and the body changes.',
    'No battle behind it. No choice in it.',
  ),
  say('theo', 'It’s beautiful work. That’s the problem. Beautiful, and wrong.'),
  say('lab-supervisor', 'Assistant Brandt, who is this? No visitors past the door.'),
  say('lab-supervisor', 'Out. Or I’ll show you why the academy’s Kindrels need no seasons.'),
  battle(SKY_SHELF_TRAINERS.labSupervisor, 'story', [
    say('lab-supervisor', 'Earned strength. How quaint. The core can explain itself, then.'),
  ]),
  say('theo', 'The core is at the back of the Works. Come and look. Quietly.'),
  setFlag(SKY.labEntered),
]);

const labCore = scene('sky-shelf-lab-core', R, SKY.labEntered, [
  say('theo', 'This is the core. Every stone the rigs bring up from the hollow core comes through here.'),
  say('theo', 'Look at the pens. They’re strong. They don’t play. They don’t even look up.'),
  choose(
    ['Let them out.', 'Find out where they go.'],
    [
      [
        say(
          'theo',
          'Out to where? They don’t know how to want anything yet.',
          'First we find where they’re sent. Then we bring them back.',
        ),
      ],
      [say('theo', 'Exactly. Crates go out by air every week. Somebody is buying.')],
    ],
  ),
  say(
    'theo',
    'I’ll stay inside. They trust their assistants. Mostly.',
    'You find out why the islands sink. Try the Wardens’ marker stone at the gravity falls.',
  ),
  say(
    'theo',
    'The falls are below Frostcap Reach, down the north rim.',
    'If I’m not back in time, I’m about ninety percent fine.',
  ),
  setFlag(SKY.labCoreSeen),
]);

const marker = scene('sky-shelf-falls', R, SKY.labCoreSeen, [
  say('corrigan', 'The Wardens’ marker. Every chief cuts a line where the island stands that year.'),
  say('corrigan', 'Three hundred years of lines, a finger apart. Then the last four. A hand apart each.'),
  say('corrigan', 'Four years. Same as the academy’s mines in the hollow core.'),
  choose(
    ['The mines take out the stone that holds you up.', 'Why does the water fall upward?'],
    [
      [say('corrigan', 'Aye. Every core they sell is a bit less sky under our feet.')],
      [
        say('corrigan', 'The stone pulls it. Same stone that holds us up. Less stone, less pull.'),
        say('corrigan', 'So the mines take the lift out of the islands. Aye.'),
      ],
    ],
  ),
  say(
    'corrigan',
    'The rigs haul out through the root door at Undershore, south of here.',
    'Let’s go and ask them to stop.',
  ),
  setFlag(SKY.markerRead),
]);

const rootDoor = scene('sky-shelf-root-door', R, SKY.markerRead, [
  say('supply-officer', 'Ministry of Supply. These engines are under requisition. Move along, please.'),
  say('corrigan', 'Those are our lift engines. Wardens built them. Wardens oil them.'),
  say('supply-officer', 'And the Ministry runs them. Orders from the top. I don’t write them.'),
  say('rig-boss', 'Cart coming through! Mind your feet. This core’s worth a year of wages.'),
  choose(
    ['Stop the carts.', 'Who’s paying you?'],
    [
      [say('rig-boss', 'Stop? The academy pays by the core. You want them stopped, beat my crew.')],
      [say('rig-boss', 'The academy. Who pays the academy is not my business. Now shift.')],
    ],
  ),
  battle(SKY_SHELF_TRAINERS.rigBoss, 'story', [
    say('rig-boss', '…All right. Carts stay put. Take it up with the spire, not me.'),
    say(
      'corrigan',
      'We will. Halo Spire is past the Shattered Isle.',
      'Get a skiff from the dockmaster, then ride the wind lift on the islet.',
    ),
  ]),
  setFlag(SKY.rigsStopped),
]);

const confrontation = scene('sky-shelf-confrontation', R, SKY.rigsStopped, [
  say('strand', 'Margo’s student. Welcome to Halo Spire. I am Severin Strand.'),
  say('strand', 'You have stopped my carts and frightened my assistants. Let me make my case.'),
  say('strand', 'If change can be given, why should anyone wait in poverty for it to be earned?'),
  say('strand', 'Every change I sell feeds a family on these islands. Count them, then judge me.'),
  choose(
    ['Hear him out.', 'Stand firm.'],
    [
      [
        setFlag(SKY.heard),
        clearFlag(SKY.opposed),
        say(
          'strand',
          'Thank you. The islands were poor long before me. The scholarships are real.',
          'The price was the stone under us. I told myself we could fix that later.',
        ),
      ],
      [
        setFlag(SKY.opposed),
        clearFlag(SKY.heard),
        say('strand', 'Then we do it the old way. A battle. Margo would enjoy the irony.'),
      ],
    ],
  ),
  battle(SKY_SHELF_TRAINERS.strand, 'boss', [
    say('strand', 'Earned. Every move of it. Very well: three things, since you earned them.'),
    setFlag(SKY.strandBeaten),
  ]),
]);

const resolution = scene('sky-shelf-resolution', R, SKY.strandBeaten, [
  say('strand', 'One. Every changed Kindrel ships to the Ministry of Supply. I sell; the Dominion buys.'),
  say('strand', 'Two. Marshal Kael holds your lift engines. If the mines stop, he stops the lifts.'),
  say('strand', 'Three. I did not steal Margo’s paper. I wrote half of it.', 'Ask who wanted it without me.'),
  say('theo', 'He’s telling the truth. I’m sure. No numbers.'),
  say('theo', 'I copied the shipping ledger last night. Every crate, every buyer. All Ministry of Supply.'),
  say('theo', 'And one heading I can’t place: Project Rootstock. Whatever it is, it’s big.'),
  choose(
    ['Well done, Theo.', 'You took a big risk.'],
    [
      [say('theo', 'I had help. The guards really did like me.'), regard(THEO, 1)],
      [say('theo', 'I did. It was worth it.')],
    ],
  ),
  setFlag(SKY.ledger),
  say(
    'corrigan',
    'The grey coats left on the first lift down. The Wardens have the engines back.',
    'And the island held all night. First time in four years.',
  ),
  say('strand', 'The mines will close. I will tell the families myself. I owe them that.'),
  when(
    SKY.heard,
    [say('strand', 'You listened. Margo and I stopped doing that, at the end.')],
    [say('strand', 'You stood firm. Someone had to. I wish it had been me.')],
  ),
  say('corrigan', 'The championship is open. Talk to the gate at the spire door when you’re ready.'),
  setFlag(SKY.storyDone),
]);

const championship = scene('sky-shelf-championship', R, SKY.storyDone, [
  say('spire-herald', 'Halo Spire welcomes a challenger with five regions behind them!'),
  say(
    'spire-herald',
    'Sixty-four trainers. One bracket. The High Council waits at the top,',
    'and the champion waits above them.',
  ),
  say('corrigan', 'The Wardens have the front row. We oiled the seats.'),
  say('spire-herald', 'Challenger, take your place!'),
  battle(SKY_SHELF_TRAINERS.championship, 'championship', [
    setFlag(SKY.championship),
    say('spire-herald', 'The Sky Shelf championship is decided! Halo Spire, your new champion!'),
  ]),
]);

const handoff = scene('sky-shelf-handoff', R, SKY.championship, [
  say(
    'corrigan',
    'The lifts are ours again. The first free line runs to the capital.',
    'The Ministry’s crates went the same way.',
  ),
  say(
    'theo',
    'Take the ledger to the professor. She’ll want to read Rootstock herself.',
    'Then we follow the crates.',
  ),
  choose(
    ['Come with me.', 'Look after the islands.'],
    [
      [say('theo', 'Obviously. Someone has to log it.')],
      [say('corrigan', 'We will. Go on. The islands will still be here. That’s the point now.')],
    ],
  ),
  say('corrigan', 'The arch home is back in Tethergreen. The professor is waiting.'),
  setFlag(SKY.handoffDone),
]);

/** Sky Shelf's scenes, in the order the stub driver tries them. */
export const SKY_SHELF_SCENES: readonly StoryScene[] = [
  arrival,
  academy,
  lattice,
  lab,
  labCore,
  marker,
  rootDoor,
  confrontation,
  resolution,
  championship,
  handoff,
];
