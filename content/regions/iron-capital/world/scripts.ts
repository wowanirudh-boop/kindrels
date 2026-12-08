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
];

/** Story flags the townsfolk react to (the story's `IC` flags, spine.ts). */
const METRO_RESTORED = 'iron-capital-metro-restored';
const STORY_DONE = 'iron-capital-story-done';

const T = townsfolkFor('iron-capital');

/**
 * Cinder Gate (track ENTRY-iron-capital): the friendly village the hub arch opens on. Its people
 * tell a newcomer where to heal, where to catch Kindrels, where the first hall is and what it
 * uses, and what the city's trouble is.
 */
export const CINDER_GATE_TOWNSFOLK: readonly TownTrigger[] = [
  T.healer(
    'cinder-gate',
    'cinder-healer',
    'Healer',
    ['Welcome to the Cinder Gate clinic. Let me see your team.'],
    ['All rested. Come back any time. It’s always free.'],
  ),
  T.shop('cinder-gate', 'cinder-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [['Orbs, salves and charms.', 'Stock up before you take on the Foundry Ward hall.']],
    after: [['Orbs, salves and charms.', 'Business is good since the lottery ended.']],
  }),
  T.folk('cinder-gate', 'gate-greeter', 'Greeter Wren', {
    flag: STORY_DONE,
    before: [
      ['The healer is just north of here. The shop is across the street.'],
      ['Foundry Ward is east. Its hall uses metal types.', 'Fire, fighting and terra moves hit them hard.'],
    ],
    after: [
      ['The lottery is over! I get to greet people with good news now.'],
      ['The healer is just north of here. Foundry Ward is east.'],
    ],
  }),
  T.folk('cinder-gate', 'cinder-porter', 'Porter', [
    ['I carry bags off the lift. Yours look light. Good.'],
    ['Team tired? The clinic up the street heals them for free.'],
  ]),
  T.folk('cinder-gate', 'cinder-notice-reader', 'Neighbour', {
    flag: STORY_DONE,
    before: [
      ['That notice says draw night is coming. The Ministry picks names.'],
      ['The Kindrels it picks go to the depots on Depot Row.', 'Nobody says for how long.'],
    ],
    after: [
      ['The notice is down. The Speaker ended the lottery on the tower horn.'],
      ['I heard it from my kitchen. I cried into the soup.'],
    ],
  }),
  T.folk('cinder-gate', 'cinder-scout', 'Young trainer', [
    ['Want to catch Kindrels? Not here. The village has no wild grass.'],
    ['Go east to Foundry Ward, then north up Smelter Road.', 'The ash flats there are full of them.'],
  ]),
  T.folk('cinder-gate', 'cinder-hall-fan', 'Hall fan', [
    ['The first hall is in Foundry Ward, just east. Marta Kessel runs it.'],
    ['Her team is all metal types.', 'Fire, fighting and terra moves crack them.'],
  ]),
  T.folk('cinder-gate', 'cinder-baker', 'Baker', [
    ['I bake bread on the steam vents. No oven needed in this city.'],
    ['The forges never go out, so my bread is always warm.'],
  ]),
  T.folk('cinder-gate', 'cinder-trainspotter', 'Trainspotter', {
    flag: METRO_RESTORED,
    before: [
      ['The trains here are never late. I’ve checked. For years.'],
      ['The metro under the city is shut, though. Power trouble.'],
    ],
    after: [['The metro runs again!', 'Four stops: Foundry Ward, Old Quarter, Canal Ward and Portwatch.']],
  }),
  T.folk('cinder-gate', 'cinder-gran', 'Grandmother', [
    ['When I was young, the only lottery here was for coal carts.'],
    ['Look after your Kindrels. And say hello to the healer. She keeps the kettle on.'],
  ]),
];

/**
 * More people for the districts and travellers on the routes (track ENTRY-iron-capital): every
 * district has at least six townsfolk, and the main routes have someone with a tip.
 */
