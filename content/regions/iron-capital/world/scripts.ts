/**
 * Iron Capital script hooks (track R7): named, empty hooks for the story track (T12b onward)
 * to fill. No dialogue is written here: the story bible gates it (owner decision M3). Each hook
 * is an `enterArea` trigger with an empty script, so wiring it up later is a content change
 * only. Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` (`enterArea`).
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { storeId } from '../../../_lib/services';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { PETITION_SIGNERS, withErrand } from './quests';
import { STORE_REGULAR } from './services';

export interface HookTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  script: readonly EventCmd[];
  /** What the hook is for, so the story track can find it without reading the maps. */
  purpose: string;
}

const region: RegionId = 'iron-capital';
const hook = (id: string, areaId: string, purpose: string): HookTrigger => ({
  id,
  on: 'enterArea',
  areaId,
  region,
  script: [],
  purpose,
});

export const IRON_CAPITAL_HOOKS: readonly HookTrigger[] = [
  // Town arrival: one per town.
  hook(
    'ironcap-arrive-cinder-gate',
    'cinder-gate',
    'village arrival; the region gate (first entry): the region intro plays here',
  ),
  hook('ironcap-arrive-foundry-ward', 'foundry-ward', 'town arrival; the first hall’s town'),
  hook('ironcap-arrive-canal-ward', 'canal-ward', 'town arrival'),
  hook('ironcap-arrive-old-quarter', 'old-quarter', 'town arrival'),
  hook('ironcap-arrive-grainhold', 'grainhold', 'town arrival'),
  hook('ironcap-arrive-quarrytown', 'quarrytown', 'town arrival'),
  hook('ironcap-arrive-portwatch', 'portwatch', 'town arrival'),
  hook('ironcap-arrive-timberfall', 'timberfall', 'town arrival'),
  // Faction locations named in the sketch.
  hook('ironcap-conscription-depots', 'depot-row', 'faction location: the conscription depots'),
  hook('ironcap-smokestacks', 'slagfield', 'faction location: the great smokestacks'),
  hook('ironcap-clock-tower', 'old-quarter', 'faction location: the clock tower (the Old Quarter)'),
  hook('ironcap-metro-line', 'metro-concourse', 'the metro; fast travel once the line is restored'),
  // The clue site: the old depot bunkers.
  hook('ironcap-clue-site', 'bunker-complex', 'the clue site (a working choice: the depot bunkers)'),
  // The championship venue.
  hook('ironcap-championship-venue', 'citadel-arena', 'the championship venue: the Citadel arena'),
  // Road beats (track TOWNLIFE-iron-capital): one per road that had no story.
  hook('ironcap-smelter-road', 'smelter-road', 'road beat: the draw notice read at the road post'),
  hook('ironcap-harvest-lane', 'harvest-lane', 'road beat: the draw courier on the farm road'),
  hook('ironcap-tideway-cut', 'tideway-cut', 'road beat: an Iron Fleet tender in the channel'),
  hook('ironcap-frostline-pass', 'frostline-pass', 'road beat: the depot patrol after a deserter'),
  hook('ironcap-quarry-track', 'quarry-track', 'road beat: the Citadel stone convoy sunk in the sand'),
  hook('ironcap-sawmill-trail', 'sawmill-trail', 'road beat: the requisition crew netting the ferns'),
];

/** Story flags the townsfolk react to (the story's `IC` flags, spine.ts). */
const METRO_RESTORED = 'iron-capital-metro-restored';
const STORY_DONE = 'iron-capital-story-done';

// NPC-REGION: the region's crests, for the reacting townsfolk (first: Foundry Ward, metal).
const METAL_CREST = hallWon('iron-capital-metal');
const ELECTRIC_CREST = hallWon('iron-capital-electric');
const POISON_CREST = hallWon('iron-capital-poison');
const FIGHTING_CREST = hallWon('iron-capital-fighting');
const DARK_CREST = hallWon('iron-capital-dark');
const DOUBLES_CREST = hallWon('iron-capital-doubles');
const FIRE_CREST = hallWon('iron-capital-fire');

const T = townsfolkFor('iron-capital');

/**
 * Cinder Gate (track ENTRY-iron-capital): the friendly village the hub arch opens on. Its people
 * tell a newcomer where to heal, where to catch Kindrels, where the first hall is and what it
 * uses, and what the city's trouble is.
 */
