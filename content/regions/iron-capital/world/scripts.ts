/**
 * Iron Capital script hooks (track R7): named, empty hooks for the story track (T12b onward)
 * to fill. No dialogue is written here: the story bible gates it (owner decision M3). Each hook
 * is an `enterArea` trigger with an empty script, so wiring it up later is a content change
 * only. Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` (`enterArea`).
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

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
  hook('ironcap-arrive-foundry-ward', 'foundry-ward', 'town arrival; the region gate (first entry)'),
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
];

/** Story flags the townsfolk react to (the story's `IC` flags, spine.ts). */
const METRO_RESTORED = 'iron-capital-metro-restored';
const STORY_DONE = 'iron-capital-story-done';

const T = townsfolkFor('iron-capital');

/**
 * The districts' healers, shops and townsfolk (track TOWNS). Lines that touch the lottery switch
 * once the Speaker's broadcast has ended it (`STORY_DONE`); the weighting is never named before
 * then. The metro talk switches once the Front has put the line's power back.
 */
export const IRON_CAPITAL_TOWNSFOLK: readonly TownTrigger[] = [
  // Foundry Ward: the forges, the region gate, the stacks to the north.
  T.healer(
    'foundry-ward',
    'foundry-healer',
    'Healer',
    ['Forge clinic. Hot hands, cool water. Let me see your team.'],
    ['There. Rested and cooled down.', 'The forge district’s own Kindrels come in hotter than yours.'],
  ),
  T.shop('foundry-ward', 'foundry-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [
      ['Orbs, salves, charms. Ministry prices, I’m afraid.', 'Half my stock goes north to the depots.'],
    ],
    after: [['Orbs, salves, charms. Nothing goes north to the depots now.', 'Look at all this shelf space.']],
  }),
  T.folk('foundry-ward', 'gate-warden', 'Gate warden', {
    flag: STORY_DONE,
    before: [
      ['Sign in, sign out. The Ministry likes its lists.'],
      ['Draw-night notices go up on this gate. I pin them. I don’t read them twice.'],
    ],
    after: [
      ['Sign in, sign out. Same as ever.', 'The draw-night notices came down, though. I kept the pins.'],
    ],
  }),
  T.folk('foundry-ward', 'foundry-stoker', 'Stoker', {
    flag: STORY_DONE,
    before: [
      ['The great smokestacks never go cold. Neither do we.'],
      ['Smelter Road runs north past them, if you want a look. Ministry yard behind the stacks.'],
    ],
    after: [
      ['The great smokestacks never go cold. Neither do we.'],
      ['The Ministry yard behind them stands empty now. What trained there sailed with the fleet.'],
    ],
  }),
  T.folk('foundry-ward', 'foundry-kid', 'Kid', {
    flag: STORY_DONE,
    before: [
      ['My sister’s Kindrel is called Bolt. Bolt’s name is on a list.', 'Mum says lists are only paper.'],
    ],
    after: [
      ['Bolt came home! The depot sent her back with a ribbon on.', 'Mum keeps the ribbon on the mantel.'],
    ],
  }),
  T.folk('foundry-ward', 'foundry-welder', 'Welder', {
    flag: STORY_DONE,
    before: [
      ['Funny thing about the draw. The best battlers on our shift all got letters.'],
      ['Luck, the Ministry says. Lucky us.'],
    ],
    after: [
      ['The Speaker read it out: the draw was weighted by our results on the public boards.'],
      ['Still posting my wins, mind. The boards were honest. The Ministry wasn’t.'],
    ],
  }),

  // Canal Ward: the basin, the locks and the power lines.
  T.healer(
    'canal-ward',
    'canal-healer',
    'Healer',
    ['Canal clinic. Damp, but warm. Let me look at your team.'],
    ['All rested.', 'Keep them out of the basin in the cold months.'],
  ),
  T.shop('canal-ward', 'canal-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [
      ['Orbs, salves, charms. Mind the puddles.'],
      ['The depots buy salves by the crate before draw night. I keep a few back for neighbours.'],
    ],
    after: [
      ['Orbs, salves, charms. Mind the puddles.'],
      ['No crates to the depots this month. I hardly know myself.'],
    ],
  }),
  T.folk('canal-ward', 'dockmaster', 'Dockmaster', {
    flag: STORY_DONE,
    before: [
      ['The skiff in that crate is yours. The basin runs out to Tideway Cut and the port.'],
      ['Barges carry depot crates out to Portwatch at night. Not my cargo. I only count them.'],
    ],
    after: [
      ['The skiff in that crate is yours. The basin runs out to Tideway Cut and the port.'],
      ['The night barges have stopped. I count ducks now. Better company.'],
    ],
  }),
  T.folk('canal-ward', 'canal-lockkeeper', 'Lockkeeper', {
    flag: STORY_DONE,
    before: [
      ['Lock Nine. Water up, water down. Gossip only ever goes up.'],
      ['Talk is a train leaves the depots every draw night. Nobody says where it goes.'],
    ],
    after: [
      ['Lock Nine. Water steady. Gossip still rising, but the cheerful kind.'],
      ['They say the Speaker read for an hour. My cousin timed it.'],
    ],
  }),
  T.folk('canal-ward', 'canal-lineman', 'Lineman', {
    flag: METRO_RESTORED,
    before: [
      ['The metro line is dark. A fault at a junction under the city, the office says.'],
      ['I’ve walked every cable down there. Nothing’s broken. Somebody switched it off.'],
    ],
    after: [
      ['Power’s back on the metro. Trains between every stop, as it should be.'],
      ['Whoever had that junction put it back neatly. I’d hire them.'],
    ],
  }),
  T.folk('canal-ward', 'canal-kid', 'Kid', [
    ['I’m counting barges. Eleven today.'],
    ['Ilian Voss keeps the whole ward lit from the hall. One day I’ll battle the grid keeper.'],
  ]),

  // The Old Quarter: the clock tower, the Assembly and the Citadel.
  T.healer(
    'old-quarter',
    'quarter-healer',
    'Healer',
    ['Quarter clinic. Old walls, new bandages. Let me see them.'],
    ['Rested and ready.', 'The Quarter’s walls are old. Its clinic is not.'],
  ),
  T.shop('old-quarter', 'quarter-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. The Citadel crowds clear me out every championship.'],
    ['Stock up while the streets are quiet.'],
  ]),
  T.folk('old-quarter', 'clock-keeper', 'Clock keeper', {
    flag: STORY_DONE,
    before: [
      ['I wind the tower and oil the broadcast horn. Every week, these forty years.'],
      ['Nobody has called on the horn since the old Assembly days. It will be ready if they do.'],
    ],
    after: [
      ['The horn spoke! Every district at once. I had oiled it that very morning.'],
      ['Now I oil it from pride, not habit.'],
    ],
  }),
  T.folk('old-quarter', 'assembly-scribe', 'Assembly scribe', {
    flag: STORY_DONE,
    before: [
      ['The Assembly sits under the clock. The Speaker debates, and I write it all down.'],
      ['Twenty years of debate on defence. I have every volume. Nobody borrows them.'],
    ],
    after: [
      ['The motion to censure the Marshal carried. I wrote it down twice, to be sure.'],
      ['Speaker Fisk asked for a fresh volume. First time in twenty years.'],
    ],
  }),
  T.folk('old-quarter', 'quarter-elder', 'Elder', [
    ['The Old Quarter was the whole city once. Then came the forges, then the Citadel.'],
    ['Sabin Graue keeps the hall here. An old listener. Hears everything, says little.'],
  ]),
  T.folk('old-quarter', 'metro-sentry', 'Sentry', {
    flag: METRO_RESTORED,
    before: [['The stair is open, but no trains run. A fault on the line, they say.']],
    after: [['Trains are running again: Foundry, Canal Ward, the Old Quarter and Portwatch.']],
  }),

  // Grainhold: the farm town and its co-op.
  T.healer(
    'grainhold',
    'grainhold-healer',
    'Healer',
    ['Co-op clinic. We patch up farmhands and Kindrels alike.'],
    ['Good as new.', 'The co-op pays for this clinic. Thank a farmer.'],
  ),
  T.shop('grainhold', 'grainhold-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. Seed too, but you won’t want seed.'],
    ['Hannes Pflug buys my strongest salves. Fights the way the co-op ploughs: all day.'],
  ]),
  T.folk('grainhold', 'co-op-clerk', 'Co-op clerk', [
    ['Those are the co-op’s sand soles in the crate. Take a pair for the quarry road.'],
    ['The deep sand east of here slows anyone without them.'],
  ]),
  T.folk('grainhold', 'grainhold-farmer', 'Farmer', {
    flag: STORY_DONE,
    before: [
      ['Still ploughing. Slower by hand, but the field doesn’t mind.'],
      ['The co-op lends me a puller on Tuesdays. Kind of them.'],
    ],
    after: [
      ['They sent her home. My plough-puller, thinner and very pleased with herself.'],
      ['First furrow this morning, straight as a rail.'],
    ],
  }),
  T.folk('grainhold', 'grainhold-kid', 'Kid', [
    ['I’m practising for the harvest fair. Bale throwing!'],
    ['Grandad says the fair hall gave out rosettes once. Now the results go up on boards.'],
  ]),
  T.folk('grainhold', 'grainhold-herder', 'Herder', {
    flag: STORY_DONE,
    before: [
      ['The fair ground’s quiet this year.', 'Folk would rather keep their heads down till draw night.'],
    ],
    after: [
      ['The fair’s back on. Everyone’s entered, and nobody’s nervous about winning.'],
      ['Strange thing to be grateful for.'],
    ],
  }),

  // Quarrytown: the cut, the mines and the dust.
  T.healer(
    'quarrytown',
    'quarry-healer',
    'Healer',
    ['Quarry clinic. Dust out of eyes, mostly. Let me see your team.'],
    ['All clear.', 'Keep them out of the dust when the blasting starts.'],
  ),
  T.shop('quarrytown', 'quarry-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. Dust masks are free.'],
    ['Dorota Fenk’s hall is slow and patient. Bring more salves than you think.'],
  ]),
  T.folk('quarrytown', 'quarry-foreman', 'Foreman', {
    flag: STORY_DONE,
    before: [
      ['Take the survey pick on the rack. Down in the deep mines, it finds the soft spots.'],
      ['The Ministry pays on time for our stone. I’ll give them that much.'],
    ],
    after: [
      ['Take the survey pick on the rack. Down in the deep mines, it finds the soft spots.'],
      ['The Ministry still buys our stone. Asks for less of it now. Funny, that.'],
    ],
  }),
  T.folk('quarrytown', 'quarry-driller', 'Driller', {
    flag: STORY_DONE,
    before: [
      ['My Kindrel sleeps through the blasting. I don’t.'],
      ['Two of the crew lost their Kindrels to the spring draw. We cover their shifts.'],
    ],
    after: [
      ['My Kindrel sleeps through the blasting. I don’t.'],
      ['The crew’s Kindrels came home on the morning train. Shift’s full again.'],
    ],
  }),
  T.folk('quarrytown', 'quarry-kid', 'Kid', [
    ['Don’t climb the ore heaps! That’s the rule. I’m only looking at them.'],
    ['The miners say the deep mines are dark as a cupboard. Bring a lantern.'],
  ]),
  T.folk('quarrytown', 'quarry-miner', 'Miner', [
    ['The deep mines go down past the old seams. Dark as a closed eye.'],
    ['Portwatch’s lighthouse keeps a lantern. Without one, you’ll be feeling your way.'],
  ]),

  // Portwatch: the port, the lighthouse and the fleet pier.
  T.healer(
    'portwatch',
    'portwatch-healer',
    'Healer',
    ['Harbour clinic. Salt air does wonders. I do the rest.'],
    ['Shipshape.', 'Salt air does them good, between battles.'],
  ),
  T.shop('portwatch', 'portwatch-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. Sailors buy salves by the case.'],
    ['Odile and Breck from the hall buy their orbs in pairs. Of course they do.'],
  ]),
  T.folk('portwatch', 'harbour-pilot', 'Harbour pilot', {
    flag: STORY_DONE,
    before: [
      ['I take ships in and out. I see what I see.'],
      ['Every ship files its course with the harbour office. Grey hulls too. Rules are rules.'],
    ],
    after: [
      ['Empty berths. The Iron Fleet went out on the turn of the tide.'],
      ['Grey hulls, sealed holds, gone. The harbour looks bigger without them.'],
    ],
  }),
  T.folk('portwatch', 'portwatch-dockhand', 'Dockhand', {
    flag: STORY_DONE,
    before: [
      ['Night loading on the fleet pier. Ministry crates, Ministry crew.'],
      ['We’re told to stand back and not ask. I stand back. I wonder, though.'],
    ],
    after: [['No night loading now. The fleet pier is all gulls and rope.']],
  }),
  T.folk('portwatch', 'portwatch-kid', 'Kid', [
    ['The lighthouse keeper lets me polish the brass. The lamp is taller than my dad.'],
    ['There’s a lantern in a crate by the door. Grown-ups take it down the mines.'],
  ]),

  // Timberfall: the sawmill and the charcoal kilns.
  T.healer(
    'timberfall',
    'timberfall-healer',
    'Healer',
    ['Mill clinic. Splinters, smoke and sore paws. Let me see.'],
    ['All mended.', 'Breathe through the kiln smoke. It clears by noon.'],
  ),
  T.shop('timberfall', 'timberfall-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves, charms. Mind the sawdust.'],
    ['Aurel Brand’s hall runs hot, battle after battle. Buy two of everything.'],
  ]),
  T.folk('timberfall', 'kiln-stoker', 'Kiln stoker', [
    ['The charcoal kilns feed the hall’s fires, and half the forges in the city.'],
    ['Aurel Brand checks them every dawn. Never lets one go cold.'],
  ]),
  T.folk('timberfall', 'timberfall-sawyer', 'Sawyer', {
    flag: STORY_DONE,
    before: [
      ['Loud out here? It’s louder in the mill!'],
      ['My partner sleeps up in the mill loft till draw night’s done. Safer up there. Probably.'],
    ],
    after: [
      ['Loud out here? It’s louder in the mill!'],
      ['My partner’s back down from the loft. No more draw nights!'],
    ],
  }),
  T.folk('timberfall', 'timberfall-forester', 'Forester', [
    ['The logging roads run west to the sawmill trail. Fern thickets either side.'],
    ['Wild Kindrels nest in the ferns. Walk loud and they’ll mostly let you be.'],
  ]),
];
