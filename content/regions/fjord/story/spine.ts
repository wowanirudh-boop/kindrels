/**
 * Fjord Isles, "Dark Beacon" (bible §4.5): the five-beat spine, the championship lead-in and
 * the handoff.
 *
 *   Arrival       fjord-arrival          Harrowhaven; the first region's partner; arrival slot
 *   Problem       fjord-dark-beacon      Beaconholm's dark lighthouse; the Front; Tallow
 *   Escalation    fjord-copper-mine      the mine's exhausted Kindrels; the Ministry of Supply
 *                                        clerk buys the copper (Dominion, in part); mid slot
 *   (clue)        fjord-sea-caves        the cave cousins: `isolated-lineage`
 *   Confrontation fjord-drowned-church   a Front lieutenant at the drowned church
 *                 fjord-beacon           Hale on the beacon; stance choice
 *   Resolution    fjord-beacon-resolution  the mine shut; Hale escapes with respect; story done
 *   Championship  fjord-championship     Northsound; the clerk copies the records;
 *                                        pre-championship slot
 *   Handoff       fjord-handoff          the sea-cave field notes for the Atlas board
 *
 * plus four short town arrivals. Every scene reads and sets only `fjord-` flags, hub-free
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

const R = 'fjord';

/** The region's flags. `STORY_DONE` is `story:fjord:done` in the bible's notation. */
export const FJ = {
  arrived: 'fjord-arrived',
  beaconSeen: 'fjord-lighthouse-visited',
  mineFound: 'fjord-mine-found',
  clue: 'fjord-clue',
  lieutenantBeaten: 'fjord-lieutenant-beaten',
  heard: 'fjord-stance-heard',
  opposed: 'fjord-stance-opposed',
  haleBeaten: 'fjord-hale-beaten',
  storyDone: 'fjord-story-done',
  /** The world's championship flag (engine/world/travel `championshipFlag('fjord')`). */
  championship: 'fjord-championship-complete',
  handoffDone: 'fjord-handoff-done',
} as const;

export const FJORD_CLUE = clueId('isolated-lineage');

/**
 * The event that asks the creatures system to offer the first partner. It fires only in the
 * player's first region (count 0), whichever region that is (bible §3, chapter 0). The same
 * value as Tidewater's; the tests check the two agree.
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
export const FJORD_TRAINERS = {
  copperholdGuard: 'fjord-copperhold-brede',
  lieutenant: 'fjord-front-edda-krag',
  hale: 'fjord-front-hale',
  /** The venue's registrar: the game runs the real championship in this battle's place. */
  championship: championshipMarker(R),
} as const;

const arrival = scene('fjord-arrival', R, 'true', [
  byTier(
    [say('harbourmaster-kett', 'Mind the ropes. Welcome to Harrowhaven.', 'You’ll be the Atlas student.')],
    [
      say(
        'harbourmaster-kett',
        'An Atlas student with a few regions behind you. The ferry crews talk.',
        'Welcome to Harrowhaven.',
      ),
    ],
    [
      say(
        'harbourmaster-kett',
        'You’re the one from the rankings! Welcome to Harrowhaven.',
        'Mind the ropes anyway.',
      ),
    ],
  ),
  when(STARTER_GATE, [
    say(
      'harbourmaster-kett',
      'The professor wrote ahead. Every Atlas student is introduced to someone young.',
    ),
    say('harbourmaster-kett', 'The rockpools by the boatwright’s rack are full of them. Crouch down. Wait.'),
    emit(STARTER_OFFER_EVENT, { region: R }),
    say('harbourmaster-kett', 'There. It chose you. Good. The fjord is kinder with company.'),
  ]),
  say(
    'harbourmaster-kett',
    'Bad week to arrive. Beaconholm’s lighthouse went dark three nights ago.',
    'No lamp, no warning. The evening ferry ran onto the Harrow rocks.',
  ),
  say(
    'harbourmaster-kett',
    'Everyone got off, wet and furious. The ferry’s still out there, leaning.',
    'Folk say the Liberation Front let the lighthouse Kindrels go.',
  ),
  choose(
    ['Who are the Liberation Front?', 'Was anyone hurt?', 'I’ll go and look.'],
    [
      [
        say(
          'harbourmaster-kett',
          'Folk who say Kindrels shouldn’t work for people. Tamsin Hale leads them.',
          'She was champion here, once. Walked away from it.',
        ),
      ],
      [say('harbourmaster-kett', 'Bruises and pride. We were lucky. Next time we might not be.')],
      [say('harbourmaster-kett', 'Good. I like someone who goes and looks.')],
    ],
  ),
  say('harbourmaster-kett', 'Find Keeper Morrow at Beaconholm lighthouse. She’ll tell it straight.'),
  say(
    'harbourmaster-kett',
    'It’s over Heather Moor and up the Cliff Walk.',
    'Try our hall across the street first. Sigrun will toughen you up.',
  ),
  rivalSlot('arrival'),
  ...flavourAfterSlot(),
  setFlag(FJ.arrived),
]);