export const IRON_CAPITAL_MORE_FOLK: readonly TownTrigger[] = [
  // Foundry Ward: the first hall (metal).
  T.folk('foundry-ward', 'foundry-courier', 'Courier', [
    ['Lost? Foundry Hall is the big block to the north-east.'],
    ['Smelter Road is north, the Old Quarter east, the Canal Ward south.'],
  ]),
  T.folk('foundry-ward', 'foundry-smith', 'Smith', [
    ['Marta Kessel’s hall is right behind me. Her Kindrels are hard as anvils.'],
    ['Soften them up with fire. Fighting and terra moves work too.'],
  ]),
  // Canal Ward: the second hall (electric).
  T.folk('canal-ward', 'canal-ferry-hand', 'Ferry hand', [
    ['Our hall trains electric types. Ilian Voss keeps the grid.'],
    ['Terra moves ground them out. Keep your water types back.'],
  ]),
  T.folk('canal-ward', 'canal-angler', 'Angler', [
    ['The basin runs south to Tideway Cut. It’s all water out there.'],
    ['There’s a Reed Skiff on the quay. With it you can cross to Portwatch.'],
  ]),
  // Old Quarter: the dark hall, the clock tower and the Citadel.
  T.folk('old-quarter', 'quarter-guide', 'Guide', [
    ['The clock tower belongs to the Assembly. The Speaker works under it.'],
    ['The Citadel door is north-east. The championship is held there.'],
  ]),
  T.folk('old-quarter', 'quarter-board-player', 'Board player', [
    ['Our hall trains dark types. Sabin Graue listens more than he talks.'],
    ['Fighting moves beat dark types. So does patience.'],
  ]),
  // Grainhold: the fighting hall and the co-op.
  T.folk('grainhold', 'grainhold-miller', 'Miller', [
    ['Our hall trains fighting types. Hannes Pflug runs it like the co-op.'],
    ['Air, psychic and light moves beat fighting types.'],
  ]),
  T.folk('grainhold', 'grainhold-beekeeper', 'Beekeeper', [
    ['The co-op keeps a pair of Dune Treads. Deep sand won’t slow you in them.'],
    ['You’ll want them on the Quarry Track, east of here.'],
  ]),
  // Quarrytown: the poison hall and the mines.
  T.folk('quarrytown', 'quarry-surveyor', 'Surveyor', [
    ['There’s a Survey Pick on the rack by the shop. It digs up buried finds.'],
    ['The mine door is on the north-east side of town.'],
  ]),
  T.folk('quarrytown', 'quarry-cook', 'Cook', [
    ['Dorota Fenk’s hall trains poison types. Bring terra or psychic moves.'],
    ['And eat first. Nobody wins on an empty stomach.'],
  ]),
  // Portwatch: the doubles hall and the lighthouse.
  T.folk('portwatch', 'portwatch-net-mender', 'Net mender', [
    ['The Marrows run our hall. Two captains, two Kindrels each turn.'],
    ['It’s double battles, mostly water types. Bring electric or grass moves.'],
  ]),
  T.folk('portwatch', 'portwatch-lamp-keeper', 'Lamp keeper', [
    ['The lighthouse keeps a Glow Lantern. It lights up dark tunnels.'],
    ['The mines and the metro both have dark stretches.'],
  ]),
  T.folk('portwatch', 'portwatch-sailor', 'Sailor', {
    flag: STORY_DONE,
    before: [
      ['Those grey ships are the Iron Fleet. Nobody gets close.'],
      ['They sail when the Marshal says. Not before.'],
    ],
    after: [['The Iron Fleet sailed on the tide. The harbour feels bigger now.']],
  }),
  // Timberfall: the fire endurance hall.
  T.folk('timberfall', 'timberfall-charcoal-burner', 'Charcoal burner', [
    ['Aurel Brand’s hall is the region’s last. Fire types, one after another.'],
    ['Bring water, terra or rock moves, and plenty of salves.'],
  ]),
  T.folk('timberfall', 'timberfall-ranger', 'Ranger', [
    ['The ravine wall on the Sawmill Trail needs a Grapple Line to climb.'],
    ['There’s one at the foot of the clock tower in the Old Quarter.'],
  ]),
  T.folk('timberfall', 'timberfall-woodcarver', 'Woodcarver', [
    ['I carve little Kindrels from pine offcuts. Want one?'],
    ['No? Fair. They do look a bit like potatoes.'],
  ]),
  // Travellers on the routes.
  T.folk('smelter-road', 'smelter-hiker', 'Hiker', [
    ['Wild Kindrels hide in the ash flats. Walk through them to find some.'],
    ['Keep off the steam vents. Not that anyone can stand on them.'],
  ]),
  T.folk('slagfield', 'slag-traveller', 'Traveller', [
    ['The great smokestacks are just ahead. The Ministry yard is behind them.'],
    ['Depot Row is east of here. It gets cold fast, so keep moving.'],
  ]),
  T.folk('depot-row', 'depot-traveller', 'Traveller', [
    ['The cliffs north lead up to Frostline Pass. You need a Grapple Line.'],
    ['The bunker door here leads down to the old vaults. It’s dark down there.'],
  ]),
  T.folk('frostline-pass', 'frost-hiker', 'Hiker', [
    ['The tarn up here only freezes at the edges. Water Kindrels live in it.'],
    ['There’s a hatch on the pass that drops into the old bunkers.'],
  ]),
  T.folk('harvest-lane', 'harvest-traveller', 'Traveller', [
    ['East is Grainhold, the farm town. Its hall trains fighting types.'],
    ['The branch road south goes to the forest. You need a Grapple Line there.'],
  ]),
  T.folk('quarry-track', 'quarry-hiker', 'Hiker', [
    ['Deep sand ahead. It slows you down unless you wear Dune Treads.'],
    ['Quarrytown is at the far east end. Its hall trains poison types.'],
  ]),
  T.folk('sawmill-trail', 'sawmill-hiker', 'Hiker', [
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
