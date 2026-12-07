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
};