const darkBeacon = scene('fjord-dark-beacon', R, FJ.arrived, [
  byTier(
    [say('keeper-morrow', 'Keeper Morrow. You’re the student Kett sent? Come up. Mind the cold.')],
    [say('keeper-morrow', 'Keeper Morrow. Kett says you’ve seen a few regions. Seen a dark lighthouse yet?')],
    [say('keeper-morrow', 'A ranked trainer at my door. Pity the lamp can’t see you. Keeper Morrow.')],
  ),
  say(
    'keeper-morrow',
    'Four beacon Kindrels kept the lamp lit. Their glow, behind the lens, all night.',
    'Three nights ago I came up and the roost was empty. The door was propped open.',
  ),
  say(
    'keeper-morrow',
    'Thirty winters I’ve kept them. Fed them, sung to them.',
    'I never once asked if they wanted the work. Never thought to.',
  ),
  say('front-lookout', 'They didn’t want it. Nobody asked them, so we did. They chose to go.'),
  say('keeper-morrow', 'And the ferry? Did the ferry choose the Harrow rocks?'),
  say('front-lookout', 'Nobody was hurt. That matters to us. It does.'),
  choose(
    ['Ships need that light.', 'Did they really choose?', 'Why now?'],
    [
      [say('front-lookout', 'Then light a lamp. Oil burns fine. Kindrels aren’t lamp oil.')],
      [say('front-lookout', 'We opened the door and waited all night. They went. Every one.')],
      [say('front-lookout', 'Because of what we found under the moor.')],
    ],
  ),
  say(
    'front-lookout',
    'Hale says: go and look in the copper mine under the moor.',
    'Then tell her she’s wrong.',
  ),
  say(
    'tallow',
    'Orrin Tallow, Copperhold. That ferry carried my catch and my copper.',
    'Pamphlets don’t pay for either.',
  ),
  say('tallow', 'The mine is company land, student. Closed to visitors. Nothing to see but rails.'),
  say(
    'keeper-morrow',
    'Orrin says that a lot lately. I’d go and see the rails.',
    'The mine door is on Heather Moor, on its north side.',
  ),
  setFlag(FJ.beaconSeen),
]);

