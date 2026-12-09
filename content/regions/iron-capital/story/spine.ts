/**
 * Iron Capital, "Conscription" (bible §4.7; chapter 7, the second advanced region): the
 * five-beat spine, the championship lead-in and the handoff.
 *
 *   Arrival       iron-capital-arrival        the Foundry Ward gate; Kasimir; a rival battle
 *   Problem       iron-capital-depot          the lottery at the depots; Officer Volk; Stoll
 *                 iron-capital-metro          Hale's Front in the metro; the stampede plan
 *   Escalation    iron-capital-assembly       the third way: Kasimir, Nadia and Fisk
 *                 iron-capital-archive        the bunker vault: the weighted records; the paper
 *                 iron-capital-front-break    Nadia breaks with Hale; the metro line restored
 *   Confrontation iron-capital-depots         draw night: two depot battles
 *                 iron-capital-stoll          Adjutant Stoll at the clock tower
 *                 iron-capital-kael           Kael at the Citadel; stance choice
 *   Resolution    iron-capital-resolution     the broadcast; the censure; the fleet gone; story done
 *   Championship  iron-capital-championship   the Citadel arena
 *   Handoff       iron-capital-handoff        Kasimir hands over the fleet's charts
 *
 * plus optional town arrivals and the smokestack yard. Advanced regions play in a fixed order,
 * after the five standard regions and Sky Shelf, so the arrival waits for Sky Shelf's handoff
 * (`sky-shelf-ledger`) and may rely on every hub chapter 0–5 having played. No line depends on
 * the completed-region count or on which standard region came when, and no scene reads hub or
 * standard-region flags. The rival scheduler places no beats here (rival slots are standard-only);
 * the rivals who appear are the bible's: Kasimir and Nadia.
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

const R = 'iron-capital';
const KASIMIR = rivalId('kasimir');
const NADIA = rivalId('nadia');

/** Sky Shelf's handoff (bible §4.7): the ledger that makes Iron Capital the next step. */
export const SKY_SHELF_HANDOFF = 'sky-shelf-ledger';

/** The region's flags. `storyDone` is `story:iron-capital:done` in the bible's notation. */
export const IC = {
  arrived: 'iron-capital-arrived',
  depotSeen: 'iron-capital-depot-seen',
  frontMet: 'iron-capital-front-met',
  planMade: 'iron-capital-plan-made',
  recordsFound: 'iron-capital-records-found',
  frontHeld: 'iron-capital-front-held',
  /** The metro line counts as restored from here (fast travel between its four stops). */
  metroRestored: 'iron-capital-metro-restored',
  depotsHeld: 'iron-capital-depots-held',
  stollBeaten: 'iron-capital-stoll-beaten',
  heard: 'iron-capital-stance-heard',
  opposed: 'iron-capital-stance-opposed',
  kaelBeaten: 'iron-capital-kael-beaten',
  storyDone: 'iron-capital-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('iron-capital')`). */
  championship: 'iron-capital-championship-complete',
  /** The region's handoff (arc.ts `REGION_OUTLINES`): the route to First Wilds. */
  fleetCharts: 'iron-capital-fleet-charts',
  handoffDone: 'iron-capital-handoff-done',
} as const;

/**
 * The trainers the scenes battle, by the ids the game's trainer db holds (track GAP-STORYIDS;
 * every story battle is checked in tests/sim/story-runtime/storyTrainerIds.test.ts). The championship
 * battle names a marker, not a trainer: the game runs the venue's registrar in its place (the
 * real bracket, High Council and final stage), whose win sets the world's championship flag.
 * Kasimir and the depot pair exist only for these scenes (trainers/story.ts).
 */
