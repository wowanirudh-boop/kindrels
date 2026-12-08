/**
 * First Wilds, "Firstborn" (bible §6.1; chapter 8, the finale): the five-beat spine, the
 * region's championship lead-in and the handoff to the World Arena.
 *
 *   Arrival       first-wilds-arrival        Emberroot; the fleet's charts; Brae, her stance choice and battle
 *   Problem       first-wilds-first-nest     the fleet prying cores from the nest; doubles beside Kasimir
 *                 first-wilds-camp           Stonecircle: the alliance of necessity; Rafe holds the camp
 *   Escalation    first-wilds-fossil-cliffs  the fossils say what the spark answers; doubles beside Nadia
 *                 first-wilds-rootstock      the origin tree: Rootstock revealed; Theo reads the ring;
 *                                            doubles beside Cassia
 *   Confrontation first-wilds-confrontation  Kael at the first nest of all, under the tree
 *   Climax        first-wilds-firstborn      the Firstborn wakes; the pulse fails; Ashdown's thesis
 *   Resolution    first-wilds-resolution     Kael surrenders; Ness at peace; the shared reserve; handoff flag
 *   Championship  first-wilds-championship   the World Arena
 *   Handoff       first-wilds-handoff        Ashdown: the world is coming to the arena
 *
 * plus three short town arrivals. First Wilds is the third advanced region, so it is entered
 * only after Iron Capital (its cause is that region's handoff, `iron-capital-fleet-charts`) and
 * it opens no rival slots: all five rivals are present in person (bible §5.1, "advanced
 * regions"). Its scenes never read the completed-region count, so they play the same whatever
 * order came before. Besides its own `first-wilds-` flags, it reads only the cause and three
 * standard regions' stance flags, for optional lines that work either way.
 */
import { flagId, rivalId } from '../../../../src/contracts/ids';
import type { EventCmd, StoryScene } from '../../../../src/contracts/story';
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

const R = 'first-wilds';

/** The region's flags. `storyDone` is `story:first-wilds:done` in the bible's notation. */
export const FW = {
  /** The cause: Iron Capital's handoff (bible §4.7), the fleet's charts. */
  cause: 'iron-capital-fleet-charts',
  arrived: 'first-wilds-arrived',
  heard: 'first-wilds-stance-heard',
  opposed: 'first-wilds-stance-opposed',
  nestHeld: 'first-wilds-nest-held',
  alliance: 'first-wilds-alliance',
  fossilsRead: 'first-wilds-fossils-read',
  rootstockFound: 'first-wilds-rootstock-found',
  kaelBeaten: 'first-wilds-kael-beaten',
  pulseFailed: 'first-wilds-pulse-failed',
  /** The bible's handoff flag (arc.ts `REGION_OUTLINES`): the Firstborn has answered. */
  firstborn: 'first-wilds-firstborn',
  storyDone: 'first-wilds-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('first-wilds')`). */
  championship: 'first-wilds-championship-complete',
  handoffDone: 'first-wilds-handoff-done',
} as const;

/**
 * Standard-region stance flags read for optional lines (each line has an `else`, so it reads
 * well either way). By chapter 8 every standard region is done, so each flag is decided.
 */
export const REMEMBERED_STANCES = {
  teague: 'tidewater-stance-heard',
  ness: 'terrace-stance-heard',
  hale: 'fjord-stance-heard',
} as const;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * The Firstborn is fought as a story battle, never a wild one, so it cannot be captured here
 * (bible §1 rule 6).
 * Brae and the three commanders exist only for these scenes (trainers/story.ts).
 */