const copperMine = scene('fjord-copper-mine', R, FJ.beaconSeen, [
  say('copperhold-guard', 'Company gallery. No visitors. Mr Tallow’s orders.'),
  choose(
    ['I’m going in.', 'What’s down there?'],
    [
      [say('copperhold-guard', 'Then I’ve orders for that too.')],
      [say('copperhold-guard', 'Rails. Ore. Kindrels pulling the carts. Same as always. Still no visitors.')],
    ],
  ),
  battle(FJORD_TRAINERS.copperholdGuard, 'story', [
    say('copperhold-guard', 'Fine. Go and look. I just keep the gate.'),
  ]),
  say('shift-keeper-lusk', 'You got past the gate? Then you’d better see it. All of it.'),
  say(
    'shift-keeper-lusk',
    'Twelve of them pull the carts. Double shifts since fish prices fell.',
    'Look at their eyes. They sleep standing up, between loads.',
  ),
  say('shift-keeper-lusk', 'I’ve asked for rest days for two years. “Next season,” he says.'),
  choose(
    ['This has to stop.', 'Does Tallow know?'],
    [
      [say('shift-keeper-lusk', 'It does. I can’t stop it on my own.')],
      [say('shift-keeper-lusk', 'He signs the shift sheets himself.')],
    ],
  ),
  say('supply-clerk', 'Pardon me. Ministry of Supply. Forty crates of copper, as agreed.'),
  say('supply-clerk', 'The Ministry doesn’t ask how ore is raised. Only that it arrives. Good day.'),
  say(
    'tallow',
    'I told you it was closed.',
    'Fish prices fell by half. Should I let the village go hungry instead?',
  ),
  say('tallow', 'They’re tough, those Kindrels. They’d stop if it was too much. Wouldn’t they?'),
  say('shift-keeper-lusk', 'They can’t stop, Mr Tallow. That’s what tired means.'),
  rivalSlot('mid'),
  ...flavourAfterSlot(),
  say(
    'shift-keeper-lusk',
    'Morrow sent word. Her beacon Kindrels were seen in the sea caves under Beaconholm.',
    'The stair is by the boat sheds. Take a lantern.',
  ),
  setFlag(FJ.mineFound),
]);

const seaCaves = scene('fjord-sea-caves', R, FJ.mineFound, [
  say('keeper-morrow', 'You found the grotto. Good. Lantern low; they don’t like it bright.'),
  say('keeper-morrow', 'There. My four, from the lighthouse. And beside them… cousins.'),
  say(
    'keeper-morrow',
    'Same line as mine, I’d swear it. Same fins, same glow.',
    'But pale as milk, with eyes like saucers, and long fins for still water.',
  ),
  choose(
    ['They changed down here.', 'Are they a different kind?'],
    [
      [
        say(
          'keeper-morrow',
          'Generations in the dark, cut off from the open sea. They became what they lived.',
        ),
      ],
      [say('keeper-morrow', 'Same kind. Different lives. The lives made the difference.')],
    ],
  ),
  say('keeper-morrow', 'Mine glow to be seen through fog. These glow to see by. Nobody taught them that.'),
  say('keeper-morrow', 'They met the dark, again and again, and changed when they were ready. Not before.'),
  choose(
    ['Write it all down.', 'Sketch the cave cousins.'],
    [
      [say('keeper-morrow', 'Field notes, then. Your university will want every word.')],
      [say('keeper-morrow', 'Sketch them close. Then the notes. Your university will want both.')],
    ],
  ),
  clue(FJORD_CLUE),
  setFlag(FJ.clue),
  say('keeper-morrow', 'My four look settled here. I won’t drag them back. That’s their choice now.'),
  say(
    'keeper-morrow',
    'A Front boat is moored at the drowned church, out on Kelp Sound.',
    'If you want Hale, start there. The cave mouth opens right onto the Sound.',
  ),
]);

const drownedChurch = scene('fjord-drowned-church', R, FJ.clue, [
  say('lieutenant-sorley', 'Lieutenant Sorley. Hale said the Atlas student would come by water.'),
  say('lieutenant-sorley', 'You saw the mine. You saw the caves. You know we’re right about some of it.'),
  say(
    'lieutenant-sorley',
    'Tonight Hale takes the beacon’s lens. No lens, no roost.',
    'No Kindrel kept in that tower again.',
  ),
  choose(
    ['Ships will run aground.', 'Then I’ll stop her.'],
    [
      [say('lieutenant-sorley', 'Ships can carry lamps. We’ve said so for years. Nobody listens.')],
      [say('lieutenant-sorley', 'You’ll have to get past the crew first.')],
    ],
  ),
  battle(FJORD_TRAINERS.lieutenant, 'story', [
    say(
      'lieutenant-sorley',
      'Fair. You battle like someone who asked first.',
      'She’s on the beacon. Climb to the lamp room at Beaconholm.',
    ),
  ]),
  setFlag(FJ.lieutenantBeaten),
]);

