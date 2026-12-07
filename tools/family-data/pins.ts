/**
 * Pinned generator inputs (T23c-arach, 2026-12-07). Art redesigns do not change stats or
 * learnsets (integrator ruling): when a redesign rewrites a family's brief, the generator keeps
 * reading the brief text and stage anatomy it was generated from, so stats, talent paths, move
 * plans, learnsets, teachable tags and the forms' anatomy tags (which gate moves) stay as they
 * were. Catalog text follows the new brief; the art keeps its own anatomy tags.
 * Family id → the brief fields the generator reads, as they were on main 5145e1c (T23c-arach)
 * or on main 68d48bf (T23c-stages).
 */
export interface GeneratorPin {
  concept: string;
  hook: string;
  inspiration: readonly string[];
  habitats: readonly string[];
  lore: string;
  /** Per form id: the stage change text and anatomy tags the stats and moves were derived from. */
  stages: Readonly<Record<string, { change: string; anatomy: readonly string[] }>>;
}

export const GENERATOR_PINS: Readonly<Record<string, GeneratorPin>> = {
  brookskip: {
    concept:
      'A raft spider that skates on the still channels of the reed mazes, feeling for prey through the water film with its long fringed legs; grown, it drums a ring of ripples around itself to call fish and fry into reach.',
    hook: 'long hair-fringed legs standing on the water film, with a white stripe along each side',
    inspiration: [
      'raft and fishing spiders: dark velvety body, a white stripe along each side, legs that rest on the water film',
      'surface tension: dimples under each foot and rings spreading from a drumming leg',
    ],
    habitats: ['reed maze channels', 'mangrove pools', 'flooded catacomb cisterns'],
    lore: 'Fishers in the stilt towns tap the water with a reed to call a Brookweaver, then follow its ripples to the fish.',
    stages: {
      brookskip: {
        change: 'base: a big-headed spiderling on eight fringed legs, each foot dimpling the water',
        anatomy: ['legs', 'jaws'],
      },
      brookweaver: {
        change:
          'a longer abdomen, smaller head and higher-arched legs; the foot dimples widen into a ring of ripples it drums around itself',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  cowlspin: {
    concept:
      'A raft-fishing spider of the mangrove pools: a hooded front body, hooked fangs and pale crescent markings on a near-black back.',
    hook: 'a hooded front body: the carapace arches forward over the eyes like a cowl with a pale crescent rim',
    inspiration: [
      'raft and fishing spiders that sit on the water film and sense ripples with their legs',
      'a monk’s hooded cowl drawn forward over the face',
      'the thin crescent of a new moon over dark water',
    ],
    habitats: ['mangrove pools', 'still water under stilt towns'],
    lore: 'Barge children say a Cowlspin under the pier counts every footstep; by the hundredth it knows you.',
    stages: {
      cowlspin: {
        change:
          'base: a small hooded spider standing low on eight arching legs, two pale crescents on its back',
        anatomy: ['legs', 'jaws'],
      },
      cowlfang: {
        change:
          'rears up on its back legs with the front legs raised; the fangs grow into long hooks and a full crescent moon marks the abdomen',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  dartmite: {
    concept:
      'A high-altitude jumping spider whose carapace and leg joints grow burnished, riveted metal plates; it stalks the terrace walls and pounces.',
    hook: 'a bevelled, riveted steel plate on the carapace above two huge front eyes',
    inspiration: [
      'high-mountain jumping spiders that hunt on sunlit rock (huge front eyes, fuzzy bodies, iridescent scales)',
      'riveted plate armour and burnished temple brass',
    ],
    habitats: ['sunlit terrace walls', 'scree above the tea fields', 'the high pass'],
    lore: 'Terrace farmers leave a Dartmite in the tea rows: it jumps on every pest and never on the leaves.',
    stages: {
      dartmite: {
        change: 'base: a round fuzzy spiderling crouched low, big eyes, a small riveted cap plate',
        anatomy: ['legs', 'jaws'],
      },
      dartlunge: {
        change:
          'a longer body tilted forward in a spring-loaded crouch, hind legs folded high; adds riveted steel plates over the abdomen',
        anatomy: ['legs', 'jaws'],
      },
      dartchrome: {
        change:
          'a big armoured jumper rearing up with its first legs raised as chrome-plated, clawed forelimbs',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  gnashnip: {
    concept:
      'A hairy sun-spider of the dunes that hunts at a sprint, holding a huge pair of pincer jaws out in front like shears.',
    hook: 'a huge pair of pincer jaws held forward, umber-tipped with cream teeth; they cross like shears on the final',
    inspiration: [
      'sun-spiders (solifuges): huge chelicerae, leg-like pedipalps with sticky tips, a segmented abdomen',
      'sheep shears and tin snips',
      'desert sprinters that dash between patches of shade',
    ],
    habitats: ['Starwell dune sea', 'slot canyons', 'sun-clock pillar shade'],
    lore: 'Caravan drivers say a Gnashnip can outrun a camel for the length of one dune, and then has to rest in its shadow.',
    stages: {
      gnashnip: {
        change:
          'base: a hairy sun-spider with a plated head and dark eye mound, pincer jaws gaping forward and jointed legs with small bristle tufts arching high',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      gnashfang: {
        change:
          'rears up in a threat pose with a front leg and both pedipalps raised; the jaws grow enormous and cross like shears (the new feature: the scissoring cross)',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  itchspin: {
    concept:
      'A terrace field spider that flicks irritant bristles from tufts on its striped abdomen; it grows into a tall orb weaver, or on the terraces into a fluffy jumping spider.',
    hook: 'pale-tipped bristle tufts on the striped abdomen',
    inspiration: [
      'tarantulas and their urticating (itching) hairs',
      'garden orb weavers with tall striped abdomens',
      'jumping spiders with big front eyes and raised front legs',
    ],
    habitats: ['terrace field margins', 'dry-stone walls', 'tall grass on ridge tops'],
    lore: 'Terrace farmers wear long sleeves at harvest because Itchspin nest in the stubble.',
    stages: {
      itchspin: {
        change: 'base: a round field spider with a big face, a striped abdomen and three bristle tufts',
        anatomy: ['legs', 'jaws', 'stinger'],
      },
      itchweaver: {
        change:
          'a tall orb weaver: the abdomen stands high and is covered in bristle tufts, long arched legs, spinnerets trailing a silk thread',
        anatomy: ['legs', 'jaws', 'stinger'],
      },
      itchpounce: {
        change:
          'a compact jumping spider: two huge front eyes, hairy front legs raised to pounce and a fluffy bristle crest; same colours',
        anatomy: ['legs', 'jaws', 'stinger'],
      },
    },
  },
  jawdash: {
    concept:
      'A sun-spider of the Starwell dunes that sprints across the sand at noon: a huge two-part jaw of toothed pincers, long hairy feelers held forward like arms, and a banded abdomen.',
    hook: 'huge two-part pincer jaws thrust forward, red-brown at the tips',
    inspiration: [
      'solifuges (sun-spiders, camel spiders): two-part chelicerae, raised pedipalps, sprinting gait',
      'desert sprinters such as tiger beetles and fringe-toed lizards (low, fast, legs splayed)',
    ],
    habitats: ['the Starwell dune sea', 'shade under the sun-clock pillars at noon'],
    lore: 'Caravans say a Jawdash runs after their shadows; it is only chasing the shade.',
    stages: {
      jawdash: {
        change: 'single form: a sprinting sun-spider with two-part jaws and raised hairy feelers',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  kavespin: {
    concept:
      'A sea-cave orb weaver whose glossy abdomen carries pale tide lines; grown old, it hoods its head and hangs on dripping silk.',
    hook: 'a glossy plum-black abdomen crossed by pale wavy tide lines',
    inspiration: [
      'cave orb-weaver spiders and their long banded legs',
      'tide marks on sea-cave walls and the drip of a cave at low water',
    ],
    habitats: ['sea caves', 'the drowned church'],
    lore: 'Fishers rowing into sea caves look for its pale tide lines first; where a Kavelurk hangs, the tide never reaches.',
    stages: {
      kavespin: {
        change: 'base: a small orb weaver on eight banded legs with a tide-lined abdomen',
        anatomy: ['legs', 'jaws'],
      },
      kavelurk: {
        change:
          'larger and higher-legged; adds a hooded crest over the head, anchored by dripping silk lines',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  lycespin: {
    concept:
      'A heath orb-weaver that lives in the heather; its abdomen wears a lace pattern and it always carries a dew-beaded thread in its forelegs.',
    hook: 'a dew-beaded silk thread held up in the forelegs, which becomes a small orb web on Lyceweaver',
    inspiration: [
      'garden and heath orb-weaver spiders with a leaf-shaped back pattern',
      'bobbin lace and dew-beaded webs on heather at dawn',
    ],
    habitats: [
      'heather moor above the fjord',
      'dry-stone walls of the terraces',
      'old garden walls in the city',
    ],
    lore: 'Moor folk say the dew on a Lyceweaver web shows tomorrow’s weather, one bead for each fair hour.',
    stages: {
      lycespin: {
        change:
          'base: a round heath spider with a big lace-backed abdomen, legs arching around it, holding one beaded thread up in its forelegs',
        anatomy: ['legs', 'jaws'],
      },
      lyceweaver: {
        change:
          'stands tall on long arched legs with the abdomen tipped up behind; the thread has become a small beaded orb web held out like a fan',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  mudlid: {
    concept:
      'A trapdoor spider whose abdomen ends in a hard ridged disc that plugs its burrow; on the ruin terraces the disc is carved like a stone seal. It grows from a level little burrower, to a head-down digger that tips its abdomen up so the seal faces the sky like a lid, to a reared-up guardian with forelegs high and fangs bared.',
    hook: 'the seal-disc abdomen: the furred abdomen narrows into a sandstone plug disc carved with stepped squares, like a burrow lid',
    inspiration: [
      'trapdoor spiders: stout furred legs, digging rake spines on the jaws, a silk-hinged soil lid over the burrow',
      'the hourglass trapdoor spider, whose abdomen is cut off in a hard ridged disc that plugs the burrow',
      'carved round seal stones with stepped-square glyphs on overgrown step-pyramids',
    ],
    habitats: [
      'earth banks of the great sinkhole',
      'cracks between ruin terrace stones',
      'forest floor burrows',
    ],
    lore: 'Some sealed doors in the pyramid are not doors at all, and the old builders knew it.',
    stages: {
      mudlid: {
        change:
          'base: a small round burrower standing level on eight legs, its abdomen ending in a little sandstone plug carved with one stepped square',
        anatomy: ['legs', 'jaws', 'shell'],
      },
      mudlatch: {
        change:
          'head down at the burrow mouth raking with its fangs, legs braced wide, the abdomen tipped up high so the disc (now with a second carved square and glyph notches) faces the sky like a lid',
        anatomy: ['legs', 'jaws', 'shell'],
      },
      mudvault: {
        change:
          'rears up in a threat pose: the front body lifted high, the first two pairs of legs raised and spread, big chelicerae with bared fangs; the abdomen drops behind with a huge moss-grown stepped seal as its plug',
        anatomy: ['legs', 'jaws', 'shell'],
      },
    },
  },
  noxfuzz: {
    concept:
      'A velvet tarantula, purple with poison-green urticating bristle tufts and a dark warning pattern on the abdomen.',
    hook: 'poison-green bristle tufts standing out of the fuzzy abdomen (embers on the branch)',
    inspiration: [
      'canopy pink-toed and velvet tarantulas that flick irritating hairs from the abdomen',
      'stinging-nettle and caterpillar bristles that warn by colour',
    ],
    habitats: [
      'rainforest canopy (silk retreats in bromeliads)',
      'overgrown ruins and vine-choked aqueducts',
      'sinkholes',
      'Starwell night scrub and crater rims',
      'caldera lava tubes (Noxcinder only)',
    ],
    lore: 'Ruin keepers sweep a Noxfuzz off the altar with a broom, never a hand: its tufts itch for a week.',
    stages: {
      noxfuzz: {
        change:
          'base: a chubby fuzzy spiderling, mostly abdomen, with three green bristle tufts and short legs',
        anatomy: ['legs', 'jaws'],
      },
      noxbristle: {
        change:
          'long arched legs and a threat pose with the front pair raised; the tufts spread along the whole abdomen',
        anatomy: ['legs', 'jaws'],
      },
      noxdread: {
        change: 'a green bristle mane over the carapace and large curved fangs bared under the face',
        anatomy: ['legs', 'jaws'],
      },
      noxcinder: {
        change:
          'basalt-dark legs with ember-orange joints; the bristles become flame-tipped ember tufts and the abdomen turns ash grey with glowing cracks',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  riftspin: {
    concept:
      'A quartz spider that spins conductive silk across the rifts between floating islands; quartz grows on its abdomen as a crystal cluster, and the largest weaves whole panels of glowing silk between its raised legs.',
    hook: 'a cluster of pale quartz crystals growing from the abdomen',
    inspiration: [
      'orb-weaver and jumping spiders: a small front body, a large raised abdomen, banded jointed legs',
      'quartz geodes and crystal clusters',
      'a hand loom and its warp threads',
    ],
    habitats: ['rifts between floating islands', 'fjord cliff cracks', 'ruined towers in the canopy'],
    lore: 'Gondola engineers once followed Riftloom silk to find where to string the first cables across the rifts.',
    stages: {
      riftspin: {
        change: 'base: a small crouched spider with a round abdomen crowned by three quartz points',
        anatomy: ['legs', 'jaws'],
      },
      riftweave: {
        change:
          'stands tall on high-arched legs and raises its front pair with a zigzag strand of cyan silk between them; the cluster grows to five crystals',
        anatomy: ['legs', 'jaws'],
      },
      riftloom: {
        change:
          'a broad loom spider: two raised leg pairs hold a fan of cyan silk like warp threads on a loom, and the abdomen becomes a geode with large crystals',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  sablespin: {
    concept:
      'A bunker spider with black-iron legs ribbed like rebar and a raised abdomen marked with a silver crescent; it grows a bevelled plated dome.',
    hook: 'a high raised abdomen with a big silver crescent, plated into a bevelled dome at stage 2',
    inspiration: [
      'trapdoor and orb-weaver spiders with a high, rounded abdomen',
      'ribbed reinforcing bar and the ring couplings that join it in bunker concrete',
      'a crescent moon seen through a bunker slit',
    ],
    habitats: ['the old bunkers', 'metro service tunnels'],
    lore: 'Bunker guards learned to read the silver crescent in the dark as a warning, not a moon.',
    stages: {
      sablespin: {
        change: 'base: a round-bodied spider with a high rounded abdomen and a silver crescent',
        anatomy: ['legs', 'jaws'],
      },
      sabletrap: {
        change:
          'the abdomen hardens into a bevelled plated dome with a bigger crescent; rears up with the front legs raised over long hooked fangs',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  spindot: {
    concept:
      'An orb-weaver spider of the night sky whose abdomen carries a pale constellation; it grows to spin a silk orbit ring around itself.',
    hook: 'a round raised abdomen with two shoulder humps carrying a pale constellation',
    inspiration: [
      'orb-weaver spiders with angular shoulder humps on a round abdomen and banded legs',
      'star charts: pale stars joined by fine lines, and planetary rings',
    ],
    habitats: ['observatory ruins', 'crater rims where webs catch dew at night'],
    lore: 'Old sky-charts of the Starwell were copied from the backs of Spindots asleep in their webs.',
    stages: {
      spindot: {
        change:
          'base: a small orb-weaver on arched banded legs, a constellation of five stars on the abdomen',
        anatomy: ['legs', 'jaws'],
      },
      spinorbit: {
        change:
          'a silk orbit ring with star beads circles the abdomen; it rears its front legs, has taller shoulder humps and four eyes',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  tenebrit: {
    concept:
      'A soot spider of the smokestacks: a velvety plum-black spider with a fuzzy raised abdomen marked with magenta poison chevrons, spinning sooty silk among the chimneys.',
    hook: 'a raised, fuzzy velvet abdomen with three magenta warning chevrons',
    inspiration: [
      'velvety jumping spiders (big front eyes, fuzzy bodies, an eye row)',
      'chimney sweeps, soot plumes and smokestacks',
      'warning-coloured venomous animals (magenta chevrons)',
    ],
    habitats: [
      'Iron Capital smokestacks and rooftops',
      'warm flues and soot lofts',
      'Sky Shelf beacon towers',
    ],
    lore: 'Chimney sweeps leave the last flue of the night untouched; a Tenebrit lives there and keeps the swifts away.',
    stages: {
      tenebrit: {
        change: 'base: a small fuzzy spider with a raised chevron abdomen and eight legs arching high',
        anatomy: ['legs', 'jaws', 'stinger'],
      },
      tenebrach: {
        change: 'a bigger abdomen held higher; rears up its forelegs in a threat pose over larger fangs',
        anatomy: ['legs', 'jaws', 'stinger'],
      },
    },
  },
  voidhatch: {
    concept:
      'An ancient trapdoor spider of the red-rock desert burrows: a stout plum spider with a digging rake on its jaws whose abdomen ends in a hard, ribbed lid of packed soil and stone that plugs its burrow; grown, its whole abdomen is plated in stone.',
    hook: 'the abdomen ends in a round, ribbed sand-clay lid dappled with pebbles, the plug of its burrow',
    inspiration: [
      'trapdoor spiders whose blunt, disc-ended abdomen plugs the burrow (a living-fossil spider lineage)',
      'mud-brick and stone well lids of desert settlements',
      'red-rock desert pebble pavements',
    ],
    habitats: ['First Wilds red-rock desert burrows', 'primordial caverns (shallow upper tunnels)'],
    lore: 'Desert children tell a lucky stone from a Voidhatch by tapping it: the stone stays still, the Voidhatch backs down into the dark.',
    stages: {
      voidhatch: {
        change:
          'base: a stout spider, plump ribbed abdomen ending in a round flat sand-clay lid, bulbous jaws with a fang and rake spines, eight thick jointed legs',
        anatomy: ['legs', 'jaws'],
      },
      voidlidder: {
        change:
          'grows big and heavy and rears its front up, front legs raised and larger fangs bared; the abdomen is now armoured in overlapping sand-clay stone plates that lead back to a broader lid',
        anatomy: ['legs', 'jaws', 'shell'],
      },
    },
  },
  zodiweb: {
    concept:
      'A night orb-weaver whose raised abdomen carries a constellation of pale dots and crescent hooks; it grows into a web-caster holding an orb of silk, or, in First Wilds storms, into a lightning-striped storm spider.',
    hook: 'the big raised plum abdomen with crescent hook marks, kept on every branch',
    inspiration: [
      'orb-weaver spiders and their patterned abdomens',
      'net-casting spiders that hold their web between the front legs',
      'star charts and constellation lines',
    ],
    habitats: ['First Wilds tidal estuary reeds at night', 'Tidewater pier pilings'],
    lore: 'Estuary fishers say every Zodispin carries one constellation, and no two webs in a reed bed share a sky.',
    stages: {
      zodiweb: {
        change:
          'base: a small orb-weaver with a round raised abdomen showing a four-star constellation and two crescents',
        anatomy: ['legs', 'jaws'],
      },
      zodispin: {
        change:
          'the abdomen tilts up tall with a five-star constellation; adds an orb web held up between its front legs',
        anatomy: ['legs', 'jaws'],
      },
      zodivolt: {
        change:
          'the abdomen stretches long and low; adds lightning: lit zigzag stripes that end in a forked spark at the spinnerets',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  // T23c-stages (2026-12-07): stage redraws and type cues; brief fields as on main 68d48bf.
  bellowpip: {
    concept:
      'A rosy pelican of the tidal flats: a downy chick, then a gangly juvenile, then a great pelican whose huge throat pouch billows out like a bellows when it calls.',
    hook: 'a long flat orange bill with a stretchy throat pouch that grows into a billowing sack',
    inspiration: [
      'pink-backed and great white pelicans: long flat bill with a hooked nail, a stretchy throat pouch, dark flight feathers',
      "a blacksmith's bellows: a leather bag that swells and booms",
    ],
    habitats: ['tidal flats', 'mangrove delta channels', 'the Lantern Market moorings'],
    lore: 'On foggy nights the Bellowmaws boom across the flats, and the barge pilots steer by the sound.',
    stages: {
      bellowpip: {
        change: 'base: a round downy chick on big webbed feet, with a stubby bill and a small pouch',
        anatomy: ['beak', 'wings', 'legs'],
      },
      bellowbeak: {
        change:
          'a gangly juvenile on long legs with a long S-neck; its folded wings grow slate flight feathers',
        anatomy: ['beak', 'wings', 'legs'],
      },
      bellowmaw: {
        change: 'a great pelican whose pouch billows into a huge round sack; a shaggy white nape crest',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  bitternook: {
    concept:
      'A night heron that waits hunched in the dark nooks of the reed mazes, a slate cap and two long white plumes over a stern red eye; grown, it draws a cloak of long dusk-plum plumes around itself and hunts the channels by moonlight.',
    hook: 'long white nape plumes trailing from a slate cap over a stern red eye',
    inspiration: [
      'night herons: stocky and hunched, short neck, black cap and back, white face and belly, long white nape plumes, red eyes, thick dagger bill, pinkish breeding legs',
      'a hooded cloak and the plum colour of the sky just after sunset',
    ],
    habitats: ['reed mazes', 'mangrove roosts', 'stilt-town eaves at night'],
    lore: 'Lamplighters on the Lantern Market barges say a Bitternight on the mast means the fog will lift by dawn.',
    stages: {
      bitternook: {
        change: 'base: a stocky hunched night heron with two white nape plumes and plum-tipped wing feathers',
        anatomy: ['beak', 'wings', 'legs'],
      },
      bitternight: {
        change:
          'stands taller on longer legs with three longer nape plumes; long dusk-plum plumes grow from the shoulders and drape around it like a cloak',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  brazflit: {
    concept:
      'A Lantern Market moth: a fuzzy orange moth with feathery antennae whose ribbed abdomen glows like a paper lantern full of embers, and whose wings carry eye-spots like brazier coals.',
    hook: 'a ribbed abdomen that glows gold like a paper lantern',
    inspiration: [
      'fuzzy-bodied silk and tiger moths with feathery antennae and wing eye-spots',
      'paper lanterns and charcoal braziers on the floating market barges',
    ],
    habitats: ['Lantern Market barges at night', 'reed mazes along the lit canals'],
    lore: 'The Lantern Market never lights its first lamp until a Brazlantern has circled the barges.',
    stages: {
      brazflit: {
        change:
          'base: a big-headed fuzzy moth with small raised forewings, one coal eye-spot each, and a short glowing abdomen',
        anatomy: ['wings', 'floating', 'legs'],
      },
      brazmoth: {
        change:
          'broad hindwings open below the forewings with their own coal eye-spots; the lantern abdomen lengthens',
        anatomy: ['wings', 'floating', 'legs'],
      },
      brazlantern: {
        change: 'the hindwings grow long flame-tipped tails; the lantern abdomen swells with ember cells',
        anatomy: ['wings', 'floating', 'legs'],
      },
    },
  },
  clodskip: {
    concept:
      'A mudskipper of the tidal flats that props itself up on its pectoral fins, raises a tall spotted dorsal fin, and finally carries little mud volcanoes on its back.',
    hook: 'a tall umber dorsal fin with blue spots, raised like a sail behind the head',
    inspiration: [
      'mudskippers: goggle eyes on top of the head, fin-walking, sail-like dorsal fins with blue spots',
      'the mud volcanoes and bubbling vents of delta flats',
      'clods of drying estuary mud',
    ],
    habitats: ['tidal mud flats', 'mangrove creek banks', 'mud-volcano fields'],
    lore: "On the evening flats, a Clodcrater's cones smoke when the tide comes in, and fishers row home.",
    stages: {
      clodskip: {
        change: 'base: a big-headed fry lying on the mud with a small dorsal fin and stubby pectoral fins',
        anatomy: ['fins', 'tail', 'jaws'],
      },
      clodfin: {
        change:
          'props its front up high on the pectoral fins; the dorsal fin grows tall; adds a low second dorsal fin',
        anatomy: ['fins', 'tail', 'jaws'],
      },
      clodcrater: {
        change:
          'a heavy, broad-headed adult; two small mud-volcano cones grow on its back behind the dorsal fin',
        anatomy: ['fins', 'tail', 'jaws'],
      },
      clodwyrm: {
        change:
          'rears up with its tail flicked high; the dorsal fin splits into a row of triangular teal plates; adds swept-back horns; the hide fires to a deep brick red',
        anatomy: ['fins', 'tail', 'jaws', 'horns'],
      },
    },
  },
  dawnsprig: {
    concept:
      'A paddy crane of the flooded terraces whose crest and tail plumes are living rice seedlings; it grows into a tall dancer with sweeping rice-ear plumes and green layered wing panels.',
    hook: 'a crest of green rice-seedling blades sprouting from behind the red crown',
    inspiration: [
      'crowned cranes and paddy egrets (white body, red crown, long dark legs, the courtship dance)',
      'young rice seedlings planted out in flooded terrace paddies at dawn',
    ],
    habitats: ['flooded rice terraces', 'the reed margins of terrace reservoirs'],
    lore: 'Planters wait for the first Dawnsprig to step into a paddy before they plant it.',
    stages: {
      dawnsprig: {
        change:
          'base: a young crane with a short neck, a two-leaf seedling crest and three seedling tail plumes',
        anatomy: ['beak', 'wings', 'legs'],
      },
      dawnstilt: {
        change:
          'tall on long legs with an S-curved neck; the crest becomes sweeping rice-ear plumes; adds wing panels of layered green feathers',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  dazfume: {
    concept:
      'A bombardier beetle of the sulphur vents: banded magenta elytra and a swivelling abdomen tip that puffs a hot toxic burst.',
    hook: 'a curled abdomen tip behind the shell firing a round sulphur puff',
    inspiration: [
      'bombardier beetles, which mix two chemicals in an abdominal chamber and fire a boiling spray',
      'sulphur fumaroles and their yellow crusts on geothermal terraces',
    ],
    habitats: ['sulphur vents above the terraces', 'warm stone walls near hot springs'],
    lore: 'Terrace farmers follow the pop of a Dazfume at dawn to find new warm vents for drying tea.',
    stages: {
      dazfume: {
        change: 'base: a compact banded beetle with one curled abdomen nozzle and a single puff',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      dazscorch: {
        change:
          'larger and taller-legged; the abdomen splits into twin nozzles firing a double burst; three heat-vent ridges rise along the shell',
        anatomy: ['legs', 'jaws', 'wings'],
      },
    },
  },
  denrime: {
    concept:
      'A rock hyrax of the frozen waterfall: frost-pale fur, padded feet, and a cluster of ice crystals growing from a grey rock slab on its back.',
    hook: 'a cluster of faceted ice crystals growing from a grey rock slab on its back',
    inspiration: [
      'rock hyraxes basking in colonies on cliff ledges (stubby, round-eared, padded soles)',
      'frozen mountain waterfalls and hexagonal ice crystals on wet rock',
    ],
    habitats: ['frozen waterfalls above the terraces', 'cold rock ledges in the high pass'],
    lore: 'When the waterfall freezes, Denrimes sleep in heaps under it and wake with new crystals.',
    stages: {
      denrime: {
        change: 'base: a stubby hyrax with a rock slab and three ice crystals on its back',
        anatomy: ['legs', 'jaws'],
      },
      dendricle: {
        change:
          'bigger and heavier with a taller crystal crown; adds a cascade of icicles hanging down its back and sides like a frozen waterfall',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  dingwhelk: {
    concept:
      'A mountain snail with a coiled shell of hammered brass whose aperture lip flares into a singing-bowl rim; it rings when struck, and each stage adds another bowl-rim ridge and a taller spire.',
    hook: 'a coiled hammered-brass shell whose lip flares into a bronze singing-bowl rim, one more rim ridge each stage',
    inspiration: [
      'land snails of wet mountain terraces (eye stalks, a broad gliding foot)',
      'hammered brass singing bowls rung in monastery halls',
    ],
    habitats: ['wet terrace walls', 'monastery courtyards after rain'],
    lore: 'Monks set out water after rain; a Dingthrum that drinks rings once, and the whole valley hears it.',
    stages: {
      dingwhelk: {
        change:
          'base: a small round snail with a big head; a coiled brass shell with one flared bowl-rim lip and a short spire',
        anatomy: ['shell', 'noLegs'],
      },
      dinbellow: {
        change: 'longer foot and a raised neck; a second flared bowl-rim ridge grows along the whorl',
        anatomy: ['shell', 'noLegs'],
      },
      dingthrum: {
        change:
          'large, with a taller stepped spire and two rim ridges; the rear of the foot lifts into a padded striker club',
        anatomy: ['shell', 'noLegs', 'tail'],
      },
    },
  },
  draftkite: {
    concept:
      'A high-pass kite dragon: crimson wing membranes stretched taut on long finger-struts like kite sails, and a very long tail ending in a tasselled fin.',
    hook: 'raised kite-sail wings: an arm to a clawed wrist, long cream finger-struts fanning up and back, taut crimson panels (one dyed wine) with a scalloped trailing edge',
    inspiration: [
      'festival fighting kites with bowed spars, taut panels and tasselled tails',
      'gliding reptiles that spread skin on long ribs or fingers to ride the wind',
    ],
    habitats: ['the high pass', 'windy ridge tops above the terraces'],
    lore: 'On festival days the children of the pass fly crimson kites, and the Draftkites come down to race them.',
    stages: {
      draftkite: {
        change: 'base: a slim young drake with one kite sail per side and a single diamond tail vane',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      draftwyrm: {
        change:
          'big and deep-chested with a long neck held high; a small second sail spreads at the hips, and the tail vane forks in two',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  drippoda: {
    concept:
      'An ice-cave centipede: violet back plates rimmed with frost, a venom-dripping pair of fangs, and an icicle spine on every segment that grows longer each stage.',
    hook: 'a row of icicle spines along the frost-rimmed violet back plates, longer each stage',
    inspiration: [
      'giant cave centipedes (tergite plates, forcipules, many jointed legs, tail cerci)',
      'icicles and hoar frost on the walls of glacier caves',
    ],
    habitats: ['ice caves above the terraces', 'frozen waterfall grottoes'],
    lore: 'Ice-cave pilgrims listen for a dry tick on the ice: a Drimelash counts its legs before it strikes.',
    stages: {
      drippoda: {
        change: 'base: a short low centipede of six plates with stubby icicle spines',
        anatomy: ['legs', 'jaws'],
      },
      driprime: {
        change: 'seven plates in a wave, the head raised; the icicle spines grow long',
        anatomy: ['legs', 'jaws'],
      },
      drimelash: {
        change:
          'a long lash of a body rearing up in an S, longest spines; adds a pair of long icicle antennae',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  dynaflit: {
    concept:
      'A high-altitude storm moth: a furry body, feathery antennae that work as lightning rods with spark tips, and yellow wings banded with zigzag storm fronts; it grows eyespots, then broad swallow-tailed wings.',
    hook: 'yellow wings crossed by a zigzag slate storm band, with spark-tipped feathery antennae',
    inspiration: [
      'mountain moths with furry thoraxes and feathery antennae',
      'swallow-tailed mountain butterflies and long-tailed moon moths',
      'lightning rods and the zigzag edge of a storm front on a weather map',
    ],
    habitats: ['high pastures before a storm', 'prayer-flag passes'],
    lore: 'Herders on the high pass watch the Dynastorms: when they all fly uphill, lightning follows within the hour.',
    stages: {
      dynaflit: {
        change: 'base: a chubby fuzzy moth with small rounded wings, one zigzag band and big antennae',
        anatomy: ['wings', 'floating', 'legs'],
      },
      dynamoth: {
        change: 'broad pointed forewings and rounded hindwings; adds a pair of storm-eye spots',
        anatomy: ['wings', 'floating', 'legs'],
      },
      dynastorm: {
        change: 'wide wings whose hindwings sweep into long swallow tails, crackling with sparks',
        anatomy: ['wings', 'floating', 'legs'],
      },
    },
  },
  gelmoth: {
    concept:
      'A furry alpine moth of the snow-capped observatory range whose frost-scaled wings build up static in the dry cold and shed it as sparks along their edges.',
    hook: 'frost-scaled pale wings edged with a yellow zigzag spark band',
    inspiration: [
      'high-alpine moths that fly in snow (winter and tiger moths), with plumed antennae and dense body fur',
      'hoarfrost scales on glass and static crackle in dry mountain air',
    ],
    habitats: ['the snow-capped observatory range', 'cold nights around the observatory dome'],
    lore: 'Astronomers at the dome blame Gelivolts for the crackle on their night recordings.',
    stages: {
      gelmoth: {
        change: 'base: a small fluffy moth, wings raised over its back, spark band on the wing edges',
        anatomy: ['wings', 'floating', 'legs'],
      },
      gelivolt: {
        change:
          'broad wings spread open with hexagonal ice-crystal eyespots; the plumed antennae end in spark tips',
        anatomy: ['wings', 'floating', 'legs'],
      },
    },
  },
  glacinip: {
    concept:
      'A frost drake of the fjord cliffs. Hoarfrost grows on its back as hexagonal ice facets; the pup has only wing buds, the adult spreads membrane wings whose trailing edge is frozen.',
    hook: 'a ridge of hexagonal ice facets along the spine, one or two more each stage',
    inspiration: [
      'monitor lizards and crocodilian skulls (snout, jaw line, sprawl-to-upright stance)',
      'hoarfrost and rime crystals growing in hexagonal plates on cliff rock',
      'bat and pterosaur wing membranes with finger spars',
    ],
    habitats: ['frozen fjord cliffs', 'sea-ice ledges under waterfalls'],
    lore: 'Fishers read the fjord by Glaciwyrm: when its facets ring like struck glass, the ice will hold.',
    stages: {
      glacinip: {
        change: 'base: a chunky wingless pup with a big horned head, wing buds and three ice facets',
        anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
      },
      glaciclaw: {
        change: 'the wing buds open into raised membrane wings with a frost edge; longer neck and tail',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      glaciwyrm: {
        change: 'a big drake with the neck reared high, wings spread wide and five facets up to the neck',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  gravebat: {
    concept:
      'A pale tomb bat of the desert tombs whose ears glow like hollow lanterns; it grows into a spectral bat whose wings fray like old burial linen.',
    hook: 'finger-strutted wings with pale linen tatters on the trailing edge; on Graveshroud the edges tear into ragged teeth and the strips grow long',
    inspiration: [
      'tomb bats and long-eared desert bats: finger-strutted membranes, big ears',
      'linen burial wrappings, frayed and torn',
      'paper lanterns glowing from inside',
    ],
    habitats: ['Starwell tombs (underground)', 'sun-clock pillar crevices at dusk'],
    lore: 'Tomb keepers say the lights that bob in the dark halls are not lamps but the ears of a Gravebat listening for thieves.',
    stages: {
      gravebat: {
        change:
          'base: a small lilac bat with scalloped finger-strutted wings, glowing ears, a tail wisp and a few linen tatters',
        anatomy: ['wings', 'jaws', 'floating'],
      },
      graveshroud: {
        change:
          'the wings grow a fourth finger and tear into ragged teeth hung with long linen strips; a skull-pale mask with a fang appears (the new feature)',
        anatomy: ['wings', 'jaws', 'floating'],
      },
    },
  },
  halnip: {
    concept:
      'A salt-lake crab whose carapace grows salt-crystal crusts; the final carries a crusted salt-tower carapace like a small fort, its claws studded with salt cubes.',
    hook: 'a crust of white salt cubes growing on the carapace, which rises into a spire of stacked salt cubes',
    inspiration: [
      'shore and brine crabs of salt lakes (wide carapace, raised chelae, eyes on stalks)',
      'salt-pan crystal crusts and cubic halite growths',
      'salt-crust towers on dry salt lakes',
    ],
    habitats: ['Starwell salt flats and brine pools', 'crusted shores of the salt lake'],
    lore: 'Caravans read the age of a salt lake by the height of its Halkeep towers.',
    stages: {
      halnip: {
        change:
          'base: a small wide crab with a cluster of three salt cubes on its carapace and one raised claw',
        anatomy: ['claws', 'legs', 'shell'],
      },
      halkeep: {
        change:
          'the salt crust builds up into a tall spire of stacked salt cubes on the carapace, like a small fort; the heavy claws are studded with salt cubes',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  ignitad: {
    concept:
      'A hot-spring newt whose external gill frills burn like flame fronds; it sits as still as a meditator and reads minds through a pigment eye-spot on its brow.',
    hook: 'flame-frond gills fanning out on both sides of the head',
    inspiration: [
      'axolotl and its feathery external gills',
      'fire salamander legends and its spotted skin',
      'steaming mountain hot springs and still meditation',
    ],
    habitats: ['Terrace Highlands hot springs', 'Tidewater warm tide pools', 'Iron Capital boiler canals'],
    lore: 'Bathers at the high springs say an Ignaugur that closes its eyes is listening to your thoughts.',
    stages: {
      ignitad: {
        change: 'base: a small big-headed newt with three short flame frills a side and a paddle tail',
        anatomy: ['legs', 'tail', 'jaws', 'hands'],
      },
      ignisage: {
        change:
          'a longer body on taller legs; the frills grow into three long flame fronds a side; adds a dorsal crest fin',
        anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
      },
      ignaugur: {
        change:
          'a big salamander with the head raised; the fronds form a crown of gill flames and a glowing third eye-spot opens on the brow; long crested tail',
        anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
      },
      ignilorn: {
        change:
          'the drowned glacier-lake form: a pale translucent body that hovers; the fronds become long trailing watery veils, hollow glow eyes, and the hind legs and tail fade into frayed veil wisps',
        anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins', 'floating'],
      },
    },
  },
  jaspling: {
    concept:
      'A canyon drake whose hide is layered in teal and jasper-red strata like a cut canyon wall; it flares a frilled-lizard neck frill to warn, and grows great banded membrane wings. On the Starwell night battlefields it turns near-black, with crescent horns and a hooked tail.',
    hook: 'a ribbed jasper-red neck frill fanned behind the head',
    inspiration: [
      'frilled lizard: the umbrella neck frill flared in display',
      'red jasper and banded canyon strata',
      'pterosaur and bat membrane wings with finger bones',
    ],
    habitats: ['canyon walls and ledges', 'mesa tops', 'the Starwell night battlefields (Jaspernight)'],
    lore: 'Canyon guides read the cliff strata and the Jaspermaw frill the same way: red means turn back.',
    stages: {
      jaspling: {
        change:
          'base: a chubby four-legged drakelet with a half-open frill, stubby wings and small back plates',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      jaspermaw: {
        change:
          'a long raised neck with the frill flared wide, great banded membrane wings spread high, a heavy jaw',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      jaspernight: {
        change:
          'near-black hide with dark jasper bands; crouched low with wings folded like a cloak, two crescent horns and a tail ending in a raised hook',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  mindstomp: {
    concept:
      'A long-legged savanna-edge raptor that stamps its prey; a crest of quill feathers like a scribe’s pens grows behind its head, their tips glowing with ink glyphs.',
    hook: 'the crest of long black quill-pen feathers behind the head, tipped with glowing glyphs',
    inspiration: [
      'secretary bird: a terrestrial raptor on very long legs with black feathered thighs, an orange bare face, a hooked beak and a crest of long quills; it kills snakes by stamping',
      'quill pens tucked behind a scribe’s ear and the glyph inscriptions on the ruin stelae',
    ],
    habitats: ['savanna at the forest edge', 'open ruin plazas'],
    lore: 'Ruin scribes copied the glyphs a Mindquill left in the dust after a hunt; some say the stelae are its notes.',
    stages: {
      mindstomp: {
        change:
          'base: a long-legged raptor with black trousers, an orange face, a hooked beak, one leg raised to stamp and a short crest of five glyph-tipped quills',
        anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
      },
      mindquill: {
        change: 'taller, and the quill crest opens into a full fan of long glyph-tipped quills',
        anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
      },
    },
  },
  mossnip: {
    concept:
      'A small raptor of the forest floor with a curled fiddlehead fern for a crest, fern fronds on its tail, moss on its back and a big sickle toe claw; it grows into a moss-maned dragon raptor with fern-notched horns and a leaf-blade tail.',
    hook: 'a curled fiddlehead fern crest on the back of the head',
    inspiration: [
      'small sickle-clawed raptor dinosaurs: a level body, a stiff tail, a raised killing claw on the second toe',
      'tree ferns and their curled fiddlehead shoots unrolling on the rainforest floor',
      'moss and fern carpets growing over the stones of overgrown ruins',
    ],
    habitats: ['the forest floor under the canopy', 'the great sinkhole', 'overgrown ruin terraces'],
    lore: 'Where a fiddlehead pokes up through the leaf litter and blinks, step back: a Mossnip pack is waiting.',
    stages: {
      mossnip: {
        change: 'base: a small fern-crested raptor with moss on its back, tail fronds and a sickle claw',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      mosstalon: {
        change:
          'a larger dragon raptor: the moss grows into a mane, two cream horns, notched like fern stalks, sweep back and the tail fronds fuse into a leaf blade',
        anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  oakshoot: {
    concept:
      'A forest tapir whose back grows palm fronds edged with steel, like saw-grass or machete leaves: one sprig on the striped calf, a fan on the youngster, a great blade crest on the heavy final.',
    hook: 'the steel-edged frond crest on the back',
    inspiration: [
      'the lowland tapir, its striped-and-spotted calf and its short prehensile proboscis',
      'saw-grass and palm fronds with cutting edges, and the machete used to clear them',
    ],
    habitats: [
      'rainforest canopy floor',
      'mangrove river mouth',
      'overgrown ruins',
      'terraced valley thickets',
      'sky-shelf palm groves',
      'first-wilds fern plains',
    ],
    lore: 'Trailcutters follow an Oakglaive through the thicket; the path behind it is already cleared.',
    stages: {
      oakshoot: {
        change: 'base: a round calf with a cream-striped juvenile coat and one steel-edged leaf sprig',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      oakshear: {
        change:
          'head lowered mid-stride; the calf stripes fade to faint remnants and leaf-vein seams show on the flank; the sprig becomes a fan of steel-edged fronds along the spine',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      oakglaive: {
        change:
          'a heavy, low-headed tapir under a great crest of blade fronds; adds a longer prehensile proboscis that droops over the mouth with a curl at the tip (still about head length)',
        anatomy: ['legs', 'tail', 'jaws'],
      },
    },
  },
  oozeskip: {
    concept:
      'A capybara of the mud wallows with algae-olive fur: a pup that skips through the shallows, an adult that swims half-submerged with only its head held up, and a huge bull that lies in its own mud mound; the sulphur-spring branch sits upright under a crust of yellow crystals venting toxic steam.',
    hook: 'a blunt, boxy, square-ended muzzle with eyes, ears and nostrils all high on one flat top line',
    inspiration: [
      'capybaras: blunt boxy muzzle, eyes, ears and nostrils set high on the head, barrel body, webbed feet',
      'capybaras swimming with only the top of the head above water, and bulls with a dark snout scent gland',
      'wallowing beasts that cake themselves in mud; sulphur springs crusted with yellow crystal',
    ],
    habitats: [
      'mangrove river mouth mud flats',
      'sinkholes and river caves with muddy banks',
      'vine-choked aqueduct puddles in the overgrown ruins',
      'Sky-Shelf cloud-forest seeps and First Wilds marshes',
      'sulphur springs near the caldera (Oozecrust only)',
    ],
    lore: "Wading birds ride an Oozebarrow's hump all through the dry season; the bull never seems to notice them.",
    stages: {
      oozeskip: {
        change:
          'base: a round big-headed pup mid-skip through a splash, nose up, hind feet planted and forefeet tucked',
        anatomy: ['legs', 'jaws'],
      },
      oozewade: {
        change:
          'swims half-submerged: the body drops below a ripple ring, leaving only a low flat back and a raised head on a thick neck; a hind foot kicks up through the surface',
        anatomy: ['legs', 'jaws'],
      },
      oozebarrow: {
        change:
          'a huge bull lying flat in its own mud mound, legs folded forward, a towering coarse-haired shoulder hump (where wading birds perch) and a dark scent gland on the snout',
        anatomy: ['legs', 'jaws'],
      },
      oozecrust: {
        change:
          'sits upright on its haunches like a dog, lichen-grey fur, a crust of yellow sulphur crystals down its back venting curls of violet toxic steam',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  peatsnail: {
    concept:
      'A land snail whose shell is a clod of peat torn from a shattered island, with grass on top and roots hanging below; it grows into a barrow-mound with a sapling.',
    hook: 'a flat-bottomed peat-clod shell with grass tufts on top and roots dangling below',
    inspiration: [
      'land snails: a muscular foot, two eye stalks with a pair of short feelers, a coiled shell',
      'peat turves cut and stacked to dry, and grassy burial barrows',
      'clods of earth torn loose with their roots still hanging',
    ],
    habitats: ['the shattered island’s broken edges', 'damp peat banks under the meadow islands'],
    lore: 'Islanders who find a Peatbarrow asleep on a ledge leave it be: the sapling on its back is said to be the seed of the next island.',
    stages: {
      peatsnail: {
        change:
          'base: a snail carrying a domed peat clod for a shell, two grass tufts on top and roots hanging below',
        anatomy: ['shell', 'noLegs', 'roots'],
      },
      peatbarrow: {
        change:
          'the shell grows into a long barrow-mound and a sapling takes root on top, its roots showing as a lattice under the mound',
        anatomy: ['shell', 'noLegs', 'roots'],
      },
    },
  },
  plasmeda: {
    concept:
      'A sail jelly that drifts between the islands on charged air: a ringed gas float with a crested sail on top, a soft mantle with two eyes, beaded arms and zigzag charged tentacles; it grows a tall lightning-ribbed sail.',
    hook: 'a stiff deep-blue sail ribbed with lightning, set along a ringed oval float',
    inspiration: [
      'the by-the-wind sailor: a small blue float with a stiff diagonal sail that drifts with the wind',
      'siphonophores and comb jellies with beaded tentacles',
      'St Elmo’s fire and charged air before a storm',
    ],
    habitats: ['charged air currents between islands', 'the wind lifts'],
    lore: 'Gondola crews read a drift of Plasmeda like a barometer: when their sails crackle, a storm is an hour away.',
    stages: {
      plasmeda: {
        change:
          'base: a ringed oval float with a low ribbed sail along its top, a scalloped mantle with eyes beneath, a beaded arm and hanging tentacles with zigzag tips',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      plasmasail: {
        change: 'grows larger with more arms; the sail rises tall with five lightning ribs',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
    },
  },
  rimestilt: {
    concept:
      'A snow heron of the terrace paddies. It fishes in water so cold that frost grows on its plumes; each crest and back plume ends in a hexagonal frost facet.',
    hook: 'crest plumes ending in hexagonal frost facets',
    inspiration: [
      'great egret and grey heron: stilt legs, S-neck, dagger bill, black eye stripe, nuptial aigrette plumes',
      'hoarfrost crystals forming on reeds over flooded terraces',
    ],
    habitats: ['flooded rice terraces in winter', 'reed beds below the high pass'],
    lore: 'Terrace farmers flood a paddy before the first frost; when a Rimestilt stands in it, the ice is thick enough by morning.',
    stages: {
      rimestilt: {
        change: 'base: a hunched heron chick with a short S-neck, stubby crest and two frost-tipped plumes',
        anatomy: ['beak', 'wings', 'legs'],
      },
      rimeheron: {
        change:
          'stands tall on long stilts with an extended neck; three swept crescent aigrettes trail from its back',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  sandsift: {
    concept:
      'A desert snake that rears its neck in an S-curve; its tail curls into a loop, and at the final the loop becomes a star map.',
    hook: 'a raised S-curve neck; the tail curls into a loop; at the final a night-blue star stripe runs down the back',
    inspiration: [
      'sidewinder snakes and the S-shaped tracks they leave on dunes',
      'star charts that join dots into figures',
    ],
    habitats: ['dunes', 'the observatory ruins'],
    lore: 'Old maps of the desert sky were copied from the backs of sleeping Starwinders.',
    stages: {
      sandsift: {
        change: 'base: a short body on the sand, a small S-neck, two umber spots',
        anatomy: ['noLegs', 'jaws', 'tail'],
      },
      duneloop: { change: 'adds the tail loop; three spots', anatomy: ['noLegs', 'jaws', 'tail'] },
      starcoil: {
        change: 'rears tall; the spots become pale stars on a night-blue stripe along the back',
        anatomy: ['noLegs', 'jaws', 'tail'],
      },
    },
  },
  sheenink: {
    concept:
      "A harbour cuttlefish that hovers under the capital's piers and pulses rings of colour across its mantle until whatever watches it forgets to move; it grows from a tiny ringed hatchling into Sigilink, a hunter whose rings form a three-eyed sigil and whose clubbed tentacles strike from among its short arms.",
    hook: 'hypnotic chromatophore bands pulsing round the mantle about one focal eye-ring',
    inspiration: [
      'cuttlefish: hovering on an undulating fin skirt, short arms, two clubbed hunting tentacles, and colour waves pulsed through their skin in bands',
      'eyespots and hypnotic concentric rings',
    ],
    habitats: ['under the piers of the port coast', 'the flooded lower canal locks'],
    lore: 'Dock workers who stare too long at a Sigilink under the pier lose a whole tide and never remember it.',
    stages: {
      sheenink: {
        change: 'base: a little cuttlefish with an oval band round its mantle and one focal ring',
        anatomy: ['tentacles', 'noLegs', 'fins'],
      },
      swashink: {
        change: 'a mantle tilted up as it rises; a second small ring pulses near its tail',
        anatomy: ['tentacles', 'noLegs', 'fins'],
      },
      sigilink: {
        change:
          'two long clubbed hunting tentacles, one raised and one reaching; the focal ring and two small rings settle into a symmetrical sigil of three',
        anatomy: ['tentacles', 'noLegs', 'fins'],
      },
    },
  },
  threnwhelp: {
    concept:
      'A mourning ghost dragon of old battlefields: a pale-ribbed lavender drake with tattered veil wings and a tail that thins into smoke, keeping watch with lantern eyes where the fallen lie.',
    hook: 'tattered pale veil wings with teal-glowing finger bones and torn, notched hems',
    inspiration: [
      'bat and pterosaur wing membranes (finger bones, torn trailing edges)',
      'mourning veils and funeral lanterns',
      'battlefield mist at dusk and old memorial stones',
    ],
    habitats: [
      'old battlefields and memorial fields',
      'ruined forts',
      'misty moors at dusk',
      'Iron Capital war memorials',
    ],
    lore: 'On the old battlefields people leave a lamp lit on the night of remembrance; by morning a Threnwhelp has curled up beside it.',
    stages: {
      threnwhelp: {
        change:
          'base: a whelp with a big head, short neck, one raised pair of small torn wings and a wisp tail',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
      },
      threndrake: {
        change: 'rears up on a long S-curved neck with great raised veil wings; swept-back dark horns appear',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  tuskpup: {
    concept:
      'A quarry-harbour water deer: a small antlerless deer with long fang-tusks that swims well; its coat sets into granite with gold lichen spots and its tusks are stone. Inland the buck grows sturdy and plated for the quarry ledges; on the cold port coast it swims among the floes and frosts over.',
    hook: 'long curved fang-tusks from the upper jaw under a cream muzzle, longer every stage',
    inspiration: [
      'water deer: no antlers, long curved upper canine tusks, big rounded ears, reed-bed swimmers',
      'granite quarry blocks and ledges with orange crust lichen',
      'harbour ice floes in a hard winter',
    ],
    habitats: [
      'flooded quarries and their ledges',
      'harbour reed beds and breakwaters',
      'river stone banks',
      'the frozen port coast',
    ],
    lore: 'Quarry workers know a Tuskpup is near when they hear splashing in the flooded cuts: the fawns swim from ledge to ledge and sleep on the warm cut stone.',
    stages: {
      tuskpup: {
        change:
          'base: a small spotted granite fawn on pencil legs with huge rounded ears and two short stone fang-tusks',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      tuskboulder: {
        change:
          'grows into a sturdy buck braced with its fore hooves up on a rock ledge: thick neck, long curved stone tusks and angular granite plates on the shoulders (no antlers)',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      tuskfloe: {
        change:
          'swims long and low with only the back, neck and head clear, legs paddling; the coat turns blue-white, ice shards crust the back and the tusks frost over',
        anatomy: ['legs', 'tail', 'jaws'],
      },
    },
  },
  wakefoal: {
    concept:
      'The dawn horse: a small striped three-toed forest horse that grows into a tall, swift steppe horse whose standing mane glows like sunrise and whose toes shine gold.',
    hook: 'a standing sunrise-gold mane that grows from a short brush into a tall fan',
    inspiration: [
      'the earliest small forest horses with three toes, and wild steppe horses with short upright manes',
      'sunrise over open grassland',
    ],
    habitats: ['giant-tree forest edges', 'the ancient grassland'],
    lore: 'Herds of Wakemane face east at first light; herders say the sun rises because they wait for it.',
    stages: {
      wakefoal: {
        change:
          'base: a small arched-back foal with striped flanks, three dark toes per foot and a short gold brush mane',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      wakemane: {
        change:
          'grows tall and long-legged; the mane rises into a tall gold fan with a forelock, and the toes turn shining gold',
        anatomy: ['legs', 'tail', 'jaws'],
      },
    },
  },
  wetwader: {
    concept:
      'A stilt-legged wading bird of the tidal estuary mud that spears fish with a long straight bill and flares a fan of white plumes; it grows into a tall lancer with a shaggy white throat.',
    hook: 'a long, straight charcoal spear bill held level',
    inspiration: [
      'stilts, avocets and herons of tidal mudflats (long coral legs, spear-fishing)',
      'egret breeding plumes fanned in display',
      'a jousting lance held level',
    ],
    habitats: ['First Wilds tidal estuary', 'First Wilds estuary mud flats'],
    lore: 'When the tide turns, Wetlancers stand in a line across the estuary, bills level, like a row of spears waiting for the fish.',
    stages: {
      wetwader: {
        change:
          'base: a slate wading bird on coral stilts, an S neck, a long straight spear bill and a small fan of white plumes',
        anatomy: ['beak', 'wings', 'legs'],
      },
      wetlancer: {
        change:
          'grows tall; the bill lengthens into a lance and the plume fan rises higher; shaggy throat plumes appear: layered pointed white feathers hanging from the neck (the one new feature)',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  wynmote: {
    concept:
      'An eclipse moth of the primeval glacier nights: a furry moon-white moth whose wings are half day and half night, a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon; grown, the sun spot becomes an eclipse ringed by a gold corona.',
    hook: 'wings split day and night: a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon',
    inspiration: [
      'large silk moths with eye-spots and feathery antennae',
      'solar eclipses and the corona seen around the dark moon',
      'day-and-night sun and moon motifs in old almanacs',
    ],
    habitats: ['First Wilds primeval glacier, on clear nights', 'ice caves at the glacier edge'],
    lore: 'On the glacier they say a Wynclipse folding its wings is what makes the short night fall.',
    stages: {
      wynmote: {
        change:
          'base: a small, fluffy young moth with a plump furry body and a big fluffy head, gold feathery antennae, short rounded wings folded partly back (a pale sun-spotted forewing over a dark moon-spotted hindwing), thin dark legs',
        anatomy: ['wings', 'floating', 'legs'],
      },
      wynclipse: {
        change:
          'spreads broad wings fully open on both sides, the hindwings drawn out into long tails; the gold sun spot is covered by a dark disc, leaving a ring of gold corona (an eclipse)',
        anatomy: ['wings', 'floating', 'legs'],
      },
    },
  },
  zapsand: {
    concept:
      'A sandstone lizard born where lightning struck the salt flats and froze into glass along its back; it grows into a massive four-legged stone beast carrying a whole branching storm of glass.',
    hook: 'branching fulgurite glass tubes growing from a sandstone creature',
    inspiration: [
      'fulgurites: branching glass tubes left where lightning hits sand',
      'salt-flat storms and their forked bolts',
    ],
    habitats: ['the salt lake', 'storm flats'],
    lore: 'After a storm on the salt lake, the flats are dotted with new Zapsand, each where a bolt came down.',
    stages: {
      zapsand: {
        change:
          'base: a low sandstone lizard (plated back, jaw, tail, clawed legs) with one forked glass bolt',
        anatomy: ['legs', 'jaws', 'tail', 'claws'],
      },
      glasstorm: {
        change:
          'grows into a massive high-shouldered stone beast on four pillar legs (kept on all fours so it stays apart from the upright pangolin boxer); the glass branches three ways into a storm tree with a live yellow spark, and shards break out along the spine',
        anatomy: ['legs', 'jaws', 'tail', 'claws'],
      },
    },
  },
};
