/**
 * Terrace Highlands, "The Patient One" (bible §4.3): the five-beat spine, the championship
 * lead-in and the handoff.
 *
 *   Arrival       terrace-arrival          Stepvale; the first region's partner; arrival slot
 *   Problem       terrace-keepers          Varrow and the Elder; the visiting scholars (Ascendancy, in part)
 *                 terrace-continuum        Ness and his rig in the ice caves
 *   Escalation    terrace-ice-dam          the dam cracks; Ropehang and Stepvale evacuate; mid slot
 *   (clue)        terrace-elder-crystal    the Elder's crystal: `elder-resonance`; the Elder, roused, is fought
 *   Confrontation terrace-acolyte          Ness's lead acolyte, in the ice caves
 *                 terrace-confrontation    Ness himself; stance choice
 *   Resolution    terrace-resolution       the rig off, the lake drained; dinner, not the machine; story done
 *   Championship  terrace-championship     the Mirrormere court; pre-championship slot
 *   Handoff       terrace-handoff          the sketch for the Atlas board; Ness's parting line
 *
 * plus four short town arrivals. Every scene reads and sets only `terrace-` flags, hub-free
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

const R = 'terrace';

/** The region's flags. `storyDone` is `story:terrace:done` in the bible's notation. */
export const TR = {
  arrived: 'terrace-arrived',
  keepersMet: 'terrace-keepers-met',
  continuumMet: 'terrace-continuum-met',
  evacuated: 'terrace-evacuated',
  clue: 'terrace-clue',
  /** The Elder, roused by the rig's hum, is calmed in a story battle (bible §1 rule 6). */
  elderCalmed: 'terrace-elder-calmed',
  acolyteBeaten: 'terrace-acolyte-beaten',
  heard: 'terrace-stance-heard',
  opposed: 'terrace-stance-opposed',
  nessBeaten: 'terrace-ness-beaten',
  storyDone: 'terrace-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('terrace')`). */
  championship: 'terrace-championship-complete',
  handoffDone: 'terrace-handoff-done',
} as const;

export const TERRACE_CLUE = clueId('elder-resonance');

/**
 * The event that asks the creatures system to offer the first partner. It fires only in the
 * player's first region (count 0), whichever region that is (bible §3, chapter 0). The same
 * event name as every standard region's arrival.
 */
export const STARTER_OFFER_EVENT = 'starter-offer';

/** The gate of the arrival's first-partner block: the player's first region. */
export const STARTER_GATE = `${STORY_COUNT} == 0`;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * The acolyte, the lead acolyte and Ness are the Continuum's own trainers (trainers/factions.ts).
 */