const beacon = scene('fjord-beacon', R, FJ.lieutenantBeaten, [
  say('keeper-morrow', 'She’s up in the lamp room. Hasn’t touched the lens yet. Waiting for you, I think.'),
  say('hale', 'Tamsin Hale. I was champion here. I know what the cheering costs.', 'They pay it, not us.'),
  say('hale', 'You saw the mine. Twelve Kindrels asleep on their feet, for copper.'),
  say(
    'hale',
    'A Kindrel that learns and chooses is someone, not something.',
    'You can’t own someone. Not for a lamp. Not for a cart.',
  ),
  say('hale', 'So the lens goes in the sea, and there’s no roost here ever again.'),
  choose(
    ['Hear her out.', 'Stand firm.'],
    [
      [
        setFlag(FJ.heard),
        clearFlag(FJ.opposed),
        say(
          'hale',
          'I don’t want ships on the rocks. I want nobody owned.',
          'I haven’t worked out how to have both. That’s the honest part.',
        ),
      ],
      [
        setFlag(FJ.opposed),
        clearFlag(FJ.heard),
        say('hale', 'Then we settle it the island way. On the cliff, in the wind.'),
      ],
    ],
  ),
  battle(FJORD_TRAINERS.hale, 'boss', [
    say('hale', 'You battle well. So did I. That’s how I know.'),
    setFlag(FJ.haleBeaten),
  ]),
]);

const resolution = scene('fjord-beacon-resolution', R, FJ.haleBeaten, [
  say(
    'hale',
    'The lens stays. You won that fair.',
    'The mine, though. That doesn’t wait for anyone’s battle.',
  ),
  say(
    'keeper-morrow',
    'It hasn’t. Lusk took half of Beaconholm down the mine this morning. Lanterns and all.',
  ),
  say('tallow', 'They saw it. All of them. My neighbours, looking at me like that.'),
  say(
    'tallow',
    'The mine’s shut, from today. The Kindrels choose their own shifts, or none.',
    'I’ll find another way to keep the boats out.',
  ),
  choose(
    ['That’s a start.', 'Why did it take this long?'],
    [
      [say('tallow', 'It is. I’ll make it more than that.')],
      [say('tallow', 'Because nobody made me look. That’s not a reason. It’s just true.')],
    ],
  ),
  when(
    FJ.heard,
    [say('hale', 'You listened. Most trainers don’t. I won’t forget it.')],
    [say('hale', 'You stopped me. Fair. Next time I’ll be harder to stop.')],
  ),
  say(
    'hale',
    'Harbour watch on the stair. That’s my cue.',
    'You’re all right, Atlas. Don’t let the cheering make you deaf.',
  ),
  say('keeper-morrow', 'Out of the lamp-room window and down a rope. Champions.'),
  say('keeper-morrow', 'I’ll light the lamp tonight. With oil, like the lookout said.'),
  say(
    'keeper-morrow',
    'The isles can cheer again. The championship is at Northsound,',
    'past Steamholt and the black sands. Go when you’re ready.',
  ),
  setFlag(FJ.storyDone),
]);