export const IRON_CAPITAL_TRAINERS = {
  kasimir: 'iron-capital-kasimir',
  depotSergeant: 'iron-capital-depot-sergeant',
  depotGuard: 'iron-capital-depot-guard',
  stoll: 'ic-dominion-adjutant-stoll',
  kael: 'ic-dominion-marshal-kael',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('iron-capital-arrival', R, SKY_SHELF_HANDOFF, [
  say(
    'kasimir',
    'You came in by the lift route. Rule: visitors sign in at the gate.',
    'Reason: the Ministry likes to know who is in the city. Lately it likes that a lot.',
  ),
  say('kasimir', 'Welcome to Iron Capital. The forges never go out. Neither do the notices.'),
  say(
    'kasimir',
    'That one on the wall: draw night, three days from now.',
    'Every household with a Kindrel is in the lottery.',
  ),
  say('kasimir', 'Our notice came months ago. Our old hauler. My father signed for her himself.'),
  say('kasimir', 'And you are carrying the ledger from the Shelf. Everyone at the university knows.'),
  choose(
    ['The ledger names the Ministry of Supply.', 'Is your family all right?', 'Show me the city.'],
    [
      [say('kasimir', 'It names a buyer. A buyer is not a crime. Not on its own. I checked.')],
      [say('kasimir', 'We are fine. The house is quiet. Quiet is not the same as fine.'), regard(KASIMIR, 1)],
      [say('kasimir', 'Gladly. The trains are on time. That part is still true.')],
    ],
  ),
  say(
    'kasimir',
    'Rule: I take no sides on hearsay. Reason: hearsay is how the lottery got so wide.',
    'So we battle first. Then I show you the depot.',
  ),
  battle(
    IRON_CAPITAL_TRAINERS.kasimir,
    'rival',
    [say('kasimir', 'Fair. Clean. You have not been listening to rumours. Good.')],
    [say('kasimir', 'Fair. Clean. You will win the next one; I can tell. Good.')],
  ),
  say(
    'kasimir',
    'My father runs the depot on Depot Row. Meet me there.',
    'Go north up Smelter Road, then east past the smokestacks.',
  ),
  setFlag(IC.arrived),
]);

const depot = scene('iron-capital-depot', R, IC.arrived, [
  say('officer-volk', 'Kasimir! And a friend. Welcome to the depot. Mind the snow; the trains don’t.'),
  say('officer-volk', 'Draw night is close. We take the Kindrels the list names. We feed them. Gently.'),
  say('kasimir', 'Father. Who writes the list?'),
  say(
    'officer-volk',
    'The Ministry of Supply. It comes sealed. We don’t pick, son.',
    'Nobody picks. That is the point.',
  ),
  say(
    'mira-stoll',
    'Adjutant Stoll. Officer Volk is correct. Regulation forty: the draw is blind.',
    'Every name goes in. That is what fair means.',
  ),
  choose(
    ['Why is the list full of trainers?', 'Where do the Kindrels go?', 'Thank you, Adjutant.'],
    [
      [say('mira-stoll', 'Coincidence, Atlas student. Large numbers make patterns.')],
      [say('mira-stoll', 'Into service. Fed, housed and trained. Better than some households manage.')],
      [say('mira-stoll', 'Courtesy. How rare. Good day.')],
    ],
  ),
  say('kasimir', 'Fourteen names on this sheet. I know nine of them from the championship boards.'),
  say('kasimir', 'That is not blind. Rule: a draw is blind. Reason: …I don’t have the reason any more.'),
  say('nadia', 'Kasimir! There you are. We need you both. Somewhere quiet.'),
  say(
    'nadia',
    'Someone wants to meet you in the metro. Please don’t bring the adjutant.',
    'The stair is on the south side of the Foundry Ward.',
  ),
  setFlag(IC.depotSeen),
]);

const metro = scene('iron-capital-metro', R, IC.depotSeen, [
  say('front-runner', 'Nadia said you’d come. Lanterns low. Mind the third rail; it’s dead, but still.'),
  say('hale', 'Atlas student. Last time we met, it was on a beacon in a gale.'),
  say('hale', 'Draw night, every depot opens at once. Every drafted Kindrel walks free.'),
  say(
    'nadia',
    'Every drafted Kindrel, frightened, loose in a city of forges and trains.',
    'We’d stampede the districts, Tamsin.',
  ),
  say('hale', 'Then the districts learn what they’ve been part of. I didn’t start this.'),
  choose(
    ['Nadia is right. People will get hurt.', 'You’re right about the lottery.', 'There’s another way.'],
    [
      [say('hale', 'Maybe. Kindrels are hurt now, quietly, every draw night.'), regard(NADIA, 1)],
      [say('hale', 'I know I am. Being right is the easy part.')],
      [say('hale', 'There always is, at a university. Name it.')],
    ],
  ),
  say('kasimir', 'The Speaker. Lenora Fisk. The Marshal answers to the Assembly, on paper.'),
  say('nadia', 'Then we put it on paper. The ledger, and proof the lottery isn’t blind. Out loud.'),
  say(
    'hale',
    'You have until draw night. Then we open the doors.',
    'Your Speaker sits under the clock tower, in the Old Quarter. Go.',
  ),
  setFlag(IC.frontMet),
]);

const assembly = scene('iron-capital-assembly', R, IC.frontMet, [
  say('fisk', 'Speaker Fisk. The Assembly notes your arrival. The Assembly notes a great many things.'),
  say('kasimir', 'Speaker. Rule: the Marshal answers to the Assembly. Reason: so someone can stop him.'),
  say(
    'fisk',
    'In theory. In practice we debated defence for twenty years,',
    'and the Marshal simply built one.',
  ),
  choose(
    ['Here is the ledger.', 'The lottery isn’t blind.'],
    [
      [
        say(
          'fisk',
          'Kindrels forced to change and sold to the Ministry of Supply.',
          'Damning, and deniable. A shipping list.',
        ),
      ],
      [say('fisk', 'Nine names on one depot sheet. The Ministry will call it luck.')],
    ],
  ),
  say('fisk', 'I need the other half: the Ministry’s own weighting. Its copied championship records.'),
  say(
    'clock-keeper',
    'The Ministry files its copies in the old bunker vault. Cold keeps paper.',
    'The bunker door is on Depot Row.',
  ),
  say(
    'fisk',
    'This tower still has its broadcast horn. Every district hears it.',
    'Bring me the ledger and the records, and I will read them aloud. All of them.',
  ),
  say('nadia', 'And we’ll keep the Front waiting. We’ll ask them nicely. Then less nicely.'),
  choose(
    ['We’ll bring them.', 'And if you lose your nerve?'],
    [
      [say('fisk', 'Good. Quickly, please, before I think about it too hard.')],
      [say('fisk', 'Then the Assembly will note that I lost it. A fair question. Go.')],
    ],
  ),
  setFlag(IC.planMade),
]);

const archive = scene('iron-capital-archive', R, IC.planMade, [
  say(
    'records-clerk',
    'Oh! Nobody comes down at night. Are you from the Ministry?',
    'You’re not from the Ministry.',
  ),
  say('kasimir', 'Rule: the vault is public record. Reason: it is the Assembly’s vault. Technically.'),
  say(
    'records-clerk',
    'Technically, yes! Nobody has checked in years. Filing is by district, then by result.',
  ),
  say(
    'records-clerk',
    'Hall wins, championship placings, team lists. All copied from the public boards.',
    'Perfectly legal.',
  ),
  say('kasimir', 'And this column, “weight”. Strong results, high weight. High weight, drawn first.'),
  choose(
    ['Is my name in here?', 'Copy everything.'],
    [
      [
        say(
          'kasimir',
          'Here. “Visiting; residence pending.” The highest weight on the page.',
          'You would be drawn the week you settled anywhere.',
        ),
      ],
      [say('records-clerk', 'There’s a copying desk! Nobody has used it since the last clerk retired.')],
    ],
  ),
  say(
    'kasimir',
    'There is a case here marked “Rootstock”. A paper inside, with two authors.',
    'Ashdown and Strand.',
  ),
  say('mira-stoll', 'That case is the Marshal’s, under seal. The records you may keep. They are public.'),
  say('mira-stoll', 'Regulation twelve. The Ministry does not hide what is legal. It only files it.'),
  choose(
    ['Leave the paper.', 'That paper was stolen.'],
    [
      [say('mira-stoll', 'Sensible. The Marshal will want to meet you, I think.')],
      [say('mira-stoll', 'Then report it to the Assembly. I’m sure it will note it.')],
    ],
  ),
  say(
    'kasimir',
    'We have the records. The paper we come back for.',
    'First, the metro. Hale must hear this before draw night.',
  ),
  setFlag(IC.recordsFound),
]);

const frontBreak = scene('iron-capital-front-break', R, IC.recordsFound, [
  say('front-runner', 'Hale moved it up. Tonight. Someone saw you in the vault.'),
  say('hale', 'The Ministry knows you have the records. The depots lock tight by morning. We go tonight.'),
  say(
    'nadia',
    'We won’t. Not like this. We never asked the drafted Kindrels anything, Tamsin.',
    'We’d only be choosing for them.',
  ),
  say('hale', 'Somebody has to choose. Nobody else is.'),
  say('nadia', 'We are choosing. The broadcast. And we’re entering the championship here, as always.'),
  choose(
    ['Stand with Nadia.', 'Ask Hale for one more night.'],
    [
      [say('nadia', 'Thank you. We needed someone to say it out loud.'), regard(NADIA, 1)],
      [say('hale', 'One night. Not two.')],
    ],
  ),
  say('hale', 'One night, then. If your Speaker loses her nerve, we open the doors at dawn.'),
  say('hale', 'Nadia. You were the best of us at the pickets. Don’t let them make you a mascot.'),
  say('nadia', 'Then we’ll keep arguing. We’re still not quitting.'),
  say(
    'front-runner',
    'We’ll put the line’s power back. Trains by morning.',
    'Draw night is now. Get to Depot Row and hold the trains.',
  ),
  setFlag(IC.frontHeld),
  setFlag(IC.metroRestored),
]);

const depots = scene('iron-capital-depots', R, IC.frontHeld, [
  say('depot-sergeant', 'Draw night. Line closed, by order of the adjutant. Nobody near the pens.'),
  say(
    'kasimir',
    'Sergeant, we are not here to open the pens.',
    'We are here to hold the trains until the Speaker has spoken.',
  ),
  say('depot-sergeant', 'Orders are orders. If you want the trains held, you’ll have to go through me.'),
  battle(IRON_CAPITAL_TRAINERS.depotSergeant, 'story', [
    say('depot-sergeant', 'Fine. The trains wait. Honestly, I’d rather they did.'),
  ]),
  say('officer-volk', 'Kasimir. They told me to load tonight. Early. Before the Speaker speaks.'),
  say('kasimir', 'Father. The list is weighted. We found the column. Nine of fourteen, on your sheet.'),
  say('officer-volk', 'I signed for our own hauler off a sheet like that.'),
  choose(
    ['Hold the trains, sir.', 'Kasimir, tell him the rule.'],
    [
      [
        say(
          'officer-volk',
          'A train held is a train late. I have never run a late train.',
          'Tonight I will.',
        ),
      ],
      [
        say('kasimir', 'Rule: a depot serves the people. Reason: …that one still has its reason.'),
        say('officer-volk', 'Then the trains wait.'),
        regard(KASIMIR, 1),
      ],
    ],
  ),
  say('depot-sergeant', 'The east depot didn’t get the word. They’re loading.'),
  battle(IRON_CAPITAL_TRAINERS.depotGuard, 'story', [
    say(
      'officer-volk',
      'Go on, to the clock tower. The Speaker needs that stair clear.',
      'I’ll ring the other depots myself. Officer to officer.',
    ),
  ]),
  setFlag(IC.depotsHeld),
]);

const stoll = scene('iron-capital-stoll', R, IC.depotsHeld, [
  say('clock-keeper', 'The horn is oiled and the Speaker is on her way. The adjutant is on the stair.'),
  say('mira-stoll', 'Regulation nine. No broadcast without the Marshal’s seal. The tower is closed.'),
  say('mira-stoll', 'I wrote the lottery’s procedures. Every one is legal. I checked them myself. Twice.'),
  choose(
    ['Legal isn’t the same as fair.', 'Who wrote the weighting?', 'Step aside.'],
    [
      [say('mira-stoll', 'Fair is a word for debates. Legal is a word for procedures.')],
      [say('mira-stoll', '…The Ministry of Supply. Not me. I was told the draw was blind.')],
      [say('mira-stoll', 'I don’t step aside. I’m an adjutant.')],
    ],
  ),
  say('mira-stoll', 'Then let us be procedural. A battle, by the book. Win, and the stair is yours.'),
  battle(IRON_CAPITAL_TRAINERS.stoll, 'story', [
    say(
      'mira-stoll',
      'Procedure is satisfied.',
      'The Marshal asks to see you at the Citadel. Before the Speaker reads.',
    ),
    say(
      'fisk',
      'Go. The Citadel door is at the north-east of this square.',
      'I’ll be at the horn. I have waited twenty years; I can wait an hour.',
    ),
    setFlag(IC.stollBeaten),
  ]),
]);

const kael = scene('iron-capital-kael', R, IC.stollBeaten, [
  say('kael', 'Atlas student. Sit, if you like. The arena is empty at night. I prefer it so.'),
  say('kael', 'Every region guards itself, and none of them well. I am offering one wall.'),
  say('kael', 'The lottery is weighted. Of course it is. A defence needs the strongest, not the luckiest.'),
  say(
    'kael',
    'The records are public. The method came from the Shelf. The plan is mine.',
    'None of it is hidden from anyone who reads.',
  ),
  choose(
    ['Hear him out.', 'Stand firm.'],
    [
      [
        setFlag(IC.heard),
        clearFlag(IC.opposed),
        say(
          'kael',
          'The Assembly debated defence for twenty years. I acted. That is the whole of my offence.',
          'Note that I am right about the twenty years.',
        ),
      ],
      [
        setFlag(IC.opposed),
        clearFlag(IC.heard),
        say('kael', 'Then we settle it as your sport does. Fairly. I insist on that.'),
      ],
    ],
  ),
  battle(IRON_CAPITAL_TRAINERS.kael, 'boss', [
    say('kael', 'You fought well. I note it. I note everything.'),
    say(
      'kael',
      'I planned for this. The Speaker will read; the Assembly will vote. Let them.',
      'Go back to the clock tower. You will want to hear it.',
    ),
    setFlag(IC.kaelBeaten),
  ]),
]);

const resolution = scene('iron-capital-resolution', R, IC.kaelBeaten, [
  say('clock-keeper', 'Horn’s warm. Every district, all at once. Speak up, Speaker.'),
  say(
    'fisk',
    'This is Speaker Fisk. I hold a ledger and the Ministry’s own records.',
    'I will read them aloud. All of them.',
  ),
  say('kasimir', 'She is reading every name. Every weight. My father is listening at the depot.'),
  say(
    'fisk',
    'The motion to censure the Marshal carries. The lottery is ended.',
    'I never thought I’d say that.',
  ),
  say('nadia', 'The Front stood down. Tamsin says she’ll be at the championship. With a placard.'),
  choose(
    ['You found your courage, Speaker.', 'What happens to the drafted Kindrels?'],
    [
      [say('fisk', 'Late, and all at once. The Assembly notes it.')],
      [say('fisk', 'They go home. The depots open by daylight, one district at a time. No stampede.')],
    ],
  ),
  say('front-runner', 'The Iron Fleet has left Portwatch. Every ship, on the turn of the tide.'),
  say(
    'kasimir',
    'With conscripts aboard. The changed ones from the smokestack yard.',
    'And the sealed case from the vault: the paper, and a copy of the Loom’s inscription.',
  ),
  say(
    'kasimir',
    'He planned for losing. He told us so.',
    'The championship still opens at the Citadel. Enter it. I will.',
  ),
  when(
    IC.heard,
    [say('fisk', 'You let him make his case. The Assembly will make its own, in the record.')],
    [say('fisk', 'You stood firm when I had not yet. Thank you.')],
  ),
  setFlag(IC.storyDone),
]);

const championship = scene('iron-capital-championship', R, IC.storyDone, [
  say('citadel-herald', 'The Citadel arena opens for the championship! Sixty-four trainers, one bracket!'),
  say('citadel-herald', 'The High Council waits at the top, and the champion waits above them.'),
  say('kasimir', 'Rule: no favours in a bracket. Reason: you wouldn’t want one. I am entered too.'),
  say('nadia', 'We’re entered too. We asked. They said yes. Loudly.'),
  say('hale', 'Brought a placard. Win anyway.'),
  say('citadel-herald', 'Challenger, take your place!'),
  battle(IRON_CAPITAL_TRAINERS.championship, 'championship', [
    setFlag(IC.championship),
    say('citadel-herald', 'The Iron Capital championship is decided! The Citadel salutes its champion!'),
  ]),
]);

const handoff = scene('iron-capital-handoff', R, IC.championship, [
  say('kasimir', 'One more thing. The harbour office keeps a copy of every course a ship files.'),
  say('kasimir', 'The Iron Fleet filed its course. Rule: every ship files. Reason: so it can be found.'),
  say('kasimir', 'Here. The fleet’s charts. They end at the one place nobody has a map of.'),
  say(
    'fisk',
    'The Assembly cannot follow the Marshal there. The Assembly notes that you can.',
    'Take the charts to the travel desk at the university.',
  ),
  choose(
    ['We’ll find him.', 'Come with us, Kasimir.'],
    [
      [say('kasimir', 'Then I will read the charts for you. Someone should know the reason for every turn.')],
      [
        say('kasimir', 'I was always coming. My rule. Reason: I would like to see how it ends.'),
        regard(KASIMIR, 1),
      ],
    ],
  ),
  setFlag(IC.fleetCharts),
  setFlag(IC.handoffDone),
]);

// Optional scenes: town arrivals and the smokestack yard. Short, and never on the spine.
const canalWard = scene('iron-capital-canal-ward', R, IC.arrived, [
  say(
    'canal-lockkeeper',
    'The canals rise every draw night. Not the water. The talk.',
    'Everyone knows someone whose Kindrel went to the depots.',
  ),
]);

const oldQuarter = scene('iron-capital-old-quarter', R, IC.arrived, [
  say(
    'clock-keeper',
    'The tower’s horn hasn’t sounded since the old Assembly days.',
    'I oil it every week anyway.',
  ),
]);

const grainhold = scene('iron-capital-grainhold', R, IC.arrived, [
  say('grainhold-farmer', 'They took our plough-puller last spring. Name came up, they said.'),
  say('grainhold-farmer', 'I won the harvest-fair hall three years running. Funny, that.'),
]);

const quarrytown = scene('iron-capital-quarrytown', R, IC.arrived, [
  say(
    'quarry-foreman',
    'The Ministry buys our stone for the Citadel walls. Pays on time, I’ll give them that.',
  ),
  say('quarry-foreman', 'Took two of my crew’s Kindrels in the spring draw, though. The strong ones.'),
]);

const portwatch = scene('iron-capital-portwatch', R, IC.arrived, [
  when(
    IC.storyDone,
    [say('harbour-pilot', 'Empty berths where the Iron Fleet sat. The quiet is strange.')],
    [
      say('harbour-pilot', 'That’s the Iron Fleet at anchor. Grey hulls, sealed holds.'),
      say('harbour-pilot', 'They load at night. Crates that breathe. I see what I see, no more.'),
    ],
  ),
]);

const timberfall = scene('iron-capital-timberfall', R, IC.arrived, [
  say('sawyer', 'Draw night’s coming. I keep my partner up in the mill loft till it’s over.'),
  say('sawyer', 'Probably doesn’t help. Makes me feel better, though.'),
]);

const smokestacks = scene('iron-capital-smokestacks', R, IC.arrived, [
  say('depot-sergeant', 'Training yard. Ministry stock, shipped in. Strong as engines.'),
  say(
    'depot-sergeant',
    'They don’t look at you. Never have. They follow orders and stand still between them.',
    'Mine used to argue with me. I miss that.',
  ),
]);

// Track TOWNLIFE-iron-capital: one story beat on each road that had none. Optional, short, never
// on the spine; each plays once on entering its road.
const drawNotice = scene('iron-capital-draw-notice', R, `${IC.arrived} && !${IC.storyDone}`, [
  say('draw-crier', 'Draw notice for the Foundry district! Every household Kindrel is entered.'),
  say('draw-crier', 'Names are read at the depots at the turn of the month. Report when called.'),
  say('vent-tender', 'He reads it at every post. Every post. Like we might have missed the last one.'),
]);

const drawCourier = scene('iron-capital-draw-courier', R, `${IC.arrived} && !${IC.storyDone}`, [
  say('draw-courier', 'Make way! Draw lists for Grainhold! Make way!'),
  say('grainhold-farmer', 'Every Kindrel in the fields bolts when that horn goes. Every week.'),
]);

const fleetTender = scene('iron-capital-fleet-tender', R, `${IC.arrived} && !${IC.storyDone}`, [
  say('fleet-bosun', 'Clear the channel! Fleet cargo coming through!'),
  say('fleet-bosun', 'No, you can’t see the hold. Nobody sees the hold. Row on.'),
]);

const frostPatrol = scene('iron-capital-frost-patrol', R, `${IC.depotSeen} && !${IC.depotsHeld}`, [
  say('depot-sergeant', 'A private walked off from the depots with his issued Kindrel.'),
  say(
    'depot-sergeant',
    'If you see him, I would rather you didn’t tell me.',
    'Regulation says I ask. It does not say I hurry.',
  ),
]);

const stoneConvoy = scene('iron-capital-stone-convoy', R, `${IC.arrived} && !${IC.storyDone}`, [
  say('convoy-carter', 'Heave! Heave! No good. Sunk to the axles again.'),
  say('convoy-carter', 'Citadel stone for the Marshal’s new wall. The sand doesn’t care whose wall it is.'),
]);

const fernNets = scene('iron-capital-fern-nets', R, `${IC.arrived} && !${IC.storyDone}`, [
  say('requisition-officer', 'Nets along both sides of the trail. Quota is forty by draw night.'),
  say('requisition-officer', 'Count them, write them down, don’t name them. Names make it harder.'),
]);

/** Iron Capital's scenes, in the order the stub driver tries them. */
export const IRON_CAPITAL_SCENES: readonly StoryScene[] = [
  arrival,
  depot,
  metro,
  assembly,
  archive,
  frontBreak,
  depots,
  stoll,
  kael,
  resolution,
  championship,
  handoff,
  canalWard,
  oldQuarter,
  grainhold,
  quarrytown,
  portwatch,
  timberfall,
  smokestacks,
  drawNotice,
  drawCourier,
  fleetTender,
  frostPatrol,
  stoneConvoy,
  fernNets,
];
