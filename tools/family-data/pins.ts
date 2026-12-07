/**
 * Pinned generator inputs (T23c-arach, 2026-12-07). Art redesigns do not change stats or
 * learnsets (integrator ruling): when a redesign rewrites a family's brief, the generator keeps
 * reading the brief text and stage anatomy it was generated from, so stats, talent paths, move
 * plans, learnsets, teachable tags and the forms' anatomy tags (which gate moves) stay as they
 * were. Catalog text follows the new brief; the art keeps its own anatomy tags.
 * Family id → the brief fields the generator reads, as they were on main 5145e1c.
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
  // T23d (2026-12-07): the 32 families of the weakest-families redesign, as on main 5145e1c.
  bobspin: {
    concept:
      'A whirligig beetle of the delta ponds: a glossy domed swimmer that sees above and below the water at once with eyes split in two, and spins tight circles on short fringed paddle legs; grown, it whips up a curling whirl of water behind it.',
    hook: 'split eyes, one above and one below a ridge on the side of the head, on a glossy domed beetle',
    inspiration: [
      'whirligig beetles: glossy oval domes, eyes divided into an upper and a lower pair, short flattened paddle legs and long grasping forelegs',
      'eddies and whirlpools spun up behind a turning paddle',
    ],
    habitats: ['still delta ponds', 'mangrove pools', 'flooded catacomb cisterns'],
    lore: 'Children in the stilt towns count Bobspin circles on the cistern water to tell how long until the tide turns.',
    stages: {
      bobspin: {
        change:
          'base: a short domed whirligig on fringed paddles, reaching forward with its grasping forelegs',
        anatomy: ['legs', 'jaws', 'shell'],
      },
      bobwhirl: {
        change:
          'a longer, lower streamlined dome with wider paddles; a curling whirl of water rises behind it as it spins',
        anatomy: ['legs', 'jaws', 'shell'],
      },
    },
  },
  brimbub: {
    concept:
      'A living bubble of hot sulphur spring water: three bubbles at first, a boiling body crowned with fire when grown.',
    hook: 'a cluster of three bubbles that becomes a boiling body with a crown of fire',
    inspiration: ['bubbling sulphur hot springs with yellow crusts', 'a pot boiling over on a stove'],
    habitats: ['crater pools', 'underground springs (if the underground layer is approved)'],
    lore: 'Travellers boil eggs in the crater pools; a Brimboil decides whose eggs are done.',
    stages: {
      brimbub: {
        change: 'base: one big face bubble with two small bubbles, one flame curl, three fume bubbles',
        anatomy: ['noLegs'],
      },
      brimboil: {
        change:
          'grows into a tall egg-shaped body with the face high up, stubby arms and an open violet mouth; one three-tongued flame crowns the head',
        anatomy: ['noLegs', 'hands'],
      },
    },
  },
  cablefry: {
    concept:
      'An electric catfish of the muddy delta channels: its long barbels crackle with sparks as it feels for prey, and yellow lightning bands zigzag down its slate-teal sides.',
    hook: 'short, straight tapering barbels whose tips crackle into a yellow zigzag and spark',
    inspiration: [
      'electric catfish: a plump, finless-backed river catfish that stuns prey',
      'long sensory barbels of bottom-feeding catfish, and the stone-plated armour of suckermouth catfish in fast water',
    ],
    habitats: [
      'muddy channels under the floating markets',
      'flooded rice-grass',
      'rocky headwater rapids (Cablecrag)',
    ],
    lore: 'Floating-market cooks never net a Cablemaw: the last one lit every lantern on the barge at once.',
    stages: {
      cablefry: {
        change:
          'base: a stubby, tadpole-like fry with an oversized round head, a short body, one zigzag band and two short straight spark barbels',
        anatomy: ['fins', 'tail', 'noLegs'],
      },
      cablebarb: {
        change:
          'a longer body with three lightning bands, a lateral line, a spined pectoral fin and an adipose fin; four barbels (two chin barbels added)',
        anatomy: ['fins', 'tail', 'noLegs'],
      },
      cablemaw: {
        change:
          'a heavy catfish with a massive, blunt, flat head, a huge wide mouth line, small eyes set far forward, a long tapering tail with a long anal fin; the long barbel forks into twin sparks',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
      cablecrag: {
        change:
          'grows rows of angular stone plates and a tall spined sail fin; the mouth becomes a sucker disc for clinging in fast water; the spark barbels stay',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
    },
  },
  charlug: {
    concept:
      'A charcoal-burner hog: a sooty grey pig whose spine bristles glow like embers, growing into a tusked boar with a smouldering mane.',
    hook: 'a ridge of ember bristles along the spine, flame-tipped, longer and more numerous each stage',
    inspiration: [
      'wild boar and its stiff dorsal bristle crest',
      'charcoal kilns smouldering under turf, glowing along the seams',
      'village pigs that root through the ash of burnt fields',
    ],
    habitats: ['charcoal clearings at forest edges', 'kiln yards of stilt towns', 'burnt stubble fields'],
    lore: 'Charcoal burners leave a Charlug to sleep on a kiln overnight; by dawn the charcoal is done and the hog is warm.',
    stages: {
      charlug: {
        change: 'base: a round piglet with a big head, stubby legs and three ember bristle tufts',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      charsnout: {
        change:
          'longer legs and a long rooting snout; the ridge runs from the nape to mid-back with five flames',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      chartusk: {
        change:
          'a heavy boar with a high shoulder hump and the head carried low; adds upcurved tusks; the ridge becomes a smouldering mane over the hump',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
      croptusk: {
        change:
          'the same heavy boar build with tusks, but the ember bristles have sprouted into green rice blades and drooping grain heads, and its legs are caked in paddy mud',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
    },
  },
  chasmole: {
    concept:
      'A star-nosed mole of the wetland mud whose ring of pink nose rays reads thoughts through the soil; plum-black velvet, tiny eyes and huge pink spade hands. The seer sits up and its star opens into a halo; under the iron customs house it becomes an iron-clawed digger.',
    hook: 'the radial pink star nose with a ringed centre',
    inspiration: [
      'the star-nosed mole of wet meadows: twenty-two fleshy nose rays, outward-facing spade hands, a thick tail',
      'mandala rosettes and the concentric ripples of a stone dropped into still water',
    ],
    habitats: ['peat banks of the reed mazes', 'flooded catacomb walls', 'under the sunken customs house'],
    lore: 'Ferrymen keep a Chasmole in the bilge: its star flickers before the hull touches a hidden mudbank.',
    stages: {
      chasmole: {
        change: 'base: a plump low mole on huge spade hands with a ten-ray pink star nose',
        anatomy: ['legs', 'tail', 'claws', 'hands'],
      },
      chasmseer: {
        change:
          'sits up on its haunches with the spade hands folded before the chest; the star opens into a full symmetric halo rosette with an outer ring (new feature)',
        anatomy: ['legs', 'tail', 'claws', 'hands'],
      },
      chasmspade: {
        change:
          'a big digger braced on its hind legs with one iron spade hand raised; a riveted iron brow plate (new feature) and ochre earth mounds caked on the back',
        anatomy: ['legs', 'tail', 'claws', 'hands'],
      },
    },
  },
  conduray: {
    concept:
      'A torpedo ray of the delta shallows: a round golden disc with two kidney-shaped electric organs glowing through it, crackling with sparks.',
    hook: 'two kidney-shaped organs glowing cyan through the golden disc, zigzag-celled, with sparks leaping off',
    inspiration: [
      'torpedo (electric) rays: a round disc, kidney-shaped electric organs either side of the head, a thick finned tail',
      'the glow of a lantern barge seen through river water at night',
      'copper conduit coils in the old customs house',
    ],
    habitats: ['sandy delta shallows', 'flooded cellars of the iron capital', 'lantern-barge moorings'],
    lore: 'Barge folk say a Conduray under the moorings keeps the lanterns lit on nights the oil runs out.',
    stages: {
      conduray: {
        change: 'single form: a round golden ray with twin glowing organs and a thick finned tail',
        anatomy: ['fins', 'tail', 'floating'],
      },
    },
  },
  cuspecter: {
    concept:
      'A ghost mantis that haunts the sunken customs house: its raptorial forelegs are serrated steel blades, its leafy ragged abdomen curls up over its back and frays into wisps, and a tall pointed crest rises from its head.',
    hook: 'serrated steel-blade raptorial forelegs held folded and ready',
    inspiration: [
      'ghost mantis: a dead-leaf mantis with a tall head crest, leafy leg lobes and a ragged abdomen curled over its back',
      'old steel blades and serrated customs-house paper cutters, and drifting fog',
    ],
    habitats: ['the sunken customs house', 'foggy reed mazes at dusk', 'abandoned stilt-town lofts'],
    lore: 'Divers who search the sunken customs house say the paperwork there is still being cut, one serrated stroke at a time.',
    stages: {
      cuspecter: {
        change: 'single form: an upright ghost mantis with steel blade forelegs and a wispy curled abdomen',
        anatomy: ['legs', 'claws', 'jaws', 'wings'],
      },
    },
  },
  cymbolt: {
    concept:
      'A storm drake that roosts on the tidal lighthouse: royal-blue scales, swept horns and triangular back plates, and bat-boned wing membranes veined with forked yellow lightning; the adult rears up under wide-spread wings with long swept horns and a lightning-webbed cheek frill.',
    hook: 'bat-boned storm-grey wing membranes veined with forked yellow lightning',
    inspiration: [
      'flying lizards (gliding dragons) and the finger-boned wings of bats',
      'anvil-shaped thunderheads and forked lightning over a flat delta',
    ],
    habitats: ['the tidal lighthouse gallery', 'storm-lashed headlands', 'high open plains before a storm'],
    lore: 'Lighthouse keepers say the lamp is never lit on nights a Cymbastorm spreads its wings over the gallery, because the sky lights the sea for it.',
    stages: {
      cymbolt: {
        change:
          'base: a chubby hatchling on four clawed legs with stubby horns and two small lightning-veined wings held up',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      cymbastorm: {
        change:
          'a long-necked drake rearing on its hind legs with wide wings; neck raised and wings spread high and wide over a longer tail; adds a short webbed storm frill behind the cheeks, below longer swept horns (new feature)',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  dockpinch: {
    concept:
      'A harbour crab of the escarpment sea port with a steel-blue shell joined by riveted copper seams and one oversized crushing claw; it grows into a heavy crab whose carapace is hammered plate like a ship hull.',
    hook: 'one oversized crushing claw with a copper-banded palm',
    inspiration: [
      'shore and fiddler crabs (one oversized crusher claw, eyes on stalks, swimming paddles on the last legs)',
      'riveted iron ship hulls, copper sheathing and dockside bollards',
      'barnacles crusted on harbour pilings',
    ],
    habitats: ['the escarpment sea port below the terraces', 'harbour pilings and slipways'],
    lore: 'Port wrights say a Dockrivet once held a torn hull closed with its claw until the tide went out.',
    stages: {
      dockpinch: {
        change:
          'base: a small crab with one riveted seam, a little far claw and one big crushing claw raised',
        anatomy: ['claws', 'legs', 'shell'],
      },
      dockrivet: {
        change:
          'heavy and tall; the carapace becomes hammered hull plate with rows of rivets, and barnacle-like bolt heads stand on its back',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  drumspade: {
    concept:
      'A mole cricket of the terrace paddies: a soil-brown velvet digger with huge spade-shaped forelegs that tunnels through paddy banks and sings from its burrow; the adult carries a living turf of rice shoots on its domed shield.',
    hook: 'huge dark spade forelegs with four blunt digging teeth each, held out in front of a velvet body',
    inspiration: [
      'mole crickets, with their velvet bodies, toothed spade forelegs and burrow songs on warm paddy nights',
      'rice seedlings and the turf that grows on the earthen banks between terrace paddies',
    ],
    habitats: ['earthen banks between flooded terrace paddies', 'soft turf at the foot of terrace walls'],
    lore: 'On warm paddy nights a Drumsward sings from the bank, and the whole terrace hums with it.',
    stages: {
      drumspade: {
        change:
          'base: a squat wingless nymph, short round body, both oversized spades planted in front, a tuft of rice seedlings caught on its back',
        anatomy: ['legs', 'claws'],
      },
      drumsward: {
        change:
          'long adult: the front rears up with both spades raised in a digging stance, a domed shield grows a turf of rice shoots, folded wings trail behind like a tail between two long cerci',
        anatomy: ['legs', 'claws', 'wings', 'tail'],
      },
    },
  },
  fossipinch: {
    concept:
      'A mountain-stream rock crab whose carapace is a slab of fossil-bearing limestone, with an ammonite spiral set in its back, stone-knuckled claws and stalked eyes.',
    hook: 'the ammonite spiral set in the carapace',
    inspiration: [
      'freshwater crabs of mountain streams',
      'ammonite fossils in split limestone',
      'scree slopes and lichen-flecked boulders',
    ],
    habitats: ['terrace stream beds', 'scree under the quarries', 'fjord shingle'],
    lore: 'Quarry workers split stones on the terrace and sometimes find a Fossipinch still asleep inside.',
    stages: {
      fossipinch: {
        change:
          'base: a low slab crab on legs splayed wide and down, one ammonite outcrop on its back, claws held forward',
        anatomy: ['claws', 'legs', 'shell'],
      },
      fossiclast: {
        change:
          'stands taller on wider-splayed legs; the carapace becomes a broken boulder with stone spires and three fossil spirals; one claw grows into a huge crushing claw raised high',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  jinxnip: {
    concept:
      'A pale ghost crab of the moonlit tomb beaches: a square bone-white shell on tiptoe legs, tall black eye stalks, and cyan wisps that trail from its shell when it runs; the adult stalks on stilt legs with horned eyes and a veil of wisps.',
    hook: 'tall black eye stalks on a pale square shell that trails cyan wisps',
    inspiration: [
      'ghost crabs (pale square shells, tall eye stalks with horn-like stylets, running on tiptoe and vanishing on the sand)',
      'shed crab husks left whole on the beach, like an empty ghost of the crab',
      'will-o-the-wisp lights over the shore at night',
    ],
    habitats: [
      'moonlit salt beaches by the cliff tombs',
      'cave mouths on the shore',
      'tide-line wrack',
      'dead-wood hollows above the strand',
    ],
    lore: 'Beachcombers who follow a Jinxstilt along the tide line at night find only a row of tiptoe prints that ends in the middle of the sand.',
    stages: {
      jinxnip: {
        change:
          'base: a low, wide pale crab on splayed tiptoe legs, two small claws, tall eye stalks and two wisps',
        anatomy: ['claws', 'legs', 'shell'],
      },
      jinxstilt: {
        change:
          'rises high on long stilt legs with knees above the shell; horn stylets on the eyes, one great claw raised over its head, and a veil of three wisps',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  kizzgrub: {
    concept:
      'A heath-moor emperor-moth caterpillar whose bristle warts build static as it crawls through the heather; grown huge, it rears up like a sphinx and lightning arcs between its tufts.',
    hook: 'a leaf-green caterpillar ringed in near-black, each ring crowned with an electric-yellow spark tuft',
    inspiration: [
      'emperor moth caterpillars of northern heaths: bright green, ringed in black, each ring set with yellow warts carrying bristle tufts; the sphinx-like rearing threat pose',
      'static crackle in dry heather before a thunderstorm',
    ],
    habitats: ['heath and moor', 'pine islands'],
    lore: 'Before a storm the heath is said to crackle where Kizzbristles stand up out of the heather.',
    stages: {
      kizzgrub: {
        change: 'base: a low crawling caterpillar, head up, a row of spark-tuft warts along its back',
        anatomy: ['legs', 'jaws'],
      },
      kizzbristle: {
        change:
          'rears its front half upright like a sphinx on gripping prolegs, true legs held up in front; bigger spark tufts and lightning bolts arcing between them',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  loamsnout: {
    concept:
      'A velvet pocket gopher that churns the loam with long spade claws and carries what it digs in fur-lined cheek pouches; the pouches swell each stage and its shoulders crust over with packed earth.',
    hook: 'bulging cheek pouches packed with loam under orange incisors, larger every stage',
    inspiration: [
      'pocket gophers: external fur-lined cheek pouches, ever-growing orange incisors, long curved foreclaws, a short near-naked tail',
      'gopher mounds and the packed, layered loam of turf banks',
    ],
    habitats: ['peat meadows above the fjord', 'turf banks and grassy mounds'],
    lore: 'Peat cutters follow a Loamsnout to dry ground: it never digs where the bog is deep, and it carries the best loam home in its cheeks.',
    stages: {
      loamsnout: {
        change:
          'base: a small round pup with a big head, sitting up on its haunches, stuffing its bulging cheek pouches with its spade hands',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      loambore: {
        change:
          'a long, stretched digging pose, rump high on pushing hind feet, spade paws driven into a mound of earth, incisors and pouch at the mound',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      loamhulk: {
        change:
          'a high-shouldered bulldozer with huge elbowed shovel forelimbs and long ochre claws, head low between them and the pouches swollen with earth; adds clods and stones of packed earth caught in a shoulder ruff',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      leachmaul: {
        change:
          'long and low instead of high-shouldered: splayed shovel forelimbs, the head thrust forward with sulphur-stuffed pouches, the tail raised, and the back leached into an acid-green crust ridged with sulphur blisters and a drip',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  mantlegrip: {
    concept:
      'A colossal caldera monitor lizard that sprawls long and low with its front half reared on thick forearms to wrestle, molten rock glowing in the seams between the basalt plates of its back and flanks. It rules the dry season.',
    hook: 'molten seams glowing between low stepped basalt plates across the back and flanks',
    inspiration: [
      'monitor lizards rearing in upright ritual wrestling bouts',
      'cooling basalt lava crust with glowing cracks',
      'the stepped stone terraces of the canopy ruins',
    ],
    habitats: ['the volcanic caldera rim', 'lava tubes under the caldera', 'ash slopes above the forest'],
    lore: 'In the driest month it climbs out of the caldera and wrestles the rain away; the ruin-builders carved the same spiral on its shoulder and on the river.',
    stages: {
      mantlegrip: {
        change:
          'single legendary form: reared monitor with molten-seamed back plates, a heavy tail and grappling forearms',
        anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
      },
    },
  },
  marblenip: {
    concept:
      'A blue land crab of the ruin palms with one oversized crushing claw of marbled stone; it grows into a mossy crab whose crusher is a carved stone block.',
    hook: 'one oversize crushing claw of marbled stone, held up in front of the body',
    inspiration: [
      'coconut crab: a giant land hermit crab with a tucked abdomen, long antennae, one heavy crusher claw and a blue morph',
      'veined blue-grey marble and the cut, carved blocks of the canopy step-pyramids',
    ],
    habitats: ['ruin palm groves on the forest floor', 'collapsed pyramid steps'],
    lore: 'Palm climbers hear a Marblenip before they see it: a crack, and another nut drops open.',
    stages: {
      marblenip: {
        change:
          'base: a small blue land crab with a faceted marbled carapace, a tucked abdomen, eye stalks, long antennae and one oversize marbled crusher claw',
        anatomy: ['claws', 'legs', 'shell'],
      },
      marbleclaw: {
        change:
          'the crusher claw becomes a carved, stone-plated block with step-glyph seams; the carapace grows a stepped, mossy stone ridge',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  mazemite: {
    concept:
      'A velvet worm that shoots sticky slime nets from glands beside its head; the grown form drapes itself in lace-like threads and carries a maze pattern like the ruin floors it hunts in.',
    hook: 'the slime-net spray: two amber gland papillae beside the head, each firing a fan of shrinking sticky droplets forward and down, joined by one wavy thread into a loose net',
    inspiration: [
      'velvet worms: a soft velvety ringed body on many stubby legs, two ringed antennae, slime glands that spray a sticky net',
      'the maze and meander floor carvings of the step-pyramid ruins',
      'lace and net-making: threads that harden as they dry',
    ],
    habitats: ['wet leaf litter on the forest floor', 'river caves', 'dark corridors inside the ruins'],
    lore: 'Lost walkers in the ruin corridors follow the lace threads out; the threads only ever lead deeper.',
    stages: {
      mazemite: {
        change: 'base: a plump velvet worm spraying two slime-net jets',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      mazeweaver: {
        change:
          'longer, with a gold maze pattern along the back; a pale slime thread trails from the glands along the flank in loose lace-like sags with drips',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  nacrab: {
    concept:
      'A river crab whose carapace is a rounded, water-worn river stone with a mother-of-pearl rim and barnacle-like stone nubs; it grows a massive boulder claw, or, in the ruin-arena pools, two equal closed fighting chelae.',
    hook: 'the river-stone carapace with a mother-of-pearl rim',
    inspiration: [
      'freshwater river crabs sheltering under smooth stones',
      'polished river pebbles and the nacre inside river mussels',
      'boxer crabs that hold their claws up in a guard',
    ],
    habitats: [
      'Canopy Ruins river caves and the vine-choked aqueduct',
      'Canopy Ruins mangrove river mouth',
      'Tidewater shingle beaches',
      'Starwell oasis springs',
      'Fjord Isles stony stream mouths',
    ],
    lore: 'Fishers stack river stones to cross the shallows, and now and then one of the stones walks away.',
    stages: {
      nacrab: {
        change: 'base: a pebble crab with two small claws raised, three nubs on the back',
        anatomy: ['claws', 'legs', 'shell'],
      },
      nacrestone: {
        change: 'a domed boulder carapace with more nubs; the near claw grows into a massive boulder claw',
        anatomy: ['claws', 'legs', 'shell'],
      },
      nacrebrawl: {
        change:
          'stands high on braced legs and holds two equal closed chelae up in a guard (fixed and movable fingers shut on a notched seam), with a mottled red band grown into each palm and tan tubercles on the knuckle ridge',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  nettlepuff: {
    concept:
      'A drifting air man-of-war: a pale-blue gas float with a swept sail crest and a gentle face, trailing magenta stinging tentacles knotted with nematocyst beads.',
    hook: 'the swept blue sail crest on the float, over knotted magenta tentacles',
    inspiration: [
      'the floating colonial siphonophore with a sail-crested gas float and long stinging tentacles',
      'dandelion and kite drift on canopy updrafts',
    ],
    habitats: [
      'rainforest canopy updrafts above the emergent trees',
      'step-pyramid summits and the overgrown ruins',
      'sinkhole mouths where warm air rises',
      'mangrove river mouth and Tidewater coasts',
      'terraced valleys, Starwell skies, fjord winds, the Sky-Shelf, Iron Capital rooftops and the First Wilds',
    ],
    lore: 'Canopy children count the Nettlepuffs drifting over the ruins: many means a dry, windy week ahead.',
    stages: {
      nettlepuff: {
        change: 'base: a plump float with a small swept sail, a rear fin, a frill and three short tentacles',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      nettlesail: {
        change:
          'the sail grows into a tall ruffled, pleated crest and the tentacles into a long curtain that reaches the ground',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
    },
  },
  nivisnout: {
    concept:
      'A frost weevil that drills its long curved snout into cold sap; the frost it drinks crusts its domed wing cases with hexagonal rime crystals and icicles.',
    hook: 'the long curved snout together with the hexagonal rime crystals crusting the domed wing case',
    inspiration: [
      'long-snouted weevils (curved rostrum, elbowed clubbed antennae, domed wing cases)',
      'hoarfrost and rime ice that grows as feathery hexagonal crystals on cold surfaces',
      'icicles hanging from the eaves of old stone roofs',
    ],
    habitats: [
      'the misty upper rainforest canopy of the Canopy Ruins on cold nights',
      'cool river caves and sinkholes where cold air pools',
      'Tidewater Delta mangrove crowns',
      'Iron Capital cold stores and refrigeration yards',
      'First Wilds frost forests',
    ],
    lore: 'Where a Nivisnout feeds, the sap freezes in the bark and the tree rings like a bell when struck.',
    stages: {
      nivisnout: {
        change:
          'single (showcase form): a domed weevil on six jointed legs, a long snout curving down and forward to violet mandibles near the ground, elbowed antennae with violet clubs springing from mid-snout, four hexagonal rime crystals and three icicles',
        anatomy: ['legs', 'jaws', 'shell'],
      },
    },
  },
  palipede: {
    concept:
      'A blind cave millipede, pale as a ghost, with glowing teal pores along its side and a tail that thins into drifting wisps.',
    hook: 'a pale ringed millipede whose tail thins into ghostly wisps, with glowing teal pores along the side',
    inspiration: [
      'blind, unpigmented cave millipedes with ringed segments and many short legs',
      'bioluminescent cave life and the trailing wisps of a ghost light',
    ],
    habitats: ['flooded caves', 'root hollows under the first forests'],
    lore: 'Cave walkers follow the teal pores of a Palipede home; a Phantipede rears up to see who follows it.',
    stages: {
      palipede: {
        change: 'base: a short big-headed millipede of five rings with one wisp tail',
        anatomy: ['legs', 'jaws', 'tail'],
      },
      shroudipede: {
        change: 'longer and lower with eight rings; the tail splits into two wisps',
        anatomy: ['legs', 'jaws', 'tail'],
      },
      phantipede: {
        change:
          'ten rings; it rears its front third into a looming arch with the front legs hanging free; three wisps',
        anatomy: ['legs', 'jaws', 'tail'],
      },
    },
  },
  pebclaw: {
    concept:
      'A tidewater stone crab whose shell grows like granite: it cracks oysters with one huge crusher claw, and the adult carries a crag of rock and barnacles on its back like a small reef.',
    hook: 'one oversized crusher claw with black-tipped fingers and molar knobs, raised beside a faceted granite carapace',
    inspiration: [
      'stone crabs: one oversized black-tipped crusher claw with molar knobs, stalked eyes',
      'granite boulders and barnacle-crusted reef rock at low tide',
    ],
    habitats: ['rocky tidewater shores', 'oyster beds'],
    lore: 'Oyster farmers count the cracked shells on the rocks each morning to tell how many Pebclaw live on the bed.',
    stages: {
      pebclaw: {
        change:
          'base: a stone crab with a faceted pebble carapace, four walking legs a side, a small far claw and one oversized crusher claw',
        anatomy: ['claws', 'legs', 'shell'],
      },
      pebtor: {
        change:
          'the carapace grows a crag of stacked rock polygons crusted with barnacles, like a small reef; the crusher claw grows even larger and is held high',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  pugrill: {
    concept:
      'A skeleton shrimp of the shore beneath the Sky Shelf: a gaunt stick of a crustacean that stands upright on hooked hind legs clamped to a stone and spars with a pair of big hinged jack-knife claws held up in a guard. It grows taller and braced, then armoured and spiked, lunging off its stone with massive claw forearms.',
    hook: 'a gaunt upright stick-segmented body with big hinged jack-knife claws held up in a guard',
    inspiration: [
      'skeleton shrimp (caprellid amphipods): a thin segmented body standing upright on hooked hind legs, big grasping claws on the second segment, gill paddles on the middle segments, two pairs of antennae',
      'skeleton shrimp males that fight with their enlarged claws',
      'a boxer in a high guard, then lunging',
    ],
    habitats: [
      'tide pools on the shore beneath the shelf',
      'weed-grown stones where fallen Astra stone meets the sea',
    ],
    lore: 'Tide-pool children on the shore beneath the Sky Shelf put two Pugrill on one stone to watch them spar; the one that keeps the stone keeps its guard up for the rest of the day.',
    stages: {
      pugrill: {
        change:
          'base: a small skeleton shrimp standing upright on three hooked hind legs on a stone, five body segments, one big claw raised in front of its face',
        anatomy: ['claws', 'legs', 'shell'],
      },
      pugstrike: {
        change:
          'taller, with seven segments and three gill paddles; the hind legs brace wide across a broad stone and both claws go up, one high behind the head and one forward, in a full guard',
        anatomy: ['claws', 'legs', 'shell'],
      },
      pugmauler: {
        change:
          'crouches into a forward lunge: the body slants low towards the foe, the segments grow maroon dorsal spines and a trapezoid shoulder plate, and the claws become massive forearms',
        anatomy: ['claws', 'legs', 'shell'],
      },
    },
  },
  quobwrack: {
    concept:
      'A living bladderwrack: a holdfast that grips the rock like feet, a stipe stem for a body, forked fronds with paired air bladders for arms and crown.',
    hook: 'forked kelp-frond arms carrying paired olive-gold air bladders',
    inspiration: [
      'bladderwrack seaweed, with its forked fronds, midribs and paired air bladders',
      'kelp holdfasts gripping tide-pool rock',
      'wrack-draped figures of shoreline folk tales',
    ],
    habitats: ['kelp forests', 'Harrowhaven harbour', 'sea cliffs'],
    lore: 'After a storm, harbour children count the Quobtangles washed up on the slip, then watch them walk back into the sea.',
    stages: {
      quobwrack: {
        change:
          'base: a short stipe on a holdfast, a broad blade head crowned by two forked frond tips, two forked frond arms with bladders',
        anatomy: ['roots', 'hands'],
      },
      quobtangle: {
        change:
          'grows tall in a thick tangle of fronds draping round the stipe; adds a crown of large air-bladder floats',
        anatomy: ['roots', 'hands'],
      },
    },
  },
  sparkflue: {
    concept:
      'A forge monitor lizard that lives in the foundry flues: it gulps air into a pleated throat pouch and pumps it like a bellows to fan the banked coals along its back.',
    hook: 'a pleated ember dewlap hanging from the jaw, glowing yellow between its folds like a forge bellows',
    inspiration: [
      'monitor lizards and their inflatable throat (gular) pouches',
      'a blacksmith’s leather bellows and a banked forge fire with glowing seams',
    ],
    habitats: [
      'foundries and their flue chambers',
      'smokestack bases in the capital wards',
      'the geothermal field (hinterland)',
    ],
    lore: 'Foundry hands leave a flue cracked open at night; a Sparkflue in it keeps the forge banked till dawn.',
    stages: {
      sparkflue: {
        change:
          'base: a juvenile monitor basking belly-down on the warm flue floor, elbows and knees cocked up, head lifted on a short neck and the tail curled on the ground; a small pleated ember dewlap and a coal-scaled back',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      scorchflue: {
        change:
          'rears up in the monitor tripod stance on its hind legs and tail, clawed forelegs raised, neck high and the pouch blown up; a glowing flue vent rises on the snout (it puffs ash when it breathes) and the forked tongue flicks',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      smeltflue: {
        change:
          'heavy and hump-shouldered, head lowered to charge on thick bowed legs; the coals flare into a crest of flame scutes along the hump and the throat pouch is huge and glowing',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  sporestar: {
    concept:
      'An earthstar fungus that walks: a papery spore sac raised on its own split star rays, puffing spores from a beaked pore.',
    hook: 'a puffball sac standing on split, pointed star rays used as legs, with a beaked pore puffing spores',
    inspiration: [
      'earthstar fungi: the outer skin splits into pointed rays that bend down and lift the puffball sac off the ground',
      'puffballs releasing spore clouds when tapped, and moss cushions on forest soil',
    ],
    habitats: ['old forest floor', 'mossy banks under the first trees'],
    lore: 'Children in the First Wilds tap a Sporestar for luck; it answers with a puff of spores and walks off offended.',
    stages: {
      sporestar: {
        change: 'base: a squat sac on six short split rays, puffing a small spore cloud',
        anatomy: ['legs'],
      },
      sporegrove: {
        change:
          'more and longer rays, one lifted mid-stride; a mossy rim on the collar and soil mounds gathered at its feet; a bigger spore puff',
        anatomy: ['legs'],
      },
    },
  },
  sumpcrawl: {
    concept:
      'A sewer centipede in acid green with armoured segments, violet toxic gland bulbs on every other segment and a fringe of jointed legs; it grows into a rearing giant with dripping glands and a wide fanged head.',
    hook: 'a row of violet gland bulbs standing on alternate armoured segments of the back',
    inspiration: [
      'giant centipedes and their venom claws (forcipules) under a raised head',
      'the bulbous glands of toxic millipedes and sea slugs',
      'the sump pits and overflow grates of an industrial sewer',
    ],
    habitats: ['sewers under the capital wards', 'canal outfalls', 'flooded metro sumps'],
    lore: 'Canal workers learned to listen for the drip that follows a Sumpmaw through the dark.',
    stages: {
      sumpcrawl: {
        change:
          'base: a centipede of six armoured segments on jointed legs, a gland bulb on every other segment, one drip',
        anatomy: ['legs', 'jaws'],
      },
      sumpmaw: {
        change:
          'a huge centipede rearing its front half; the glands swell and drip; a wide head with long fanged venom claws',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  tektibun: {
    concept:
      'A small fallen-meteorite creature: a round pitted body under crust plates, glowing molten seams and a comet-tail flame. In the Iron Capital foundries it can cool into hammered meteoric iron.',
    hook: 'the comet tail streaming back and up from the round body (flame, then a long mane, or cooled into forged back fins)',
    inspiration: [
      'fallen meteorites: fusion crust, regmaglypt pits and molten seams',
      'comets and their streaming tails',
      'cut meteoric iron with its crosshatched etch pattern',
      'pangolin and armadillo hide plates (as crust)',
    ],
    habitats: [
      'impact craters on the Sky Shelf',
      'foundry yards of the Iron Capital',
      'night beaches',
      'First Wilds clearings',
    ],
    lore: 'Foundry workers say a Tektibun that rolls into the quench trough comes out as iron and never burns again.',
    stages: {
      tektibun: {
        change:
          'base: a round pitted crust ball with glowing seams, stubby clawed feet and a comet-tail flame',
        anatomy: ['legs', 'claws', 'tail'],
      },
      tektiflare: {
        change:
          'stands upright on strong hind legs; the crust plates lift apart over molten seams and the flame streams into a long comet mane',
        anatomy: ['legs', 'claws', 'tail'],
      },
      tektiforge: {
        change:
          'Iron Capital regional branch: cools into hammered meteoric iron with a crosshatched etch and a heavy brow plate; the tail flame sets into low forged back fins and an iron tail stub',
        anatomy: ['legs', 'claws', 'tail'],
      },
    },
  },
  ulubell: {
    concept:
      'A sky jelly that drifts through the shattered island ruins: a frosted lavender bell with ringed eyes and glowing ring organs inside, ruffled oral arms and tentacles that taper into ghostly wisps.',
    hook: 'a frosted bell with rose eye-rings, trailing tentacles that curl into wisps',
    inspiration: [
      'moon jellies and their four ring-shaped organs seen through the bell',
      'frosted glass bells and lanterns left in ruined towers',
      'drifting will-o-the-wisp lights',
      'upside-down jellies that settle bell-down on the bottom and raise their frilled oral arms upward',
    ],
    habitats: [
      'Sky Shelf shattered island ruins',
      'Iron Capital old bell towers',
      'First Wilds misty hollows',
    ],
    lore: 'In the ruin towers an Ulubell answers a struck bell with a ring of light; the old keepers said it hears the thoughts of the lost.',
    stages: {
      ulubell: {
        change:
          'base: a round upright bell with eight rim lobes, two ruffled oral arms and four tentacles hanging in curled wisps',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      ulushroud: {
        change:
          'leans forward into a drift; the bell grows tall and its rim lobes lengthen into a hanging shroud veil; the tentacles stream far behind in long wisps',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      ulucairn: {
        change:
          'turns upside down and settles on the soil: the bell flattens into a wide pad on the ground with its rim lobes pressed out like gripping feet; the oral arms rise upward as wavy lavender fronds with frost frills, curling tips and pebbles caught in them (a ground-dwelling, upward-reaching silhouette)',
        anatomy: ['tentacles', 'noLegs', 'roots'],
      },
    },
  },
  vigilpod: {
    concept:
      'A living-fossil horseshoe crab that reads the stars: its smooth domed shell is dotted like a star map, and when it grows the dots join into a glowing constellation and its tail spine streams like a comet.',
    hook: 'a smooth domed horseshoe shell dotted like a star map, trailing a long raised tail spine',
    inspiration: [
      'horseshoe crabs (the domed horseshoe shell, hinged abdomen with side spines, long tail spine, compound eyes)',
      'star charts and constellation lines',
      'comets and their glowing tails',
    ],
    habitats: ['First Wilds tidal estuary beaches on clear nights', 'the mud flats below the fossil cliffs'],
    lore: 'On the night before a great storm, every Vigilpod on the estuary turns its tail spine the same way.',
    stages: {
      vigilpod: {
        change:
          'base: a low horseshoe dome with a few star dots, small pincers, jointed legs and a raised tail spine',
        anatomy: ['claws', 'legs', 'shell', 'tail'],
      },
      vigilstar: {
        change:
          'its tail spine streams a pale gold comet glow and the star dots on its dome join into a constellation; the dome grows high and its dots join into a constellation with a violet star',
        anatomy: ['claws', 'legs', 'shell', 'tail'],
      },
    },
  },
  voltmite: {
    concept:
      'A giant primordial swamp millipede: a flat, many-legged body of overlapping plates whose side lobes are edged in acid yellow; its antennae crackle with static, and it grows into a swamp giant with spark spines down its back.',
    hook: 'crackling beaded antennae tipped with forked sparks, over a flat body of plates edged in acid yellow',
    inspiration: [
      'the giant ancient swamp millipede of the coal forests (flat, wide plates with side lobes)',
      'living millipedes and centipedes (beaded antennae, venom claws)',
      'static discharge crackling over wet swamp gas',
    ],
    habitats: ['First Wilds tidal estuary swamps', 'the giant-tree forest floor'],
    lore: 'Swamp walkers say the marsh lights are only Voltmites flicking their antennae; nobody has ever proved them wrong.',
    stages: {
      voltmite: {
        change:
          'base: a short, low millipede of five flat-topped plates with sharp side spines, thin legs paired under each plate, a hard dark head with forward mandibles and crackling antennae',
        anatomy: ['legs', 'jaws'],
      },
      voltcrawl: {
        change:
          'its jaws sprout purple venom claws, and it grows to seven plates and raises its front on grasping legs',
        anatomy: ['legs', 'jaws'],
      },
      voltmorass: {
        change:
          'yellow spark spines rise from every other plate and the front rears up to strike; long and deep-plated, the front reared upright in an S with the head bent forward and big forked antennae',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  zoltpillar: {
    concept:
      'A stinging flannel-moth caterpillar: a long coat of acid-green hair swept into a crest and a trailing tail tuft hides violet venom spines; the dry hair builds static as it crawls, so the crest tips crackle with yellow sparks.',
    hook: 'a swept crest of acid-green hair whose tips crackle into yellow zigzag sparks',
    inspiration: [
      'flannel-moth (puss) caterpillars: a plush coat of long hair over hidden venomous spines, a swept crest and a tail tuft, stubby prolegs below',
      'static electricity in dry fur and wool: hair standing on end and sparks that snap at a touch',
    ],
    habitats: [
      'primordial caverns',
      'damp giant-tree forest floor',
      'park hedges and cellar walls of the iron capital',
    ],
    lore: 'Lanterns flicker when one crawls past, and anyone who strokes its soft coat learns twice over why they should not have.',
    stages: {
      zoltpillar: {
        change:
          'single form: a long-haired caterpillar crawling on prolegs, its swept crest standing up and crackling with sparks',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
};