const championship = scene('fjord-championship', R, FJ.storyDone, [
  byTier(
    [say('northsound-herald', 'Northsound welcomes a new challenger! From the Atlas Project, no less!')],
    [
      say(
        'northsound-herald',
        'A challenger with halls in other regions behind them! Northsound is honoured!',
      ),
    ],
    [say('northsound-herald', 'From the world rankings, in our arena! Northsound, let them hear you!')],
  ),
  say(
    'northsound-herald',
    'Sixty-four trainers. One bracket. The High Council waits at the top,',
    'and the champion waits above them.',
  ),
  say(
    'supply-clerk',
    'Don’t mind me. Copying the records: names, teams, results.',
    'Public records. Copying them is perfectly allowed.',
  ),
  choose(
    ['What are they for?', 'Spell my name right.'],
    [
      [say('supply-clerk', 'For the Ministry. The Ministry likes to know who is good at things.')],
      [say('supply-clerk', 'Every letter. The Ministry is very particular about names.')],
    ],
  ),
  rivalSlot('preChampionship'),
  ...flavourAfterSlot(),
  say('northsound-herald', 'Challenger, take your place!'),
  battle(FJORD_TRAINERS.championship, 'championship', [
    setFlag(FJ.championship),
    say('northsound-herald', 'The Fjord championship is decided! Northsound, cheer your new champion!'),
  ]),
]);

const handoff = scene('fjord-handoff', R, FJ.championship, [
  say('keeper-morrow', 'Came down from the lighthouse for the final. Wouldn’t have missed it.'),
  say('keeper-morrow', 'Here: the sea-cave notes, copied fair. For your professor’s board.'),
  say(
    'keeper-morrow',
    'Ask her this from me: if they change by what they live,',
    'what are we teaching ours?',
  ),
  choose(
    ['I’ll ask her.', 'Come and ask her yourself.'],
    [
      [say('keeper-morrow', 'Good. Ferry’s running again. Lamp’s lit. Mind the rocks anyway.')],
      [say('keeper-morrow', 'Me, leave the light? …Next winter, maybe. If the lamp behaves.')],
    ],
  ),
  setFlag(FJ.handoffDone),
]);

// Town arrivals: short, optional, by reputation tier where a local greets.
const pinecrest = scene('fjord-pinecrest', R, FJ.arrived, [
  byTier(
    [say('hut-warden', 'Climbers’ hut! Ropes, hooks, hot tea. Weather’s turning, mind.')],
    [say('hut-warden', 'The travelling student! Ropes are on the wall. Weather’s turning, mind.')],
    [say('hut-warden', 'A ranked trainer in my hut. The weather’s still turning, mind.')],
  ),
  say('hut-warden', 'Glacier’s up the north trail. Go with a line, come back with all your fingers.'),
]);

const beaconholm = scene('fjord-beaconholm', R, FJ.arrived, [
  say('front-lookout', 'Leaflet? “Ask your Kindrels.” That’s all it says. Go on, it’s free.'),
]);

const steamholt = scene('fjord-steamholt', R, FJ.arrived, [
  byTier(
    [say('bath-attendant', 'Welcome to Steamholt! Boots off at the pools, worries off at the gate.')],
    [say('bath-attendant', 'The travelling student! I heard you were on the isles. Boots off, worries off.')],
    [say('bath-attendant', 'From the rankings, in my pools! Boots off. Worries off. Autographs later.')],
  ),
  say(
    'bath-attendant',
    'The mine’s shift keepers come up for a soak now and then.',
    'Their Kindrels sleep the whole time. Every time.',
  ),
]);

const northsound = scene('fjord-northsound', R, FJ.arrived, [
  say('supply-clerk', 'Ministry of Supply. Copper by the crate, records by the page. A busy week.'),
]);

/** Fjord's scenes, in the order the stub driver tries them. */
export const FJORD_SCENES: readonly StoryScene[] = [
  arrival,
  darkBeacon,
  copperMine,
  seaCaves,
  drownedChurch,
  beacon,
  resolution,
  championship,
  handoff,
  pinecrest,
  beaconholm,
  steamholt,
  northsound,
];
