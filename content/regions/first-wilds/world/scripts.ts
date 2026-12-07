/**
 * First Wilds script hooks (track R8): named and empty. The story bible (track T12b) fills
 * them; nothing here writes dialogue. Each hook is an `enterArea` trigger with no script, so
 * the story track can drop its commands in without touching the maps. The list is also in
 * `NOTES.md`.
 *
 * Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` for `enterArea` triggers.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

export interface EnterAreaHook {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId | 'hub';
  /** What the story track puts here. */
  purpose: string;
  script: readonly EventCmd[];
}

const hook = (id: string, areaId: string, purpose: string): EnterAreaHook => ({
  id: `first-wilds-${id}`,
  on: 'enterArea',
  areaId,
  region: 'first-wilds',
  purpose,
  script: [],
});

export const FIRST_WILDS_HOOKS: readonly EnterAreaHook[] = [
  hook('arrive-emberroot', 'emberroot', 'region arrival: the first view of the continent'),
  hook('arrive-stonecircle', 'stonecircle', 'town arrival: the crossroads'),
  hook('arrive-mirror-lake', 'mirror-lake', 'town arrival: the glacier-lake town'),
  hook('arrive-reedmouth', 'reedmouth', 'town arrival: the estuary town'),
  hook('arrive-rootgather', 'rootgather', 'town arrival: the forest village'),
  hook('site-first-nest', 'first-nest', 'faction location: the nest the global factions fight over'),
  hook('site-origin-tree', 'origin-tree', 'faction location: the full reveal of the global factions'),
  hook('clue-fossil-cliffs', 'fossil-cliffs', 'the clue site: what the fossils say about the first Kindrels'),
  hook('venue-world-arena', 'world-arena', 'the championship venue: arrival at the global championship'),
];

/*
 * Town services and townsfolk (track TOWNS): each district's healer, shop clerk and the people
 * who live and work there, as `interact` triggers. Lines that change with the story read only
 * First Wilds' own flags (`story/spine.ts`, `FW`), and never name what the player has not seen.
 */
const T = townsfolkFor('first-wilds');

const NEST_HELD = 'first-wilds-nest-held';
const ALLIANCE = 'first-wilds-alliance';
const STORY_DONE = 'first-wilds-story-done';