export const TERRACE_TRAINERS = {
  acolyte: 'te-continuum-dena',
  leadAcolyte: 'te-continuum-maren',
  ness: 'te-continuum-ness',
  /** The Elder (track LEGENDS: content/endgame/storyLegendaries.ts). */
  elder: 'terrace-elder',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('terrace-arrival', R, 'true', [
  byTier(
    [
      say(
        'edda-thorne',
        'Up the steps, that’s it. Welcome to Stepvale.',
        'You’ll be the Atlas student. You have the look of someone who read the map.',
      ),
    ],
    [
      say(
        'edda-thorne',
        'An Atlas student with a few regions in your boots. Welcome to Stepvale.',
        'Mind the edges. The terraces are older than the paths.',
      ),
    ],
    [
      say(
        'edda-thorne',
        'The one from the rankings, on our steps! Welcome to Stepvale.',
        'Mind the edges anyway.',
      ),
    ],
  ),
  when(STARTER_GATE, [
    say('edda-thorne', 'Your professor wrote ahead. Every Atlas student meets someone young here first.'),
    say(
      'edda-thorne',
      'Our hatchlings nest in the barley, between the terrace walls.',
      'Kneel down. Wait. They come when they’re ready.',
    ),
    emit(STARTER_OFFER_EVENT, { region: R }),
    say('edda-thorne', 'There. It decided for itself. Good. That’s the only way it works.'),
  ]),
  say(
    'edda-thorne',
    'Snow came late this year and left early.',
    'The glacier lake above Mirrormere rises every week.',
  ),
  say(
    'edda-thorne',
    'A doctor’s people run a machine in the ice caves.',
    'Warm air comes down from it now. I don’t like it.',
  ),
  rivalSlot('arrival'),
  ...flavourAfterSlot(),
  say(
    'edda-thorne',
    'Go and ask the keepers at Mistcloister. They know the mountain.',
    'Get a grapple line from the rope-warden first, for the cliffs.',
  ),
  setFlag(TR.arrived),
]);

const keepers = scene('terrace-keepers', R, TR.arrived, [
  byTier(
    [say('varrow', 'You found the grove. Sit, if you like. The Elder does not mind guests.')],
    [
      say(
        'varrow',
        'A traveller with other regions’ dust on the boots. Sit. The Elder does not mind guests.',
      ),
    ],
    [say('varrow', 'The ranked trainer. Sit all the same. The Elder does not rank anyone.')],
  ),
  say(
    'varrow',
    'Four hundred winters it has slept here, and our order has never asked it to change.',
    'We don’t ask. We keep. That is the Patient Way.',
  ),
  say('varrow', 'Doctor Ness came in autumn to study its long life. He is gentle. He is also in a hurry.'),
  say('visiting-scholar', 'Pardon us, keeper. Wingspan, four paces. Breathing, very slow. Thank you.'),
  say(
    'varrow',
    'Our other guests. Visiting scholars, from the Halo Spire academy.',
    'They brought the doctor’s lenses.',
  ),
  choose(
    ['What are the lenses for?', 'Who sent you?', 'Is the Elder all right?'],
    [
      [say('visiting-scholar', 'Focusing. A very old idea, newly cut. Excuse us; the light is going.')],
      [say('visiting-scholar', 'Sent? We visit. Scholars are curious. Good day to you.')],
      [say('varrow', 'It turns in its sleep now. It never used to.')],
    ],
  ),
  say(
    'varrow',
    'Warm air comes down from the ice caves, and the lake creeps up the valley.',
    'Will you go and see what the doctor’s people are doing?',
  ),
  say(
    'varrow',
    'Take a lantern from the monk by the counter.',
    'The caves are past the icefall pass, beyond the ridge.',
  ),
  setFlag(TR.keepersMet),
]);

const continuum = scene('terrace-continuum', R, TR.keepersMet, [
  say('continuum-acolyte', 'Careful, the floor is wet. It never used to be. Are you here for the doctor?'),
  say(
    'ness',
    'Halvard Ness. Forgive the noise; the rig is not subtle.',
    'You’ve come from the keepers. They feed me well and disapprove of me kindly.',
  ),
  say(
    'ness',
    'The Elder has lived four centuries. Something in it refuses to fail.',
    'If I learn what, perhaps a child with a weak heart gets ten more years.',
  ),
  say('ness', 'The lenses draw a little of that, very gently. A thread, not a rope.'),
  choose(
    ['The caves are melting.', 'Does the Elder agree?', 'Ten more years for whom?'],
    [
      [say('ness', 'A little warmth. We measure it daily. The readings say it is safe.')],
      [say('ness', 'It sleeps. I haven’t found a way to ask. I am not proud of that.')],
      [
        say(
          'ness',
          'For anyone. For me too, I admit. I’m dying, slowly and politely.',
          'Please don’t make a face.',
        ),
      ],
    ],
  ),
  say(
    'continuum-acolyte',
    'Doctor, the keepers’ guest shouldn’t stand this close to the rig. Let me show them out.',
  ),
  battle(TERRACE_TRAINERS.acolyte, 'story', [
    say('ness', 'Gently, both of you. …Well. You battle like someone who listens.'),
  ]),
  say(
    'ness',
    'Come back whenever you like. I’ll show you the readings.',
    'I have nothing to hide. Only a great deal to finish.',
  ),
  say(
    'continuum-acolyte',
    'Doctor, a runner from Ropehang. The bridge warden wants every trainer.',
    'Something about the gorge. You should go now.',
  ),
  setFlag(TR.continuumMet),
]);

const iceDam = scene('terrace-ice-dam', R, TR.continuumMet, [
  say(
    'ropehang-warden',
    'Atlas! The ice dam above Mirrormere has cracked. Meltwater is coming down the gorge.',
  ),
  say(
    'ropehang-warden',
    'Ropehang hangs over that gorge, and Stepvale’s low terraces sit at the bottom of it.',
  ),
  say('ropehang-warden', 'Everyone across the bridge and up the high walls before the water. Kindrels too.'),
  choose(
    ['Clear the bridge, then the terraces.', 'Ask the Kindrels to carry the slow ones.'],
    [
      [say('ropehang-warden', 'Bridge first. Two at a time, and nobody runs on the ropes.')],
      [say('ropehang-warden', 'Good. Flyers take the little ones. The strong ones take the old ones.')],
    ],
  ),
  say('ropehang-warden', 'Last basket over. Stepvale is up on the high walls. Everyone counted, twice.'),
  say('edda-thorne', 'The low terraces are under water. The barley will grow back. The houses… we’ll see.'),
  say('ness', 'I came as soon as I heard. Is anyone hurt? I’m a doctor. Let me look.'),
  say('edda-thorne', 'Nobody’s hurt. No thanks to the warm air coming out of your caves.'),
  say('ness', 'The readings said it was safe.', 'Either the readings were wrong, or I read what I wanted.'),
  choose(
    ['Stop the rig, doctor.', 'Help Stepvale first.'],
    [
      [say('ness', 'I… need a day. To understand what happened. Please.')],
      [say('ness', 'Of course. Bandages first. Arguments after.')],
    ],
  ),
  say(
    'edda-thorne',
    'A runner from Mistcloister: Keeper Varrow needs you.',
    'Go down to the monastery cellars. He’ll meet you there.',
  ),
  rivalSlot('mid'),
  ...flavourAfterSlot(),
  setFlag(TR.evacuated),
]);

const elderCrystal = scene('terrace-elder-crystal', R, TR.evacuated, [
  say('varrow', 'The Elder came down here in the night, away from the warm air. It has never done that.'),
  say('varrow', 'Come. Quietly. You should see what we have never shown a guest.'),
  say(
    'varrow',
    'Look at its shoulders, where the moss parts.',
    'Crystal, grown into it, the way a tree grows round a nail.',
  ),
  say(
    'varrow',
    'We call it the Patience Stone. We never asked what it was.',
    'The scholars called it Astra crystal, when they thought I wasn’t listening.',
  ),
  say('varrow', 'Listen. It hums. And it hums in time with the doctor’s machine.'),
  say('varrow', 'It is waking. It does not know you. Hold it, gently, until the hum lets go of it.'),
  battle(TERRACE_TRAINERS.elder, 'boss', [
    say(
      'varrow',
      'There. It knows itself again.',
      'Four centuries, and that is the first time it has fought.',
    ),
    setFlag(TR.elderCalmed),
  ]),
  choose(
    ['Sketch the crystal.', 'Ask what it means.'],
    [
      [say('varrow', 'Draw it well. Your university should see what four centuries look like.')],
      [say('varrow', 'It means the doctor’s thread pulls on the Elder itself. Draw it. Then go.')],
    ],
  ),
  clue(TERRACE_CLUE),
  setFlag(TR.clue),
  say('varrow', 'His acolytes will have restarted the rig by now. They do not like waiting.'),
  say(
    'varrow',
    'Go back to the ice caves and stop the rig.',
    'Patience is a virtue. It is not the only one.',
  ),
]);

const acolyte = scene('terrace-acolyte', R, TR.clue, [
  say(
    'corin-lisle',
    'The doctor asked for a day. He has had it. The Elder’s readings are the best we’ve had.',
  ),
  say(
    'corin-lisle',
    'One more hour and we’ll know how it lives so long.',
    'Then nobody has to watch their parents fade.',
  ),
  say('corin-lisle', 'You won’t understand. Stand aside.'),
  choose(
    ['The valley is flooding.', 'I understand. Still no.'],
    [
      [say('corin-lisle', 'Valleys drain. People don’t come back. Kindrels, to me.')],
      [say('corin-lisle', 'Then we’re both sorry. Kindrels, to me.')],
    ],
  ),
  battle(TERRACE_TRAINERS.leadAcolyte, 'story', [
    say('corin-lisle', 'Doctor. I couldn’t hold the chamber. I’m sorry.'),
    setFlag(TR.acolyteBeaten),
  ]),
]);

const confrontation = scene('terrace-confrontation', R, TR.acolyteBeaten, [
  say('ness', 'Corin, enough. Sit down. You’ve done more than I asked, and worse.'),
  say('ness', 'You’ve seen the Elder, then. The crystal hums with my lenses. I heard it in the readings.'),
  say(
    'ness',
    'I meant a thread. I may have been pulling a rope.',
    'Before I switch it off, let me tell you why.',
  ),
  choose(
    ['Hear him out.', 'Stand firm.'],
    [
      [
        setFlag(TR.heard),
        clearFlag(TR.opposed),
        say(
          'ness',
          'My mother had forty years. The Elder has had four hundred.',
          'I don’t want forever. I want what it has, shared. Is that so strange?',
        ),
        say('ness', 'One battle. Not for the rig; the rig is finished. For me. I need to lose properly.'),
      ],
      [
        setFlag(TR.opposed),
        clearFlag(TR.heard),
        say('ness', 'No. You’re right not to let me talk my way round it. Battle me, then.'),
      ],
    ],
  ),
  battle(TERRACE_TRAINERS.ness, 'boss', [
    say('ness', 'That is that. Corin, help me with the lenses. Gently.'),
    setFlag(TR.nessBeaten),
  ]),
]);

const resolution = scene('terrace-resolution', R, TR.nessBeaten, [
  say('ness', 'The rig is off. The caves will cool by morning.'),
  say('varrow', 'And the lake is draining. Your acolytes and our keepers cut the channel together.'),
  say('ness', 'I’ve stopped. I haven’t stopped hoping. I want you both to know that.'),
  choose(
    ['Will you keep looking?', 'Rest, doctor.'],
    [
      [say('ness', 'Yes. Without the Elder. Without the lenses. There must be another way.')],
      [say('ness', 'Doctor’s orders? I never follow those either.')],
    ],
  ),
  say(
    'varrow',
    'Doctor, there is soup at the cloister tonight. You are welcome at our table.',
    'Your machine is not.',
  ),
  say('ness', 'Fair. More than fair.'),
  when(
    TR.heard,
    [say('ness', 'Thank you for listening first. Most people argue with the illness, not the man.')],
    [say('ness', 'You were right to stand firm. I needed someone to.')],
  ),
  say(
    'varrow',
    'The championship court at Mirrormere will open for you now.',
    'Cross the glacier lake by skiff when your team is ready.',
  ),
  setFlag(TR.storyDone),
]);

const championship = scene('terrace-championship', R, TR.storyDone, [
  byTier(
    [say('mirrormere-herald', 'Mirrormere welcomes a new challenger! From the Atlas Project, no less.')],
    [
      say(
        'mirrormere-herald',
        'A challenger with halls in other regions behind them! Mirrormere is honoured!',
      ),
    ],
    [say('mirrormere-herald', 'From the world rankings, on our court! Mirrormere, let them hear you!')],
  ),
  say(
    'mirrormere-herald',
    'Sixty-four trainers on one bracket. Above them, the High Council.',
    'Above the Council, the champion.',
  ),
  say(
    'varrow',
    'The keepers have a bench in the stands. We will sit very still and cheer very quietly.',
    'Doctor Ness says he will cheer loudly. Someone has to.',
  ),
  rivalSlot('preChampionship'),
  ...flavourAfterSlot(),
  say('mirrormere-herald', 'Challenger, take your place!'),
  battle(TERRACE_TRAINERS.championship, 'championship', [
    setFlag(TR.championship),
    say('mirrormere-herald', 'The Highlands championship is decided! Mirrormere, your new champion!'),
  ]),
]);

const handoff = scene('terrace-handoff', R, TR.championship, [
  say('varrow', 'Take the sketch to your professor. Tell her the Elder sleeps soundly again.'),
  say('ness', 'One more thing, before you go. Someone sold me those lenses very cheaply.', 'I wonder why.'),
  choose(
    ['Who sold them?', 'I’ll ask around.'],
    [
      [
        say(
          'ness',
          'Scholars, very polite. Gone on the first boat. I never asked their names.',
          'I should have.',
        ),
      ],
      [say('ness', 'Do. And write to me. Doctors like letters; they’re the only post we enjoy.')],
    ],
  ),
  say('varrow', 'The gate home is at Barleygate, west of Stepvale.', 'Safe road, traveller.'),
  setFlag(TR.handoffDone),
]);

// Town arrivals: short, optional, by reputation tier.
const mistcloister = scene('terrace-mistcloister', R, TR.arrived, [
  byTier(
    [say('novice-keeper', 'Welcome to Mistcloister. Shoes off in the hall, please. The floors are old.')],
    [say('novice-keeper', 'The travelling student. The keepers said you might come. Shoes off, please.')],
    [say('novice-keeper', 'A ranked trainer, at our door! Shoes off all the same, please.')],
  ),
  say(
    'novice-keeper',
    'The keepers say the mountain keeps its own time.',
    'Lately it keeps it badly. The snow on the roof melts at night.',
  ),
  say('novice-keeper', 'Keeper Varrow is by the elder grove sign, in the square.'),
]);

const ropehang = scene('terrace-ropehang', R, TR.arrived, [
  byTier(
    [say('ropehang-warden', 'Mind the bridge; it sways. First crossing? Look at the far post, not down.')],
    [say('ropehang-warden', 'You’ve crossed worse than this, I hear. Look at the far post anyway.')],
    [say('ropehang-warden', 'A ranked trainer on my bridge. The wind is not impressed. Mind it.')],
  ),
  say('ropehang-warden', 'Wind picks a side up here. Today it picked the gorge. Hold on.'),
  say('ropehang-warden', 'The bridge east goes to Cinder Gorge. The hall is just north of here.'),
]);

const saltstair = scene('terrace-saltstair', R, TR.arrived, [
  say('saltstair-ferry-hand', 'The lake’s up a hand’s width a week. We moved the quay twice this month.'),
  say(
    'saltstair-ferry-hand',
    'Good for the ferries. Bad for the houses by the water.',
    'Want to go out on the lake? The boat-hand lends skiffs.',
  ),
]);

const mirrormere = scene('terrace-mirrormere', R, TR.keepersMet, [
  say(
    'mirrormere-boatman',
    'Two scholars took my first boat out this morning. Paid double, asked nothing.',
    'Notebooks full of drawings of some great sleeping beast. Kept them shut tight.',
  ),
  say('mirrormere-boatman', 'Didn’t say where they were going. Didn’t ask where I’d been. Suits me.'),
]);

/** Terrace's scenes, in the order the stub driver tries them. */
export const TERRACE_SCENES: readonly StoryScene[] = [
  arrival,
  keepers,
  continuum,
  iceDam,
  elderCrystal,
  acolyte,
  confrontation,
  resolution,
  championship,
  handoff,
  mistcloister,
  ropehang,
  saltstair,
  mirrormere,
];