export const CINDER_GATE_TOWNSFOLK: readonly TownTrigger[] = [
  ...T.mendingHouse('cinder-gate', {
    greeting: ['Welcome to the Cinder Gate mending house. Let me see your team.'],
    farewell: ['All rested. Come back any time. It’s always free.'],
    folk: [
      {
        speaker: 'Traveller Ottla',
        lines: [
          ['Rest here costs nothing. Salves cost marks.'],
          ['When the walk back is short, walk back.', 'Keep your salves for the long roads.'],
        ],
      },
      {
        speaker: 'Neighbour Jarmil',
        lines: [
          ['Lose a battle and you wake up in the last mending house you stepped into.'],
          [
            'So rest at the mending house in each new town.',
            'Then you never wake up far from where you were.',
          ],
        ],
      },
    ],
  }),
  ...T.store('cinder-gate', {
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms.', 'Stock up before you take on the Foundry Ward hall.']],
      after: [['Orbs, salves and charms.', 'Business is good since the lottery ended.']],
    },
    folk: [
      {
        speaker: 'Shopper Sefa',
        lines: [
          ['Ember Orbs work better on Kindrels from hot places.'],
          ['The ash flats on Smelter Road are hot. I always bring a few.'],
        ],
      },
    ],
  }),
  T.folk(storeId('cinder-gate'), STORE_REGULAR, 'Regular Brann', [
    ['Foundry Ward’s hall uses metal types.', 'A Fire Charm makes the holder’s fire moves hit harder.'],
  ]),
  T.folk(
    'cinder-gate',
    'gate-greeter',
    'Greeter Wren',
    react(
      {
        lines: [
          ['The mending house is the red roof just north of here.', 'The store has the blue roof.'],
          [
            'Foundry Ward is east. Its hall uses metal types.',
            'Fire, fighting and terra moves hit them hard.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The lottery is over! I get to greet people with good news now.'],
          ['The mending house is the red roof, just north. Foundry Ward is east.'],
        ],
      },
    ),
  ),
  T.folk('cinder-gate', 'cinder-porter', 'Porter', [
    ['I carry bags off the lift. Yours look light. Good.'],
    ['Team tired? The mending house up the street rests them for free.'],
  ]),
  T.folk(
    'cinder-gate',
    'cinder-notice-reader',
    'Neighbour Mila',
    react(
      {
        lines: [
          ['That notice says draw night is coming. The Ministry picks names.'],
          ['The Kindrels it picks go to the depots on Depot Row.', 'Nobody says for how long.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The notice is down. The Speaker ended the lottery on the tower horn.'],
          ['I heard it from my kitchen. I cried into the soup.'],
        ],
      },
    ),
  ),
  T.folk(
    'cinder-gate',
    'cinder-scout',
    'Young trainer',
    react(
      {
        lines: [
          ['Want to catch Kindrels? Not here. The village has no wild grass.'],
          ['Go east to Foundry Ward, then north up Smelter Road.', 'The ash flats there are full of them.'],
        ],
      },
      {
        flag: METAL_CREST,
        lines: [
          ['You have a crest now. Catching more Kindrels pays off.', 'Different types for different halls.'],
        ],
      },
    ),
  ),
  T.folk(
    'cinder-gate',
    'cinder-hall-fan',
    'Hall fan',
    react(
      {
        lines: [
          ['The first hall is in Foundry Ward, just east. Marta Kessel runs it.'],
          ['Her team is all metal types.', 'Fire, fighting and terra moves crack them.'],
        ],
      },
      {
        flag: METAL_CREST,
        emote: '!',
        lines: [
          ['Marta Kessel’s crest! On your first try?'],
          ['Canal Ward is next, south of Foundry Ward.', 'Electric types. Terra moves shut them down.'],
        ],
      },
    ),
  ),
  T.folk('cinder-gate', 'cinder-baker', 'Baker', [
    ['I bake bread on the steam vents. No oven needed in this city.'],
    ['The forges never go out, so my bread is always warm.'],
  ]),
  T.folk(
    'cinder-gate',
    'cinder-trainspotter',
    'Trainspotter',
    react(
      {
        lines: [
          ['The trains here are never late. I’ve checked. For years.'],
          ['The metro under the city is shut, though. Power trouble.'],
        ],
      },
      {
        flag: METRO_RESTORED,
        lines: [
          ['The metro runs again!', 'Four stops: Foundry Ward, Old Quarter, Canal Ward and Portwatch.'],
        ],
      },
    ),
  ),
  T.folk(
    'cinder-gate',
    'cinder-gran',
    'Grandmother',
    react(
      {
        lines: [
          ['When I was young, the only lottery here was for coal carts.'],
          ['Look after your Kindrels. And say hello to the healer. She keeps the kettle on.'],
        ],
      },
      { flag: METAL_CREST, lines: [['A crest already! Your Kindrels look proud.', 'So should you.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['No more lottery. I’m baking a cake for the whole street.']] },
    ),
  ),
];

/**
 * More people for the districts and travellers on the routes (track ENTRY-iron-capital): every
 * district has at least six townsfolk, and the main routes have someone with a tip.
 */
export const IRON_CAPITAL_MORE_FOLK: readonly TownTrigger[] = [
  // Foundry Ward: the first hall (metal).
  T.folk(
    'foundry-ward',
    'foundry-courier',
    'Courier',
    react(
      {
        lines: [
          ['Lost? Foundry Hall is round the ring road, south-east.'],
          ['Smelter Road is north, the Old Quarter east, the Canal Ward south.'],
        ],
      },
      {
        flag: METAL_CREST,
        lines: [
          ['A crest already? Canal Ward is south down the avenue.', 'Ilian Voss is next. Electric types.'],
        ],
      },
    ),
  ),
  T.folk(
    'foundry-ward',
    'foundry-smith',
    'Smith',
    react(
      {
        lines: [
          ['Marta Kessel’s hall is right behind me. Her Kindrels are hard as anvils.'],
          ['Soften them up with fire. Fighting and terra moves work too.'],
        ],
      },
      {
        flag: METAL_CREST,
        emote: '!',
        lines: [
          ['You cracked Marta’s team! She’ll be at the anvil all night.'],
          ['Proud of you, I’d say. Don’t tell her I said so.'],
        ],
      },
    ),
  ),
  // Canal Ward: the second hall (electric).
  T.folk(
    'canal-ward',
    'canal-ferry-hand',
    'Ferry hand',
    react(
      {
        lines: [
          ['Our hall trains electric types. Ilian Voss keeps the grid.'],
          ['Terra moves ground them out. Keep your water types back.'],
        ],
      },
      { flag: ELECTRIC_CREST, lines: [['Voss’s crest! Quarrytown is next, far east past Grainhold.']] },
    ),
  ),
  T.folk('canal-ward', 'canal-angler', 'Angler', [
    ['The basin runs south to Tideway Cut. It’s all water out there.'],
    ['There’s a Reed Skiff on the quay. With it you can cross to Portwatch.'],
  ]),
  // Old Quarter: the dark hall, the clock tower and the Citadel.
  T.folk('old-quarter', 'quarter-guide', 'Guide', [
    ['The clock tower belongs to the Assembly. The Speaker works under it.'],
    ['The Citadel door is north-east. The championship is held there.'],
  ]),
  T.folk(
    'old-quarter',
    'quarter-board-player',
    'Board player',
    react(
      {
        lines: [
          ['Our hall trains dark types. Sabin Graue listens more than he talks.'],
          ['Fighting moves beat dark types. So does patience.'],
        ],
      },
      { flag: DARK_CREST, lines: [['You beat Sabin Graue. He’ll replay that match all week.']] },
    ),
  ),
  // Grainhold: the fighting hall and the co-op.
  withErrand(
    T.folk(
      'grainhold',
      'grainhold-miller',
      'Miller',
      react(
        {
          lines: [
            ['Our hall trains fighting types. Hannes Pflug runs it like the co-op.'],
            ['Air, psychic and light moves beat fighting types.'],
          ],
        },
        { flag: FIGHTING_CREST, lines: [['Pflug shook your hand? Then the whole co-op will.']] },
      ),
    ),
    PETITION_SIGNERS.miller,
  ),
  T.folk('grainhold', 'grainhold-beekeeper', 'Beekeeper', [
    ['The co-op keeps a pair of Dune Treads. Deep sand won’t slow you in them.'],
    ['You’ll want them on the Quarry Track, east of here.'],
  ]),
  // Quarrytown: the poison hall and the mines.
  T.folk('quarrytown', 'quarry-surveyor', 'Surveyor', [
    ['There’s a Survey Pick on the rack by the foreman’s shed. It digs up buried finds.'],
    ['The mine door is cut into the quarry face, up the benches.'],
  ]),
  T.folk(
    'quarrytown',
    'quarry-cook',
    'Cook',
    react(
      {
        lines: [
          ['Dorota Fenk’s hall trains poison types. Bring terra or psychic moves.'],
          ['And eat first. Nobody wins on an empty stomach.'],
        ],
      },
      { flag: POISON_CREST, lines: [['Fenk’s crest! Sit down and eat. You earned it.']] },
    ),
  ),
  // Portwatch: the doubles hall and the lighthouse.
  T.folk(
    'portwatch',
    'portwatch-net-mender',
    'Net mender',
    react(
      {
        lines: [
          ['The Marrows run our hall. Two captains, two Kindrels each turn.'],
          ['It’s double battles, mostly water types. Bring electric or grass moves.'],
        ],
      },
      { flag: DOUBLES_CREST, lines: [['The Marrows lost? Both at once? I must mend my ears.']] },
    ),
  ),
  T.folk('portwatch', 'portwatch-lamp-keeper', 'Lamp keeper', [
    ['The lighthouse keeps a Glow Lantern. It lights up dark tunnels.'],
    ['The mines and the metro both have dark stretches.'],
  ]),
  T.folk(
    'portwatch',
    'portwatch-sailor',
    'Sailor Hedy',
    react(
      {
        lines: [
          ['Those grey ships are the Iron Fleet. Nobody gets close.'],
          ['They sail when the Marshal says. Not before.'],
        ],
      },
      { flag: STORY_DONE, lines: [['The Iron Fleet sailed on the tide. The harbour feels bigger now.']] },
    ),
  ),
  // Timberfall: the fire endurance hall.
  T.folk(
    'timberfall',
    'timberfall-charcoal-burner',
    'Charcoal burner',
    react(
      {
        lines: [
          ['Aurel Brand’s hall is the region’s last. Fire types, one after another.'],
          ['Bring water, terra or rock moves, and plenty of salves.'],
        ],
      },
      { flag: FIRE_CREST, emote: '!', lines: [['All seven crests! The Citadel in the Old Quarter waits.']] },
    ),
  ),
  T.folk('timberfall', 'timberfall-ranger', 'Ranger', [
    ['The ravine wall on the Sawmill Trail needs a Grapple Line to climb.'],
    ['There’s one at the foot of the clock tower in the Old Quarter.'],
  ]),
  T.folk(
    'timberfall',
    'timberfall-woodcarver',
    'Woodcarver',
    react(
      {
        lines: [
          ['I carve little Kindrels from pine offcuts. Want one?'],
          ['No? Fair. They do look a bit like potatoes.'],
        ],
      },
      {
        flag: FIRE_CREST,
        emote: '♪',
        lines: [['I carved a little you. It looks like a potato with a crest.']],
      },
    ),
  ),
  // Travellers on the routes.
  T.folk('smelter-road', 'smelter-hiker', 'Hiker Pavo', [
    ['Wild Kindrels hide in the ash flats. Walk through them to find some.'],
    ['Keep off the steam vents. Not that anyone can stand on them.'],
  ]),
  T.folk('slagfield', 'slag-traveller', 'Traveller Rosa', [
    ['The great smokestacks are just ahead. The Ministry yard is behind them.'],
    ['Depot Row is east of here. It gets cold fast, so keep moving.'],
  ]),
  T.folk('depot-row', 'depot-traveller', 'Traveller Emmerich', [
    ['The cliffs north lead up to Frostline Pass. You need a Grapple Line.'],
    ['The bunker door here leads down to the old vaults. It’s dark down there.'],
  ]),
  T.folk('frostline-pass', 'frost-hiker', 'Hiker Liba', [
    ['The tarn up here only freezes at the edges. Water Kindrels live in it.'],
    ['There’s a hatch on the pass that drops into the old bunkers.'],
  ]),
  T.folk('harvest-lane', 'harvest-traveller', 'Traveller Gus', [
    ['East is Grainhold, the farm town. Its hall trains fighting types.'],
    ['The branch road south goes to the forest. You need a Grapple Line there.'],
  ]),
  T.folk('quarry-track', 'quarry-hiker', 'Hiker Jindra', [
    ['Deep sand ahead. It slows you down unless you wear Dune Treads.'],
    ['Quarrytown is at the far east end. Its hall trains poison types.'],
  ]),
  T.folk('sawmill-trail', 'sawmill-hiker', 'Hiker Karel', [
    ['Timberfall is east along this trail. Its hall is the region’s last.'],
    ['Fire types, back to back. Stock up on salves first.'],
  ]),
];

/**
 * The districts' healers, shops and townsfolk (track TOWNS). Lines that touch the lottery switch
 * once the Speaker's broadcast has ended it (`STORY_DONE`); the weighting is never named before
 * then. The metro talk switches once the Front has put the line's power back.
 */
export const IRON_CAPITAL_TOWNSFOLK: readonly TownTrigger[] = [
  // Foundry Ward: the forges, the region gate, the stacks to the north.
  ...T.mendingHouse('foundry-ward', {
    greeting: ['Forge mending house. Hot hands, cool water. Let me see your team.'],
    farewell: [
      'There. Rested and cooled down.',
      'The forge district’s own Kindrels come in hotter than yours.',
    ],
    folk: [
      {
        speaker: 'Forge hand',
        lines: [
          ['Metal types shrug off grass, bug and ice moves.'],
          ['Fire, fighting and terra moves are what dent them.'],
        ],
      },
      {
        speaker: 'Hall junior',
        lines: [
          ['I train in Foundry Hall, round the ring. Lost twice to the leader this week.'],
          ['Rest here between tries. It’s free, and the ring brings you straight back.'],
        ],
      },
    ],
  }),
  ...T.store('foundry-ward', {
    lines: {
      flag: STORY_DONE,
      before: [
        ['Orbs, salves, charms. Ministry prices, I’m afraid.', 'Half my stock goes north to the depots.'],
      ],
      after: [
        ['Orbs, salves, charms. Nothing goes north to the depots now.', 'Look at all this shelf space.'],
      ],
    },
    folk: [
      {
        speaker: 'Shopper Vilma',
        lines: [['Buying five at a time saves trips. The clerk lets you pick one or five.']],
      },
    ],
  }),
  T.folk(storeId('foundry-ward'), STORE_REGULAR, 'Regular Bohdan', [
    ['Metal moves hit ice and rock types hard.', 'Leave those on the bench for the hall.'],
  ]),
  T.folk(
    'foundry-ward',
    'gate-warden',
    'Gate warden',
    react(
      {
        lines: [
          ['Sign in, sign out. The Ministry likes its lists.'],
          ['Draw-night notices go up on this gate. I pin them. I don’t read them twice.'],
        ],
      },
      { flag: METAL_CREST, lines: [['Hall winner, eh? I’ll write that down.', 'I write everything down.']] },
      {
        flag: STORY_DONE,
        lines: [
          ['Sign in, sign out. Same as ever.', 'The draw-night notices came down, though. I kept the pins.'],
        ],
      },
    ),
  ),
  T.folk(
    'foundry-ward',
    'foundry-stoker',
    'Stoker',
    react(
      {
        lines: [
          ['The great smokestacks never go cold. Neither do we.'],
          ['Smelter Road runs north past them, if you want a look. Ministry yard behind the stacks.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The great smokestacks never go cold. Neither do we.'],
          ['The Ministry yard behind them stands empty now. What trained there sailed with the fleet.'],
        ],
      },
    ),
  ),
  T.folk(
    'foundry-ward',
    'foundry-kid',
    'Kid Irma',
    react(
      {
        lines: [
          ['My sister’s Kindrel is called Bolt. Bolt’s name is on a list.', 'Mum says lists are only paper.'],
        ],
      },
      { flag: METAL_CREST, emote: '!', lines: [['You beat the forge mistress! Bolt would have cheered.']] },
      {
        flag: STORY_DONE,
        lines: [
          [
            'Bolt came home! The depot sent her back with a ribbon on.',
            'Mum keeps the ribbon on the mantel.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'foundry-ward',
    'foundry-welder',
    'Welder',
    react(
      {
        lines: [
          ['Funny thing about the draw. The best battlers on our shift all got letters.'],
          ['Luck, the Ministry says. Lucky us.'],
        ],
      },
      {
        flag: METAL_CREST,
        lines: [['Saw you leave the hall with a crest.', 'Post your win on the board. Everyone does.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The Speaker read it out: the draw was weighted by our results on the public boards.'],
          ['Still posting my wins, mind. The boards were honest. The Ministry wasn’t.'],
        ],
      },
    ),
  ),

  // Canal Ward: the basin, the locks and the power lines.
  ...T.mendingHouse('canal-ward', {
    greeting: ['Canal mending house. Damp, but warm. Let me look at your team.'],
    farewell: ['All rested.', 'Keep them out of the basin in the cold months.'],
    folk: [
      {
        speaker: 'Lock hand',
        lines: [['Our hall trains electric types.', 'Terra Kindrels don’t feel electric moves at all.']],
      },
      {
        speaker: 'Neighbour Stepan',
        lines: [
          ['Water and air types get hit hard by electric moves.'],
          ['Leave them on the bench for the hall, if you can.'],
        ],
      },
    ],
  }),
  ...T.store('canal-ward', {
    lines: {
      flag: STORY_DONE,
      before: [
        ['Orbs, salves, charms. Mind the puddles.'],
        ['The depots buy salves by the crate before draw night. I keep a few back for neighbours.'],
      ],
      after: [
        ['Orbs, salves, charms. Mind the puddles.'],
        ['No crates to the depots this month. I hardly know myself.'],
      ],
    },
    folk: [
      {
        speaker: 'Shopper Dita',
        lines: [
          ['Shore Orbs work better on Kindrels from the coast.'],
          ['Tideway Cut is all coast. Bring a few.'],
        ],
      },
    ],
  }),
  T.folk(storeId('canal-ward'), STORE_REGULAR, 'Regular Luka', [
    ['A Terra Charm makes the holder’s terra moves hit harder.', 'Handy against the grid keeper.'],
  ]),
  withErrand(
    T.folk(
      'canal-ward',
      'dockmaster',
      'Dockmaster',
      react(
        {
          lines: [
            ['The skiff in that crate is yours. The basin runs out to Tideway Cut and the port.'],
            ['Barges carry depot crates out to Portwatch at night. Not my cargo. I only count them.'],
          ],
        },
        {
          flag: STORY_DONE,
          lines: [
            ['The skiff in that crate is yours. The basin runs out to Tideway Cut and the port.'],
            ['The night barges have stopped. I count ducks now. Better company.'],
          ],
        },
      ),
    ),
    PETITION_SIGNERS.dockmaster,
  ),
  T.folk(
    'canal-ward',
    'canal-lineman',
    'Lineman',
    react(
      {
        lines: [
          ['The metro line is dark. A fault at a junction under the city, the office says.'],
          ['I’ve walked every cable down there. Nothing’s broken. Somebody switched it off.'],
        ],
      },
      {
        flag: METRO_RESTORED,
        lines: [
          ['Power’s back on the metro. Trains between every stop, as it should be.'],
          ['Whoever had that junction put it back neatly. I’d hire them.'],
        ],
      },
    ),
  ),
  T.folk(
    'canal-ward',
    'canal-kid',
    'Kid Marek',
    react(
      {
        lines: [
          ['I’m counting barges. Eleven today.'],
          ['Ilian Voss keeps the whole ward lit from the hall. One day I’ll battle the grid keeper.'],
        ],
      },
      {
        flag: ELECTRIC_CREST,
        emote: '!',
        lines: [['You beat the grid keeper! The lamps flickered when you won.']],
      },
    ),
  ),

  // The Old Quarter: the clock tower, the Assembly and the Citadel.
  ...T.mendingHouse('old-quarter', {
    greeting: ['Quarter mending house. Old walls, new bandages. Let me see them.'],
    farewell: ['Rested and ready.', 'The Quarter’s walls are old. Its mending house is not.'],
    folk: [
      {
        speaker: 'Visitor Anka',
        lines: [['The hall here trains dark types.', 'Fighting, bug and light moves hit them hard.']],
      },
      {
        speaker: 'Clock-tower hand',
        lines: [
          ['Psychic moves do nothing to dark types.'],
          ['Don’t waste a turn finding that out in the hall.'],
        ],
      },
    ],
  }),
  ...T.store('old-quarter', {
    lines: [
      ['Orbs, salves, charms. The Citadel crowds clear me out every championship.'],
      ['Stock up while the streets are quiet.'],
    ],
    folk: [
      {
        speaker: 'Shopper Vit',
        lines: [
          ['Gloaming Orbs work better in the evening and at night.'],
          ['I hunt late, after the clock strikes. Fewer people about.'],
        ],
      },
    ],
  }),
  T.folk(storeId('old-quarter'), STORE_REGULAR, 'Regular Zdena', [
    ['The Citadel crowds empty these shelves on big days.', 'Stock up while it’s quiet.'],
  ]),
  T.folk(
    'old-quarter',
    'clock-keeper',
    'Clock keeper',
    react(
      {
        lines: [
          ['I wind the tower and oil the broadcast horn. Every week, these forty years.'],
          ['Nobody has called on the horn since the old Assembly days. It will be ready if they do.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The horn spoke! Every district at once. I had oiled it that very morning.'],
          ['Now I oil it from pride, not habit.'],
        ],
      },
    ),
  ),
  T.folk(
    'old-quarter',
    'assembly-scribe',
    'Assembly scribe',
    react(
      {
        lines: [
          ['The Assembly sits under the clock. The Speaker debates, and I write it all down.'],
          ['Twenty years of debate on defence. I have every volume. Nobody borrows them.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The motion to censure the Marshal carried. I wrote it down twice, to be sure.'],
          ['Speaker Fisk asked for a fresh volume. First time in twenty years.'],
        ],
      },
    ),
  ),
  T.folk(
    'old-quarter',
    'quarter-elder',
    'Elder',
    react(
      {
        lines: [
          ['The Old Quarter was the whole city once. Then came the forges, then the Citadel.'],
          ['Sabin Graue keeps the hall here. An old listener. Hears everything, says little.'],
        ],
      },
      { flag: DARK_CREST, lines: [['Graue gave you his crest? He hasn’t smiled like that in years.']] },
      {
        flag: STORY_DONE,
        lines: [['The Quarter sounds like itself again.', 'Bells, carts and people laughing.']],
      },
    ),
  ),
  T.folk(
    'old-quarter',
    'metro-sentry',
    'Sentry',
    react(
      { lines: [['The stair is open, but no trains run. A fault on the line, they say.']] },
      {
        flag: METRO_RESTORED,
        lines: [['Trains are running again: Foundry, Canal Ward, the Old Quarter and Portwatch.']],
      },
    ),
  ),

  // Grainhold: the farm town and its co-op.
  ...T.mendingHouse('grainhold', {
    greeting: ['Co-op mending house. We patch up farmhands and Kindrels alike.'],
    farewell: ['Good as new.', 'The co-op pays for this place. Thank a farmer.'],
    folk: [
      {
        speaker: 'Farmhand',
        lines: [['The hall here trains fighting types.', 'Air, psychic and light moves beat them.']],
      },
      {
        speaker: 'Co-op member',
        lines: [
          ['Fighting moves hit normal, rock, metal, ice and dark types hard.'],
          ['Keep those on the bench for this hall.'],
        ],
      },
    ],
  }),
  ...T.store('grainhold', {
    lines: [
      ['Orbs, salves, charms. Seed too, but you won’t want seed.'],
      ['Hannes Pflug buys my strongest salves. Fights the way the co-op ploughs: all day.'],
    ],
    folk: [
      {
        speaker: 'Shopper Rudi',
        lines: [
          ['Meadow Orbs work better on Kindrels from the plains.'],
          ['The fields on Harvest Lane are plains. Bring a few.'],
        ],
      },
    ],
  }),
  T.folk(storeId('grainhold'), STORE_REGULAR, 'Regular Hanka', [
    ['Quarrytown is east, past deep sand.', 'Stock up on salves here. It’s a long walk.'],
  ]),
  T.folk('grainhold', 'co-op-clerk', 'Co-op clerk', [
    ['Those are the co-op’s sand soles in the crate. Take a pair for the quarry road.'],
    ['The deep sand east of here slows anyone without them.'],
  ]),
  T.folk(
    'grainhold',
    'grainhold-farmer',
    'Farmer',
    react(
      {
        lines: [
          ['Still ploughing. Slower by hand, but the field doesn’t mind.'],
          ['The co-op lends me a puller on Tuesdays. Kind of them.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['They sent her home. My plough-puller, thinner and very pleased with herself.'],
          ['First furrow this morning, straight as a rail.'],
        ],
      },
    ),
  ),
  T.folk(
    'grainhold',
    'grainhold-kid',
    'Kid Bruno',
    react(
      {
        lines: [
          ['I’m practising for the harvest fair. Bale throwing!'],
          ['Grandad says the fair hall gave out rosettes once. Now the results go up on boards.'],
        ],
      },
      { flag: FIGHTING_CREST, emote: '!', lines: [['You beat Hannes! Can you throw bales too?']] },
    ),
  ),
  T.folk(
    'grainhold',
    'grainhold-herder',
    'Herder',
    react(
      {
        lines: [
          ['The fair ground’s quiet this year.', 'Folk would rather keep their heads down till draw night.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The fair’s back on. Everyone’s entered, and nobody’s nervous about winning.'],
          ['Strange thing to be grateful for.'],
        ],
      },
    ),
  ),

  // Quarrytown: the cut, the mines and the dust.
  ...T.mendingHouse('quarrytown', {
    greeting: ['Quarry mending house. Dust out of eyes, mostly. Let me see your team.'],
    farewell: ['All clear.', 'Keep them out of the dust when the blasting starts.'],
    folk: [
      {
        speaker: 'Miner Ema',
        lines: [['The hall here trains poison types.', 'Terra and psychic moves hit them hard.']],
      },
      {
        speaker: 'Visitor Kaspar',
        lines: [
          ['Poison moves do nothing to metal types.', 'A metal Kindrel makes a good shield in that hall.'],
        ],
      },
    ],
  }),
  ...T.store('quarrytown', {
    lines: [
      ['Orbs, salves, charms. Dust masks are free.'],
      ['Dorota Fenk’s hall is slow and patient. Bring more salves than you think.'],
    ],
    folk: [
      {
        speaker: 'Shopper Tereza',
        lines: [
          ['Dune Orbs work better on Kindrels from dry country.'],
          ['The scrub on the Quarry Track is dry country.'],
        ],
      },
    ],
  }),
  T.folk(storeId('quarrytown'), STORE_REGULAR, 'Regular Olda', [
    ['Remedy Tonics heal and clear a status at once.', 'Good against a slow, poisoning hall.'],
  ]),
  T.folk(
    'quarrytown',
    'quarry-driller',
    'Driller',
    react(
      {
        lines: [
          ['My Kindrel sleeps through the blasting. I don’t.'],
          ['Two of the crew lost their Kindrels to the spring draw. We cover their shifts.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['My Kindrel sleeps through the blasting. I don’t.'],
          ['The crew’s Kindrels came home on the morning train. Shift’s full again.'],
        ],
      },
    ),
  ),
  T.folk(
    'quarrytown',
    'quarry-kid',
    'Kid Nina',
    react(
      {
        lines: [
          ['Don’t climb the ore heaps! That’s the rule. I’m only looking at them.'],
          ['The miners say the deep mines are dark as a cupboard. Bring a lantern.'],
        ],
      },
      { flag: POISON_CREST, emote: '!', lines: [['You beat the chemist! Did her Kindrels smell funny?']] },
    ),
  ),
  T.folk('quarrytown', 'quarry-miner', 'Miner Fritz', [
    ['The deep mines go down past the old seams. Dark as a closed eye.'],
    ['Portwatch’s lighthouse keeps a lantern. Without one, you’ll be feeling your way.'],
  ]),

  // Portwatch: the port, the lighthouse and the fleet pier.
  ...T.mendingHouse('portwatch', {
    greeting: ['Harbour mending house. Salt air does wonders. I do the rest.'],
    farewell: ['Shipshape.', 'Salt air does them good, between battles.'],
    folk: [
      {
        speaker: 'Sailor Dagmar',
        lines: [['The hall here fights two against two.', 'Bring a full, rested team, not one star.']],
      },
      {
        speaker: 'Harbour hand',
        lines: [['Their Kindrels are mostly water types.', 'Electric and grass moves hit them hard.']],
      },
    ],
  }),
  ...T.store('portwatch', {
    lines: [
      ['Orbs, salves, charms. Sailors buy salves by the case.'],
      ['Odile and Breck from the hall buy their orbs in pairs. Of course they do.'],
    ],
    folk: [
      {
        speaker: 'Shopper Ivo',
        lines: [
          ['Shore Orbs work better on Kindrels from the coast.'],
          ['Portwatch is all coast. Bring a few.'],
        ],
      },
    ],
  }),
  T.folk(storeId('portwatch'), STORE_REGULAR, 'Regular Lida', [
    ['In doubles, one salve per Kindrel goes fast.', 'Buy them five at a time.'],
  ]),
  T.folk(
    'portwatch',
    'harbour-pilot',
    'Harbour pilot',
    react(
      {
        lines: [
          ['I take ships in and out. I see what I see.'],
          ['Every ship files its course with the harbour office. Grey hulls too. Rules are rules.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['Empty berths. The Iron Fleet went out on the turn of the tide.'],
          ['Grey hulls, sealed holds, gone. The harbour looks bigger without them.'],
        ],
      },
    ),
  ),
  T.folk(
    'portwatch',
    'portwatch-dockhand',
    'Dockhand',
    react(
      {
        lines: [
          ['Night loading on the fleet pier. Ministry crates, Ministry crew.'],
          ['We’re told to stand back and not ask. I stand back. I wonder, though.'],
        ],
      },
      { flag: STORY_DONE, lines: [['No night loading now. The fleet pier is all gulls and rope.']] },
    ),
  ),
  T.folk(
    'portwatch',
    'portwatch-kid',
    'Kid Max',
    react(
      {
        lines: [
          ['The lighthouse keeper lets me polish the brass. The lamp is taller than my dad.'],
          ['There’s a lantern in a crate by the door. Grown-ups take it down the mines.'],
        ],
      },
      { flag: DOUBLES_CREST, emote: '!', lines: [['You beat both captains! I polished the brass for you.']] },
    ),
  ),

  // Timberfall: the sawmill and the charcoal kilns.
  ...T.mendingHouse('timberfall', {
    greeting: ['Mill mending house. Splinters, smoke and sore paws. Let me see.'],
    farewell: ['All mended.', 'Breathe through the kiln smoke. It clears by noon.'],
    folk: [
      {
        speaker: 'Logger',
        lines: [
          ['The hall here trains fire types, one after another.', 'Water, terra and rock moves beat them.'],
        ],
      },
      {
        speaker: 'Visitor Rita',
        lines: [
          ['Fire moves burn through grass, bug, ice and metal types.'],
          ['Leave those on the bench for the last hall.'],
        ],
      },
    ],
  }),
  ...T.store('timberfall', {
    lines: [
      ['Orbs, salves, charms. Mind the sawdust.'],
      ['Aurel Brand’s hall runs hot, battle after battle. Buy two of everything.'],
    ],
    folk: [
      {
        speaker: 'Shopper Erwin',
        lines: [
          ['Canopy Orbs work better on Kindrels from the forest.'],
          ['The ferns on the Sawmill Trail are forest. Bring a few.'],
        ],
      },
    ],
  }),
  T.folk(storeId('timberfall'), STORE_REGULAR, 'Regular Saskia', [
    ['A Water Charm makes the holder’s water moves hit harder.', 'Good for the fire hall.'],
  ]),
  T.folk(
    'timberfall',
    'kiln-stoker',
    'Kiln stoker',
    react(
      {
        lines: [
          ['The charcoal kilns feed the hall’s fires, and half the forges in the city.'],
          ['Aurel Brand checks them every dawn. Never lets one go cold.'],
        ],
      },
      { flag: FIRE_CREST, lines: [['Brand gave you his crest and kept his kilns lit. A good day.']] },
    ),
  ),
  withErrand(
    T.folk(
      'timberfall',
      'timberfall-sawyer',
      'Sawyer',
      react(
        {
          lines: [
            ['Loud out here? It’s louder in the mill!'],
            ['My partner sleeps up in the mill loft till draw night’s done. Safer up there. Probably.'],
          ],
        },
        {
          flag: STORY_DONE,
          lines: [
            ['Loud out here? It’s louder in the mill!'],
            ['My partner’s back down from the loft. No more draw nights!'],
          ],
        },
      ),
    ),
    PETITION_SIGNERS.sawyer,
  ),
];

// NPC-REGION: living NPCs (track NPC-REGION, iron-capital). Gifts, the type-matchup tutor, the
// region's side quest and the crest flags the reacting townsfolk read. Objects for the new people
// are in the area files; the reacting folk above were converted in place.

/** Bolt's errand: Hela in Foundry Ward asks after her daughter's Kindrel at the depots. */
export const BOLT_QUEST = sideQuest('iron-capital', {
  id: 'word-from-bolt',
  title: 'Word from Bolt',
  giver: {
    area: 'foundry-ward',
    npc: 'foundry-mother',
    speaker: 'Hela, Bolt’s family',
  },
  ask: [
    ['My girl’s Kindrel, Bolt, was sent to the depots on Depot Row.'],
    ['Nobody tells us anything.', 'Could you ask the kennel keeper how she is?'],
  ],
  reminder: [['Any word of Bolt?', 'The kennel keeper stands by the depot on Depot Row.']],
  find: {
    kind: 'talk',
    area: 'depot-row',
    npc: 'depot-keeper',
    speaker: 'Kennel keeper Ansel',
    lines: [
      ['Bolt? The little spark with the bent ear?'],
      ['She eats well and sleeps by my stove.', 'Tell her family she waits by the door.'],
    ],
    otherwise: react(
      {
        lines: [['I feed the depot Kindrels. Someone has to be kind to them.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The kennels are empty. Every one went home.', 'Best day of my life.']],
      },
    ),
    label: 'Ask the kennel keeper on Depot Row about Bolt.',
  },
  returnLabel: 'Tell Hela in Foundry Ward how Bolt is.',
  thanks: [
    ['She waits by the door. Oh, that’s her all over.'],
    ['Take this. It was hers. Bolt wore it in races.'],
  ],
  reward: { item: 'breath-bead' },
  after: [['Bolt waits by the door. So do we.', 'Thank you for asking. Nobody else did.']],
});
export const IRON_CAPITAL_QUESTS = [BOLT_QUEST.quest];
// TOWNLIFE-iron-capital: one quest per town (`quests.ts`); its givers and the people on the roads.
export { IRON_CAPITAL_QUEST_FOLK, IRON_CAPITAL_TOWN_QUESTS } from './quests';
export { IRON_CAPITAL_ROAD_FOLK } from './roads';

export const IRON_CAPITAL_NPC_LIFE: readonly TownTrigger[] = [
  ...BOLT_QUEST.triggers,
  // Cinder Gate: the first town. The tutor teaches type matchups.
  T.folk(
    'cinder-gate',
    'cinder-tutor',
    'Tutor Ilka',
    react(
      {
        lines: [
          ['I teach new trainers. Want the one thing that matters most?'],
          ['When you pick a move, a word shows beside it.', 'Strong, Even or Weak.'],
          ['Strong hits do extra harm. Weak ones barely scratch.', 'Even is plain.'],
          [
            'Not sure what beats what? Look beside your Bag and Map.',
            'The Type chart there shows every match.',
          ],
        ],
      },
      {
        flag: METAL_CREST,
        emote: '!',
        lines: [
          ['You beat Marta’s metal team! Fire moves showed Strong, didn’t they?'],
          ['Check the Type chart before each hall.', 'Canal Ward is electric. Terra shows Strong there.'],
        ],
      },
      {
        flag: ELECTRIC_CREST,
        lines: [
          ['Two crests! You read the chart well now.', 'Keep an eye out for Weak. Swap before it costs you.'],
        ],
      },
    ),
  ),
  T.gift('cinder-gate', 'cinder-lift-keeper', 'Lift keeper Oda', {
    before: [['Off the lift and straight into the city. Here.', 'Every new face gets a few orbs from me.']],
    item: 'keen-orb',
    qty: 5,
    after: [['Keen Orbs hold better than plain ones.', 'Wild Kindrels live north of Foundry Ward.']],
  }),
  T.gift('cinder-gate', 'cinder-apothecary', 'Apothecary Bren', {
    before: [['You look like you walk a lot. Take these salves.']],
    item: 'deep-salve',
    qty: 3,
    after: [['Deep Salves heal half a Kindrel’s health.', 'Save them for long roads.']],
  }),
  T.gift('cinder-gate', 'cinder-old-smith', 'Old smith Vena', {
    before: [
      ['I forged for forty years. I give my band to trainers who earn a crest.'],
      ['Beat Marta Kessel in Foundry Ward. Then come back.'],
    ],
    item: 'weighted-band',
    after: [['Marta’s crest! You earned my old band.', 'Its holder hits harder with physical moves.']],
    when: METAL_CREST,
  }),
  // Foundry Ward.
  T.gift('foundry-ward', 'foundry-apprentice', 'Apprentice Tomek', {
    before: [['The forge burns hot. Its wild Kindrels run hot too.', 'Take these orbs for them.']],
    item: 'ember-orb',
    qty: 3,
    after: [['Ember Orbs work best in hot places.', 'Smelter Road is north. The ash flats are hot.']],
  }),
  // Canal Ward.
  T.gift('canal-ward', 'canal-tinker', 'Tinker Ruzha', {
    before: [['Off to fight Ilian Voss? Then you need this charm.']],
    item: 'terra-charm',
    after: [['A Terra Charm makes terra moves hit harder.', 'Electric moves can’t touch terra types.']],
  }),
  // Old Quarter.
  T.gift('old-quarter', 'quarter-bookseller', 'Bookseller Anselm', {
    before: [['The best Kindrels come out after dark. Like my best readers.']],
    item: 'dusk-orb',
    qty: 3,
    after: [['Gloaming Orbs work best in the evening and at night.']],
  }),
  // Grainhold.
  T.gift('grainhold', 'grainhold-dairymaid', 'Dairymaid Lenka', {
    before: [['Long fights tire a team out. Have some of our draughts.']],
    item: 'stamina-draught',
    qty: 3,
    after: [['A Stamina Draught gives back stamina mid-battle.', 'Pflug’s fighters wear you down.']],
  }),
  // Quarrytown.
  T.gift('quarrytown', 'quarry-medic', 'Medic Zora', {
    before: [['Poison is our hall’s whole game. Take these tonics.']],
    item: 'remedy-tonic',
    qty: 3,
    after: [['Remedy Tonics heal and cure poison at once.']],
  }),
  // Portwatch.
  T.gift('portwatch', 'portwatch-fishwife', 'Fishwife Marit', {
    before: [['Two Kindrels fall twice as fast. Take these sparks.']],
    item: 'rekindle-spark',
    qty: 2,
    after: [['A Rekindle Spark brings back a fainted Kindrel.', 'You’ll want them in doubles.']],
  }),
  // Timberfall.
  T.gift('timberfall', 'timberfall-kiln-hand', 'Kiln hand Bozena', {
    before: [['The last hall burns. This damp moss stops burns.']],
    item: 'damp-moss',
    after: [['Give the moss to a Kindrel to hold.', 'It can’t be burned while it holds it.']],
  }),
];

export { CANAL_WARD_ROOM_FOLK } from './rooms-canal-ward';
// TOWNLIFE-iron-capital: the people in each town's homes, workshops and landmarks.
export { CINDER_GATE_ROOM_FOLK } from './rooms-cinder-gate';
export { FOUNDRY_WARD_ROOM_FOLK } from './rooms-foundry-ward';
export { GRAINHOLD_ROOM_FOLK } from './rooms-grainhold';
export { OLD_QUARTER_ROOM_FOLK } from './rooms-old-quarter';
export { PORTWATCH_ROOM_FOLK } from './rooms-portwatch';
export { QUARRYTOWN_ROOM_FOLK } from './rooms-quarrytown';
export { TIMBERFALL_ROOM_FOLK } from './rooms-timberfall';
// LEADERS-iron-capital: the hall trials' stewards (picked up as an exported trigger array).
export { IRON_CAPITAL_TRIAL_STEWARDS } from './hall-trials';