export const FIRST_WILDS_TOWNSFOLK: readonly TownTrigger[] = [
  // Emberroot: the gate town on the badlands.
  T.healer(
    'emberroot',
    'emberroot-healer',
    'Healer',
    ['Ash in the lungs, ash in the fur. Let me see your Kindrels.'],
    ['There. Warm through, like a stone left by the vent.', 'Come back here if the Wilds wear you down.'],
  ),
  T.shop('emberroot', 'emberroot-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [
      [
        'Orbs, salves, charms. The fleet bought half my stock and paid in good coin.',
        'I kept the half they didn’t understand.',
      ],
    ],
    after: [
      [
        'University folk keep asking for field notebooks. I sell orbs.',
        'I sell notebooks now too. Don’t tell the Steward.',
      ],
    ],
  }),
  T.folk('emberroot', 'emberroot-keeper', 'Emberroot keeper', {
    flag: NEST_HELD,
    before: [
      [
        'You came in on the fleet’s charts. So did the fleet, four days ago.',
        'Their crews marched up the cliff road and never looked back at the town.',
      ],
      ['The Steward met you at the gate, I hear. She meets everyone at the gate.'],
    ],
    after: [
      [
        'Word came down the cliff road: the nest holds, and the shells are back in the ring.',
        'The Order won’t say thank you. I will. Thank you.',
      ],
    ],
  }),
  T.folk('emberroot', 'ember-wayfarer', 'Wayfarer', [
    [
      'Cinderfall Road runs east from here, all ash and old fire.',
      'Walk it at a steady pace. The vents breathe on their own clock.',
    ],
    [
      'I mark the trail for whoever comes after. Lately that’s been fleet crews.',
      'They walk too fast and step on every vent.',
    ],
  ]),
  T.folk('emberroot', 'emberroot-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      [
        'Order warden, Emberroot post. The hall is open to challengers.',
        'Elder Imre Vaskel has kept its fire lit for sixty years.',
      ],
      ['The Steward’s orders are short: watch the visitors, and watch the fleet closer.'],
    ],
    after: [
      [
        'The Steward says the Wilds are a shared reserve now.',
        'So I’m to help visitors, not watch them. I’m learning.',
      ],
    ],
  }),
  T.folk('emberroot', 'emberroot-ash-kid', 'Kid', {
    flag: NEST_HELD,
    before: [
      ['The vents hum when a Kindrel hatches up at the nest. Gran says so.', 'I listen every night.'],
      ['Fleet folk asked me the way to the cliff road. I pointed. Was that wrong?'],
    ],
    after: [
      [
        'The vents hummed all night! Gran says a whole clutch hatched up at the nest.',
        'I told you I listen.',
      ],
    ],
  }),
  T.folk('emberroot', 'emberroot-vent-forager', 'Forager', [
    ['Ash scrub grows back greener after every eruption. Fire feeds the roots here.'],
    [
      'That’s the town’s name, you know. The old fire under, the roots on top.',
      'Mind the lava lookout. Admire it, don’t touch it.',
    ],
  ]),

  // Stonecircle: the crossroads of the plains, and the alliance's camp.
  T.healer(
    'stonecircle',
    'stonecircle-healer',
    'Healer',
    ['Every road in the Wilds crosses here, and every traveller limps in tired.', 'Let me see them.'],
    ['Rested and ready. The stones will still be standing when you come back.'],
  ),
  T.shop('stonecircle', 'stonecircle-shop-clerk', 'Shopkeeper', {
    flag: ALLIANCE,
    before: [
      [
        'Orbs, salves, charms. The carts come in from all four roads.',
        'Lately the fleet buys more than the carts can bring.',
      ],
    ],
    after: [['Business is good since the camp went up.', 'The soup is bad, but business is good.']],
  }),
  T.folk('stonecircle', 'stonecircle-keeper', 'Stonecircle keeper', {
    flag: ALLIANCE,
    before: [
      [
        'Stonecircle has always been where roads meet. Even before there were roads.',
        'The fleet’s charts mark our camp ground. Nobody asked us.',
      ],
    ],
    after: [
      [
        'Every faction round one fire, in my circle. The stones have seen stranger.',
        'Not much stranger, mind.',
      ],
    ],
  }),
  T.folk('stonecircle', 'ferrywright', 'Ferrywright', [
    ['A reed skiff for the estuary. Light enough to carry, steady enough to cross.'],
    [
      'Reedmouth lost its boats to the fleet. Mine were too small for them to bother with.',
      'Small has its uses.',
    ],
  ]),
  T.folk('stonecircle', 'sand-trader', 'Sand trader', [
    ['Dune treads. Strap them on and the deep sand south of here holds you up.'],
    [
      'The red rock road is old. The fleet’s survey carts sank to the axles.',
      'I sold them treads. Then I sold them more treads.',
    ],
  ]),
  T.folk('stonecircle', 'stonecircle-camp-forager', 'Forager', {
    flag: ALLIANCE,
    before: [
      ['The old camp ground sits empty most years. Fires in the ring only, the Steward says.'],
      ['I gather wild leeks out here. Somebody always turns up hungry.'],
    ],
    after: [
      [
        'I bring leeks for the camp soup. The cook thanks me and ruins them anyway.',
        'Nicest person in the camp, mind.',
      ],
    ],
  }),
  T.folk('stonecircle', 'stonecircle-stone-warden', 'Stone warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden. I keep the circle’s stones upright and its story straight.'],
      ['Elder Halma Grist says every battle among the stones is remembered.', 'So make yours a good one.'],
    ],
    after: [
      [
        'The Steward has opened the Wilds to your university. Walk softly in the circle.',
        'The stones are listening. They always were.',
      ],
    ],
  }),
  T.folk('stonecircle', 'stonecircle-plains-herder', 'Herder', [
    ['The grass out here is older than any town. The Kindrels graze it short and move on.'],
    [
      'The fleet’s carts cut ruts across the old grazing. The grass will forgive them.',
      'It takes a few seasons, that’s all.',
    ],
  ]),

  // Mirror Lake: the glacier-lake town.
  T.healer(
    'mirror-lake',
    'mirror-lake-healer',
    'Healer',
    ['Cold hands, warm Kindrels. That’s the rule by the lake.', 'Let me see to them.'],
    ['All well. The lake will show you looking much better already.'],
  ),
  T.shop('mirror-lake', 'mirror-lake-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. Everything kept dry, which is harder than it sounds up here.'],
  ]),
  T.folk('mirror-lake', 'mirror-lake-keeper', 'Lake keeper', {
    flag: STORY_DONE,
    before: [
      ['Lamps lit, ice checked, sky counted. All in order on my side of the lake.'],
      [
        'The fleet camped on the shore one night and left at dawn, heading east.',
        'They never looked at the sky once. Unlucky, that.',
      ],
    ],
    after: [
      [
        'The lake showed two dawns this week. One in the sky, one in the water.',
        'Something old woke and went back to sleep content. I can feel it.',
      ],
    ],
  }),
  T.folk('mirror-lake', 'lampwright', 'Lampwright', [
    ['A glow lantern burns cold and steady. It sees you through the dark under the ice.'],
    ['I learned the trade from the lake keeper. Everything she knows, I know half of.'],
  ]),
  T.folk('mirror-lake', 'mirror-lake-ice-fisher', 'Ice fisher', [
    ['Fish bite slower when the sky is clear. Kindrels bite faster. Watch your line.'],
    [
      'Elder Ylva Morrow fishes here at dawn. She says the lake shows how you battle.',
      'Hope it shows her something nice.',
    ],
  ]),
  T.folk('mirror-lake', 'mirror-lake-sky-reader', 'Sky reader', {
    flag: STORY_DONE,
    before: [
      [
        'I read the sky over the lake for the Order.',
        'The old records say a star fell here once. The lake still keeps the glint.',
      ],
    ],
    after: [
      [
        'The university wants copies of my sky records, and the Steward said yes!',
        'Twenty years of notes, and someone finally wants to read them.',
      ],
    ],
  }),
  T.folk('mirror-lake', 'mirror-lake-glacier-scout', 'Glacier scout', [
    ['The Glacier Steps go north from here. The ice moves a hand’s width every year.'],
    ['Take a lantern if you go under the ice. The lampwright won’t let you leave without one.'],
  ]),

  // Reedmouth: the estuary town.
  T.healer(
    'reedmouth',
    'reedmouth-healer',
    'Healer',
    ['Salt in the wounds, they say. Here it’s only salt. Let me rinse them off.'],
    ['Rested. The tide’s turning, too. A good time to travel.'],
  ),
  T.shop('reedmouth', 'reedmouth-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [['Orbs, salves, charms. I won’t sell you a boat. Nobody here can, this week.']],
    after: [
      [
        'The fleet stood down, and its crews rowed our boats back down the estuary.',
        'Orbs, salves, charms. Business as usual, with boats.',
      ],
    ],
  }),
  T.folk('reedmouth', 'reedmouth-keeper', 'Reedmouth keeper', {
    flag: STORY_DONE,
    before: [
      ['Forty boats in the estuary, last month. Today, none.', 'The coin’s in a chest. It doesn’t float.'],
    ],
    after: [['Thirty-eight boats came back. Two still owed.', 'I wrote it down. Politely.']],
  }),
  T.folk('reedmouth', 'reedmouth-mudlark', 'Mudlark', [
    ['Low tide is the best tide. The mud gives back what the river dropped.'],
    ['I found a shell bigger than my head once. The Order warden made me put it back.'],
  ]),
  T.folk('reedmouth', 'reedmouth-dock-hand', 'Dock hand', {
    flag: STORY_DONE,
    before: [
      ['No boats, no work. I’ve mended the same net four times.'],
      ['Elder Oswin Tarrant says patience is a skill. I’m getting very skilled.'],
    ],
    after: [
      ['Boats back, nets mended, work again. Patience paid.', 'Don’t tell the elder he was right. He knows.'],
    ],
  }),
  T.folk('reedmouth', 'reedmouth-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden, Reedmouth post. The estuary is the Wilds’ front door from the sea.'],
      ['The fleet came through it and took every boat in town. The Steward has not forgotten.'],
    ],
    after: [
      [
        'The Steward wants the university’s boats logged and welcomed. Welcomed! By me!',
        'I’m practising a smile.',
      ],
    ],
  }),

  // Rootgather: the village between the roots.
  T.healer(
    'rootgather',
    'rootgather-healer',
    'Healer',
    ['The roots keep the village warm and the Kindrels calm. Sit, let them rest.'],
    ['Rested and rooted. Go gently under the big trees.'],
  ),
  T.shop('rootgather', 'rootgather-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. The salves are moss-pressed. They smell odd and work well.'],
  ]),
  T.folk('rootgather', 'rootgather-keeper', 'Rootgather keeper', {
    flag: STORY_DONE,
    before: [
      [
        'The roots still hum. The Order says the great tree is listening.',
        'I trust the Order. They have kept these woods longer than anyone.',
      ],
    ],
    after: [
      [
        'The humming has gone soft, like breathing. What slept under the tree is content.',
        'The Order says the woods are shared now. Bring your students. Walk softly.',
      ],
    ],
  }),
  T.folk('rootgather', 'rootgather-vine-gardener', 'Gardener', [
    ['Nothing in Rootgather is planted. We just ask the roots where they’re going.'],
    ['Elder Maelis Thorne says change is earned, never given.', 'My vines agree. They take their time.'],
  ]),
  T.folk('rootgather', 'rootgather-moss-kid', 'Kid', {
    flag: STORY_DONE,
    before: [
      ['Fleet carts rattle past toward the big tree, day and night.', 'Nobody tells me what they’re for.'],
    ],
    after: [
      [
        'Something under the big tree woke up! Then it went back to sleep.',
        'Gran says that’s how the old ones say hello.',
      ],
    ],
  }),
  T.folk('rootgather', 'rootgather-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden. This is the Listening Root. The whole forest talks through it.'],
      ['Lately it talks about iron and strangers. The Steward hears every word.'],
    ],
    after: [
      [
        'The root has gone quiet and easy. The Steward calls it a good sign.',
        'Your university may study it now. Gently, please. It’s very old.',
      ],
    ],
  }),
];