export const FIRST_WILDS_TRAINERS = {
  brae: 'first-wilds-brae',
  commanderVell: 'first-wilds-commander-vell',
  commanderHask: 'first-wilds-commander-hask',
  commanderOrlo: 'first-wilds-commander-orlo',
  kael: 'first-wilds-kael',
  firstborn: 'first-wilds-firstborn',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

/**
 * The fleet commanders' doubles battles and the rival who fights beside the player (bible
 * §6.1: "some battles are doubles alongside a rival"). `ally` is data for the trainers and
 * battle tracks; the world interpreter reads `format` and ignores `ally` until it can field one.
 */
export const FIRST_WILDS_DOUBLES: Readonly<Record<string, string>> = {
  [FIRST_WILDS_TRAINERS.commanderVell]: 'kasimir',
  [FIRST_WILDS_TRAINERS.commanderHask]: 'nadia',
  [FIRST_WILDS_TRAINERS.commanderOrlo]: 'cassia',
};

/** A doubles story battle beside a rival; winning it warms that rival's regard by one. */
function doubles(trainer: string, win: EventCmd[]): EventCmd {
  const ally = FIRST_WILDS_DOUBLES[trainer];
  if (!ally) throw new Error(`no ally for "${trainer}"`);
  return {
    cmd: 'battle',
    trainer,
    kind: 'story',
    format: 'doubles',
    ally,
    win: [regard(rivalId(ally), 1), ...win],
  };
}

const arrival = scene('first-wilds-arrival', R, FW.cause, [
  say(
    'kasimir',
    'Rule: we follow the fleet’s charts exactly.',
    'Reason: there are no others. Nobody ever mapped this coast.',
  ),
  say('kasimir', 'The fleet anchored here four days ago. Its crews went inland. All of them.'),
  say(
    'ashdown',
    'Twenty-five years of reading about this place, and I never came. Smell that?',
    'Ash, and something green. What do you notice first?',
  ),
  say(
    'brae',
    'Far enough. Steward Brae, of the Order.',
    'We kept this place before your university had a roof.',
  ),
  say(
    'brae',
    'The Marshal came with charts. Now you come with the same charts.',
    'Tell me why I should know you apart.',
  ),
  choose(
    ['Hear her out.', 'Stand firm.'],
    [
      [
        setFlag(FW.heard),
        clearFlag(FW.opposed),
        say(
          'brae',
          'Every steward since the first has kept the Wilds.',
          'We made sure no road ever reached here.',
        ),
        say('brae', 'Then the Marshal came by sea. We had no answer for ships.', 'Show me you are one.'),
      ],
      [
        setFlag(FW.opposed),
        clearFlag(FW.heard),
        say('brae', 'Then show me what kind of visitor you are. The Wilds will judge it, not me.'),
      ],
    ],
  ),
  battle(FIRST_WILDS_TRAINERS.brae, 'boss', [say('brae', 'You walk like a visitor. Good. Stay one.')]),
  when(
    REMEMBERED_STANCES.teague,
    [say('brae', 'Bram Teague says an Atlas student heard him out once, on a spring tide.', 'I see why.')],
    [
      say(
        'brae',
        'Bram Teague says an Atlas student stopped him once, on a spring tide.',
        'He says you were right.',
      ),
    ],
  ),
  say('brae', 'The fleet is at the First Nest, where the young hatch.', 'They are digging under the shells.'),
  say(
    'brae',
    'Take Cinderfall Road east. A cairn there holds a grapple line.',
    'Climb the rope-holds north of the road to the nest. Come, if you are coming.',
  ),
  setFlag(FW.arrived),
]);

const firstNest = scene('first-wilds-first-nest', R, FW.arrived, [
  say(
    'nest-warden',
    'The Steward’s word came ahead. The fleet’s crews are inside the ring.',
    'They’re prying up the shell floor.',
  ),
  say(
    'commander-vell',
    'Fleet survey, by the Marshal’s order. The Astra under this floor is requisitioned.',
    'Stand aside, please.',
  ),
  say(
    'kasimir',
    'Rule: a requisition carries the Assembly’s seal.',
    'Reason: so that nobody takes whatever they please. Show us the seal, Commander.',
  ),
  say('commander-vell', 'The Assembly is a long way from here, cadet.'),
  say('kasimir', 'Then two by two. The fleet’s own drill. I learned it at my father’s depot.'),
  doubles(FIRST_WILDS_TRAINERS.commanderVell, [
    say('commander-vell', 'Noted. The cores already sent east will have to do.'),
  ]),
  say('nest-warden', 'East? To the great tree? The Steward must hear that.'),
  say('kasimir', 'The charts mark a camp at Stonecircle. The others should be there.'),
  say('kasimir', 'Back down to the road, then east across Dawnstep Plain.', 'We regroup at Stonecircle.'),
  setFlag(FW.nestHeld),
]);

const camp = scene('first-wilds-camp', R, FW.nestHeld, [
  say('rafe', 'Welcome to camp! I made soup. Everyone says it’s fine, which means it isn’t.', 'Sit anyway.'),
  say('strand', 'Margo.'),
  say('ashdown', 'Severin. Did you come to watch, or to help?'),
  say(
    'strand',
    'To help. I taught the Marshal’s people everything they know about the cores.',
    'Somebody has to unteach it.',
  ),
  choose(
    ['Why should we trust you?', 'Glad you came.'],
    [
      [say('strand', 'You shouldn’t, yet. Watch what I do. Judge that.')],
      [say('strand', 'Glad is generous. I’ll try to earn it. Slowly, I’m told, is the only way.')],
    ],
  ),
  say(
    'ness',
    'Halvard Ness. I still hope the spark can be shared. I won’t pretend otherwise.',
    'But I won’t stand by while someone forces it.',
  ),
  when(
    REMEMBERED_STANCES.ness,
    [say('ness', 'You heard me out once. I haven’t forgotten it.')],
    [say('ness', 'You stopped me once. You were right to. I keep that in mind.')],
  ),
  say('hale', 'The Front came for the Kindrels on those ships. Conscripts, every one.'),
  when(
    REMEMBERED_STANCES.hale,
    [say('hale', 'You listened, on the beacon. So I’m listening now.')],
    [say('hale', 'We disagreed on the beacon. We still do. Not tonight.')],
  ),
  say('brae', 'Every faction round one fire. The Wilds have seen stranger.', 'Not much stranger.'),
  choose(
    ['One camp, then.', 'Just until this is done.'],
    [
      [say('rafe', 'One camp! I’ll make more soup. That’s a threat, by the way.')],
      [say('brae', 'Until it is done. Then you go home and leave nothing.')],
    ],
  ),
  say('nadia', 'We speak for the Front’s people tonight. For once, we all want the same thing.'),
  say(
    'kasimir',
    'The charts mark two fleet sites: the Fossil Cliffs to the south,',
    'and the great tree in the east, past the estuary.',
  ),
  say('theo', 'The cores all go east. But the cliffs come first on the charts. About eighty percent sure.'),
  say('cassia', 'Less talk. Cliffs first: south through Redrock Mesa, then climb.', 'Then the tree.'),
  setFlag(FW.alliance),
]);

const fossilCliffs = scene('first-wilds-fossil-cliffs', R, FW.alliance, [
  say(
    'fossil-warden',
    'Warden of the cliffs, for the Order. The fleet cut a new face this morning.',
    'Look what they opened.',
  ),
  say('ashdown', 'Look at the layers. At the bottom, the oldest Kindrels. Nearly all alike.'),
  say(
    'ashdown',
    'Higher up, every line goes its own way. Slowly. No two the same.',
    'What does that tell you?',
  ),
  choose(
    ['They changed by living.', 'Something forced them.'],
    [
      [say('ashdown', 'Yes. A little in every age, and never the same way twice.')],
      [say('ashdown', 'Look again. No two alike, and never in a hurry. Nothing forced this.')],
    ],
  ),
  say(
    'commander-hask',
    'Fleet survey. These cores belong to Rootstock.',
    'You are standing on a requisition. Kindly step off it.',
  ),
  say('nadia', 'We’ll stand with you, two by two. Ask your Kindrels. Ours already said yes.'),
  doubles(FIRST_WILDS_TRAINERS.commanderHask, [
    say('commander-hask', 'Rootstock runs with these cores or without them. The Marshal plans for losses.'),
  ]),
  say('ashdown', 'Rootstock. Then it’s at the tree.', 'Shall we go and see what he has built?'),
  say(
    'kasimir',
    'The tree is far east: cross the estuary by skiff, then the forest.',
    'The Origin Tree stands north of Heartwood.',
  ),
  setFlag(FW.fossilsRead),
]);

const rootstock = scene('first-wilds-rootstock', R, FW.fossilsRead, [
  say(
    'theo',
    'It’s a Loom. The ruin-builders’ design, rebuilt in iron and fed with Astra cores.',
    'Ninety percent. No. It’s a Loom.',
  ),
  say('theo', 'The ring’s inscription says what it’s for: “Reach the first, and all will follow.”'),
  say('theo', 'They mean to push the source itself. Every Kindrel in the world, all at once.'),
  say(
    'strand',
    'My method, at the size of the world. Strong, brittle and blank, everywhere.',
    'I never meant this. I made it possible.',
  ),
  say('kael', 'Dr Strand. Professor. Atlas student. You have come a long way to stand in my survey.'),
  say(
    'kael',
    'Eight regions guard themselves, and none of them well. Tonight every Kindrel grows strong.',
    'No more lotteries. No more drafts. Everyone safe.',
  ),
  choose(
    ['At what cost?', 'They never agreed to it.', 'Stand down, Marshal.'],
    [
      [say('kael', 'A cost I have weighed. I weigh everything.')],
      [say('kael', 'The sea never agreed to a sea wall. We built one anyway, and nobody drowned.')],
      [say('kael', 'Not tonight.')],
    ],
  ),
  say('kael', 'Commanders. Hold the ring while the Loom winds.'),
  say('cassia', 'My side. Now. We hold the line.'),
  doubles(FIRST_WILDS_TRAINERS.commanderOrlo, [
    say('commander-orlo', 'The line is yours. The Loom is still winding.'),
    say('cassia', 'Held. Good. Again, if needed.'),
  ]),
  setFlag(FW.rootstockFound),
]);

const confrontation = scene('first-wilds-confrontation', R, FW.rootstockFound, [
  say(
    'kael',
    'Well fought. I planned for that.',
    'The Loom is wound. It fires at dawn, whether I stand or fall.',
  ),
  say(
    'brae',
    'Under that tree is the first nest of all. The first one sleeps there.',
    'Fire that thing and you wake it.',
  ),
  say('kael', 'Then it wakes in a safer world.', 'Atlas student. The last battle tonight is mine.'),
  choose(
    ['For everyone you drafted.', 'Let’s finish it.'],
    [[say('kael', 'Fair. Bring them all, then.')], [say('kael', 'Agreed.')]],
  ),
  battle(FIRST_WILDS_TRAINERS.kael, 'boss', [
    say('kael', 'You fought for something you cannot hold, and won. I note it.'),
    setFlag(FW.kaelBeaten),
  ]),
]);

const firstborn = scene('first-wilds-firstborn', R, FW.kaelBeaten, [
  say('theo', 'Dawn. The Loom’s turning! The cores are lighting up, every one of them!'),
  say('ashdown', '…Wait. Look at the roots.'),
  say('brae', 'It’s awake. The first one. Stay behind me.', 'No. Stay beside me.'),
  say('brae', 'It is testing us. Show it what your Kindrels have lived.'),
  battle(FIRST_WILDS_TRAINERS.firstborn, 'boss', [
    say('theo', 'There goes the pulse. Into the roots, into the source…'),
    say('theo', '…and nothing. It didn’t take. Not one Kindrel changed.'),
    say('strand', 'It refused. The spark answers what a Kindrel has lived.', 'Not stone. Not us.'),
    say(
      'ashdown',
      'Change can be earned. It can never be given.',
      'Severin and I took twenty-five years to learn that. It always knew.',
    ),
    setFlag(FW.pulseFailed),
  ]),
]);

const resolution = scene('first-wilds-resolution', R, FW.pulseFailed, [
  say(
    'kael',
    'The Iron Fleet stands down. I surrender to the Assembly, through you.',
    'I will keep to the rules. All of them.',
  ),
  say(
    'kasimir',
    'Rule: a surrender is written into the charts.',
    'Reason: so that nobody can say later it didn’t happen. I’ll write it, Marshal.',
  ),
  say(
    'ness',
    'The spark can’t be given to people. I think I knew it before I came.',
    'I feel lighter. Isn’t that odd? Lighter.',
  ),
  say('hale', 'The conscripts go home. Their keepers are on the fleet’s manifests. We’ll see to it.'),
  say('nadia', 'We’ll see to it together. That was the deal.'),
  say(
    'brae',
    'The Order has kept the Wilds alone long enough.',
    'From today they are a reserve, shared with your university. Walk softly.',
  ),
  choose(
    ['Thank you, Steward.', 'We’ll take only notes.'],
    [[say('brae', 'Thank the Wilds, not me.')], [say('brae', 'Good. Then you were listening.')]],
  ),
  when(
    FW.heard,
    [say('brae', 'You heard me out at the gate. The Wilds remember who listened.')],
    [say('brae', 'You stood firm at the gate. So did I. We are both still here.')],
  ),
  say('rafe', 'Camp’s breaking up. Last soup. Nobody complained, which is a first.'),
  say('rafe', 'The World Arena is east of Heartwood. There’s a championship!', 'See you in the bracket.'),
  setFlag(FW.firstborn),
  setFlag(FW.storyDone),
]);

const championship = scene('first-wilds-championship', R, FW.storyDone, [
  say(
    'arena-marshal',
    'The World Arena opens for the Wilds’ own championship! Sixty-four trainers. One bracket.',
    'The High Council waits at the top, and the champion above them.',
  ),
  say('cassia', 'All five of us entered. Obviously.'),
  say('rafe', 'Five rivals, one bracket. I did the maths. It isn’t great for me.'),
  say('theo', 'The odds say one of us meets you in the final stage. About one in three. Roughly.'),
  say('arena-marshal', 'Challenger, take your place!'),
  battle(FIRST_WILDS_TRAINERS.championship, 'championship', [
    setFlag(FW.championship),
    say('arena-marshal', 'The First Wilds championship is decided! Wilds, meet your new champion!'),
  ]),
]);

const handoff = scene('first-wilds-handoff', R, FW.championship, [
  say('ashdown', 'A region with no roads, and you found your way through all of it. How?'),
  choose(
    ['One step at a time.', 'With a lot of help.'],
    [[say('ashdown', 'Earned, then.')], [say('ashdown', 'Isn’t that the only way anything good gets done?')]],
  ),
  say(
    'ashdown',
    'This arena stays open. The whole world is coming to it, for the global championship.',
    'Will you be ready when they do?',
  ),
  setFlag(FW.handoffDone),
]);

// Town arrivals: short and optional. First Wilds is always entered at the same count, so the
// keepers greet by what they have seen, not by reputation tier.
const mirrorLake = scene('first-wilds-mirror-lake', R, FW.arrived, [
  say(
    'mirror-lake-keeper',
    'The lake shows the sky twice. Old folk say it showed the star falling, once.',
    'Mind the ice by the hall.',
  ),
]);

const reedmouth = scene('first-wilds-reedmouth', R, FW.arrived, [
  say(
    'reedmouth-keeper',
    'The fleet bought every boat we had, in good coin, and sailed up the estuary.',
    'We kept the coin. We’d rather have the boats.',
  ),
]);

const rootgather = scene('first-wilds-rootgather', R, FW.arrived, [
  say(
    'rootgather-keeper',
    'The great roots carry sound for miles. All week they’ve been humming.',
    'The Order says the tree is listening. I believe them.',
  ),
]);

/** The spine, in play order: arrival through handoff (each scene gates the next). */
export const FIRST_WILDS_SPINE: readonly StoryScene[] = [
  arrival,
  firstNest,
  camp,
  fossilCliffs,
  rootstock,
  confrontation,
  firstborn,
  resolution,
  championship,
  handoff,
];

/** First Wilds' scenes, in the order the stub driver tries them. */
export const FIRST_WILDS_SCENES: readonly StoryScene[] = [
  ...FIRST_WILDS_SPINE,
  mirrorLake,
  reedmouth,
  rootgather,
];

/** The handoff flag as a typed id. */
export const FIRST_WILDS_HANDOFF = flagId(FW.firstborn);
