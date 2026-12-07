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
    lore: 'Fishers in the stilt towns tap the water with a reed to call a Brookripple, then follow its ripples to the fish.',
    stages: {
      brookskip: {
        change: 'base: a big-headed spiderling on eight fringed legs, each foot dimpling the water',
        anatomy: ['legs', 'jaws'],
      },
      brookripple: {
        change:
          'a longer abdomen, smaller head and higher-arched legs; the foot dimples widen into a ring of ripples it drums around itself',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  cowlwhip: {
    concept:
      'A raft-fishing spider of the mangrove pools: a hooded front body, hooked fangs and pale crescent markings on a near-black back.',
    hook: 'a hooded front body: the carapace arches forward over the eyes like a cowl with a pale crescent rim',
    inspiration: [
      'raft and fishing spiders that sit on the water film and sense ripples with their legs',
      'a monk’s hooded cowl drawn forward over the face',
      'the thin crescent of a new moon over dark water',
    ],
    habitats: ['mangrove pools', 'still water under stilt towns'],
    lore: 'Barge children say a Cowlwhip under the pier counts every footstep; by the hundredth it knows you.',
    stages: {
      cowlwhip: {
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
      riftlasso: {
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
  sablepinch: {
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
      sablepinch: {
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
      voidcradle: {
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
  // T23c-franchise families (briefs as on main 5145e1c).
  nectwade: {
    concept:
      'A blue tree frog that keeps a bromeliad tank on its back: a rosette of leaves cupping rainwater, droplets and, later, tadpoles.',
    hook: 'a bromeliad leaf cup on the back, brimming with water',
    inspiration: [
      'canopy tree frogs that raise their tadpoles in the water held by bromeliad leaf rosettes',
      'tank bromeliads: stiff leaves overlapping into a vase that brims with rainwater',
    ],
    habitats: ['rainforest canopy', 'vine-choked aqueduct', 'overgrown ruins'],
    lore: 'Canopy travellers drink from a sleeping Nectopond’s back; it does not mind, so long as they leave the tadpoles.',
    stages: {
      nectwade: {
        change: 'base: a sitting tree frog with a small five-leaf rosette cup and one droplet on its back',
        anatomy: ['legs', 'jaws'],
      },
      nectopond: {
        change:
          'a heavy, low crouching frog whose whole back is the rosette; the tank brims over in a spilling stream and holds tadpoles',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  noctkit: {
    concept:
      'A black jungle cat whose rosettes glow electric yellow in the dark; the cub grows into a sleek night jaguar with crackling rosette rings, a static-charged ruff along the nape and a long ringed tail.',
    hook: 'glowing electric-yellow rosettes on the dark coat',
    inspiration: [
      'black jaguars, whose rosettes still show faintly through the dark coat',
      'bioluminescent fungus rings on the rainforest floor at night',
      'static electricity raising fur',
    ],
    habitats: [
      'Canopy Ruins rainforest canopy and overgrown ruins',
      'Canopy Ruins vine-choked aqueduct',
      'First Wilds night forest',
    ],
    lore: 'Ruin guides count rosettes in the dark: the more they see, the closer the Noctvolt is.',
    stages: {
      noctkit: {
        change: 'base: a big-headed cub with oversized paws, a few glowing rosettes and a curled-up tail',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      noctvolt: {
        change:
          'a long low prowling jaguar with rosette rings all along the flank and a long ringed tail; adds a static-charged ruff of spiky fur along the nape',
        anatomy: ['legs', 'tail', 'jaws'],
      },
    },
  },
  nocivet: {
    concept:
      'A night-canopy genet whose pale flank spots wax into crescent moons; its ringed tail coils into a full moon at the last stage.',
    hook: 'a long pale-ringed tail that rises in a hook and finally coils into a full moon-circle',
    inspiration: [
      'genets and civets: long low body, pointed snout, tall ears, long banded tail',
      'moon phases: a spot, a crescent, a full circle',
    ],
    habitats: ['night canopy branches', 'hollow trunks'],
    lore: 'Canopy folk count the crescents on a Shadivet to tell its age, one per moon it has hunted under.',
    stages: {
      nocivet: {
        change: 'base: a big-eared genet kitten with pale spots and a ringed tail curling up',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      shadivet: {
        change:
          'long, low stalking body with a pointed snout; the spots become gold crescents; longer tail hook',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      umbrivet: {
        change:
          'stands tall with the head raised; adds a lilac-tipped dorsal mane; the gold-ringed tail coils into a circle',
        anatomy: ['legs', 'tail', 'jaws'],
      },
    },
  },
  rheokit: {
    concept:
      'A storm drake that grows copper lightning-rod horns and a tail ringed like a stack of capacitors; it calls lightning down onto the gondola masts and stores it in its tail. A forge-hearted branch keeps the heat instead of the charge.',
    hook: 'copper lightning-rod horns with ball tips, and copper capacitor rings on the tail',
    inspiration: [
      'winged four-legged dragons and their long necks',
      'lightning rods with ball finials, and ringed ceramic insulators and capacitors',
      'a blacksmith forge and glowing ember metal (branch)',
    ],
    habitats: ['storm ledges above the gondola masts', 'thundercloud islands', 'sea cliffs in storm season'],
    lore: 'Gondola masts on the stormy side of Sky Shelf are capped with copper balls, so that the Rheostorms perch there instead of on the cabins.',
    stages: {
      rheokit: {
        change:
          'base: a big-headed hatchling sitting on its haunches, stub wings, two short copper horn nubs and one ring on a curled tail with a spark',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      rheowyrm: {
        change:
          'stands on all fours with the neck reaching forward and the wings half raised; the horns grow into rods with ball tips and the tail carries two rings',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      rheostorm: {
        change:
          'rears up on its hind legs with wings spread high; tall rod horns spark at the tips and three rings charge the tail',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
      rheoblaze: {
        change:
          'branch: prowls low with its head forward and its wings folded high; the copper horns turn red-hot ember hooks and the tail rings glow like forge iron',
        anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      },
    },
  },
  cogwhorl: {
    concept:
      'A calm nautilus of the delta mouth whose rose shell grows brass cog-teeth along its keel; it drifts in the flooded catacombs reading the tides, and the ring-marked whorls of its shell glow when it thinks.',
    hook: 'a coiled rose shell whose brass keel nubs grow into a ring of cog-teeth',
    inspiration: [
      'chambered nautilus: hood, pinhole eyes, a beard of many short tentacles, a tiger-striped coiled shell',
      'fossil ammonites weathering out of desert dunes, and brass gear wheels and orreries',
    ],
    habitats: ['flooded catacombs', 'deep channels at the delta mouth', 'the dune belt (as fossil shells)'],
    lore: 'Catacomb keepers say a Cogsage can tell the next flood tide by the turning of its halo.',
    stages: {
      cogwhorl: {
        change:
          'base: a small plain-edged shell with only three brass nubs; the big-eyed head and the tentacle beard are larger than the shell',
        anatomy: ['shell', 'tentacles'],
      },
      cogchamber: {
        change:
          'the shell outgrows the head and gains a full row of brass cog-teeth, with wavy ammonite suture lines across the whorl; the hood spreads wider',
        anatomy: ['shell', 'tentacles'],
      },
      cogsage: {
        change:
          'a symmetric plum halo ring set with six pale beads stands behind the shell; long tentacles rise in a calm, poised fan',
        anatomy: ['shell', 'tentacles'],
      },
    },
  },
  crinoplume: {
    concept:
      'A living ammonite out of the fossil cliffs: a knob-keeled spiral shell of night indigo dotted with pale stars, and a soft cream-pink body with a hood, big eyes and a fan of tentacles that swims low over the estuary floor.',
    hook: 'a large spiral shell with a knobbed keel, ribbed whorls and pale star dots, the body peeking from its mouth',
    inspiration: [
      'ammonite fossils with ribbed whorls and a knobbed keel',
      'the living nautilus: a hooded head, large eyes and many tentacles',
      'orbit diagrams and star charts: rings circling a centre, dot clusters',
    ],
    habitats: ['tidal estuary pools below the fossil cliffs', 'flooded primordial caverns'],
    lore: 'Crinoplume shells wash out of the fossil cliffs after storms, and some of them are still alive.',
    stages: {
      crinoplume: {
        change:
          'single form: shell up and behind, the hooded head and tentacles reaching forward, swimming low',
        anatomy: ['shell', 'tentacles', 'floating'],
      },
    },
  },
  conewraith: {
    concept:
      'The wanderer of the fossil cliffs: the ghost of an ancient coiled-shell cephalopod, a great ribbed spiral shell in pale spectral lilac with a dusky glow at its heart, a hooded mantle over one glowing eye, and many trailing tentacles that fade into wisps as it drifts above the ground.',
    hook: 'a great ribbed spiral (ammonite) shell with inner whorls and a dusky glow at the navel',
    inspiration: [
      'ammonites, the spiral-shelled cephalopods of the deep past whose fossils fill sea cliffs',
      'the living nautilus, with its leathery hood and many arms',
      'will-o-the-wisp lights drifting over old ground at night',
    ],
    habitats: ['First Wilds fossil cliffs at night', 'primordial caverns (fossil galleries)'],
    lore: 'Fossil hunters on the cliffs leave the best spirals where they lie: the Conewraith comes back at night to look for its shell.',
    stages: {
      conewraith: {
        change:
          'single legendary form: a ribbed spiral shell with three inner whorls, a dusky hood over a pale head with one glowing eye, five trailing tentacles that fray into glowing wisps (hook: the shell; features: the hood and the tentacles)',
        anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
      },
    },
  },
  hoopcoil: {
    concept:
      'A glossy plum desert millipede that coils into a hoop when threatened; it grows into a long armoured marcher with keeled segment plates, or, under the Starwell night sky, into a pale glowing hoop whose keels shine like a ring of stars.',
    hook: 'the segmented body curled into a hoop',
    inspiration: [
      'desert millipedes: glossy banded segments, two pairs of legs per segment, coiling defence',
      'flat-backed millipedes with keeled side plates',
      'bioluminescent millipedes and sun-wheel ornaments',
    ],
    habitats: ['dune hollows', 'under desert scrub', 'observatory grounds at night (Hoopflare)'],
    lore: 'Children in the dunes roll pebbles at a Hoopcoil to watch it curl; old folk say a Hoopflare rolling at night is a star that lost its sky.',
    stages: {
      hoopcoil: {
        change: 'base: the rear half curled into a tight hoop, the front half walking with the head raised',
        anatomy: ['legs', 'jaws'],
      },
      hoopmarch: {
        change:
          'uncoils into a long armoured marcher with keeled side plates on every segment, the tail ending in a single curl',
        anatomy: ['legs', 'jaws'],
      },
      hoopflare: {
        change:
          'pale segments; the body closes into a full upright hoop whose keels glow gold and end in star points',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  snugcheek: {
    concept:
      'A granary dormouse: a round ball of cream fur with huge taut grain-stuffed cheek pouches, paws pressed to them, and a dense bushy cinnamon tail.',
    hook: 'huge taut cheek pouches stuffed with grain, a seam where they stretch from the face, kernels at the lip and forepaws pressed to them',
    inspiration: [
      'hazel and garden dormice curled into a ball for their long winter sleep',
      'hamsters stuffing their cheek pouches, and the grain stores of a farm granary',
    ],
    habitats: ['farm plains (granaries and barns)', 'capital wards (bakery cellars and flour mills)'],
    lore: 'A miller who finds a Stashcheek asleep in the loft is said to lose no grain that winter.',
    stages: {
      snugcheek: {
        change:
          'base: a ball of fur with one huge taut cheek pouch, forepaws pressed to it, and a bushy tail raised behind',
        anatomy: ['legs', 'tail', 'jaws', 'hands'],
      },
      stashcheek: {
        change:
          'sits up pear-shaped; both cheeks bulge past the face, and the tail grows as long as the body and wraps round its feet like a blanket',
        anatomy: ['legs', 'tail', 'jaws', 'hands'],
      },
    },
  },
  whambud: {
    concept:
      'A dome-headed dinosaur of the ancient grassland that settles every argument by head-butting: a small biped with a thick bony dome that grows into a charging bruiser with a spiked, ringed dome.',
    hook: 'a thick domed skull on a bright-orange biped, its crown bare cream bone with growth rings',
    inspiration: [
      'thick-skulled dome-headed dinosaurs (bony dome and rim knobs)',
      'rams and musk oxen butting heads in the rut',
      'boxers and wrestlers squaring up',
    ],
    habitats: ['First Wilds ancient grassland', 'First Wilds fossil cliffs (foot of the cliffs)'],
    lore: 'Whamdomes butt heads on the grassland at dawn; the sound carries to the fossil cliffs, where the old rings in their domes are read like tree rings.',
    stages: {
      whambud: {
        change:
          'base: a small upright biped with a big head under a thick domed skull with a cream bone crown and rim knobs, a short tail and small arms',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      whamdome: {
        change:
          'grows heavy and charges head-down; the dome grows growth rings and a crown of bone spikes (the one new feature)',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  chimarrow: {
    concept:
      'A nodding ghost-pipe mushroom bud of the flooded catacombs that drifts on wisps instead of roots, luring with a bead of marsh-gas flame at its cap tip.',
    hook: 'a nodding hooked cap whose lowest tip holds a floating bead of green marsh-gas flame',
    inspiration: [
      'ghost pipe, the pale waxy plant whose flower nods like a shepherd crook',
      'will-o-the-wisp marsh gas glowing over still water',
    ],
    habitats: ['flooded catacombs', 'dark reed mazes at dusk'],
    lore: 'Lantern-barge pilots steer away from green lights low on the water: they are Candlecaps, and they follow.',
    stages: {
      chimarrow: {
        change: 'single form: nodding waxy cap, root-arms, wisp stem, marsh-gas bead',
        anatomy: ['floating', 'hands'],
      },
    },
  },
  limbopus: {
    concept:
      'A pale ghost octopus that haunts a drowned church in the fjord; its suckers burn like candle flames and its mantle trails off into a wisp.',
    hook: 'amber candle-flame suckers burning along the curled arms',
    inspiration: [
      'deep-sea dumbo and glass octopuses, pale and see-through',
      'votive candles flickering in a flooded stone nave',
      'will-o-the-wisp lights over cold water',
    ],
    habitats: ['the drowned church under the fjord', 'cold, still harbour depths at night'],
    lore: 'Divers who see candlelight in the drowned nave say a Limbopus is keeping vigil for the bell that sank.',
    stages: {
      limbopus: {
        change:
          'single form: a drifting octopus with its mantle swept back into a wisp, four near arms curling and a candle flame on each sucker row',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
    },
  },
  spurbrawl: {
    concept:
      'An upright cane-toad wrestler of the lantern-barge docks: a squat warty olive body on bent webbed legs, huge wedge forearms ending in knuckled fists, a wide jaw, and swollen violet poison glands behind the eyes and on the shoulders that bead with venom when it squares up.',
    hook: 'huge wedge forearms ending in knuckled fists, with swollen violet venom glands behind the eyes',
    inspiration: [
      'the cane toad: warty olive hide, bony brow ridges and big parotoid venom glands behind the eyes',
      'dockside wrestlers and stevedores with heavy forearms and a low, wide stance',
    ],
    habitats: [
      'the floating lantern-barge market',
      'dock pilings and mooring posts',
      'canal locks of the iron capital',
    ],
    lore: 'Barge hands settle disputes by whose Spurbrawl blinks first; nobody touches the loser’s shoulders for a day.',
    stages: {
      spurbrawl: {
        change:
          'single stage: a squat upright toad in a wrestler’s stance, one fist forward and one raised in guard',
        anatomy: ['hands', 'legs', 'jaws'],
      },
    },
  },
  jadebud: {
    concept:
      'A moonlit leaf katydid of the night dunes: a jade nymph that crouches on huge spined jumping legs, grows leaf wings whose veins glow gold, and finally rears up to fan its wings open like a bloom, flashing glowing eyespots; in the salt wind it can dry into a bleached skeleton leaf that hovers.',
    hook: 'leaf wings with gold-glowing veins on a jade katydid with long antennae and spined jumping legs',
    inspiration: [
      'leaf-mimic katydids (leaf-shaped wings with a midrib and veins, long antennae, spined jumping legs, the startle display that flashes eyespots)',
      'night-blooming flowers that open once under the moon',
      'skeleton leaves (lace of bare veins) for the ghost branch',
    ],
    habitats: ['night dunes with desert shrubs', 'observatory slopes', 'dry washes'],
    lore: 'Travellers in the Starwell dunes steer by Jadefrond: on clear nights its glowing eyespots flash open in the shrubs like flowers that bloom only under the stars.',
    stages: {
      jadebud: {
        change:
          'base: a wingless nymph crouched low on huge spined jumping legs, long antennae swept back, two glowing wing buds',
        anatomy: ['legs', 'jaws'],
      },
      jadethorn: {
        change:
          'stands tall on its legs; leaf wings folded like a roof over its back, veins dotted with glowing gold',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      jadefrond: {
        change:
          'rears up on its hind legs with forelegs raised and throws both leaf wings open in a fan, flashing gold-ringed glowing eyespots',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      jadewraith: {
        change:
          'regional branch: dried into a bleached skeleton leaf; it hovers on spread lace wings whose tips fray into mint wisps, legs dangling',
        anatomy: ['legs', 'jaws', 'wings', 'floating'],
      },
    },
  },
  elmsprig: {
    concept:
      'A moss-furred wombat burrower whose back is a saddle of living turf: a sapling roots there, then a young elm, then a whole vase-crowned elm over a bark-plated rump.',
    hook: 'a tree growing from the turf saddle on its back: a sapling, a forked young elm, then a full vase-crowned elm',
    inspiration: [
      'the wombat: a stocky clawed digger whose hard rump plugs its burrow',
      'field elms and the turf banks of old hedgerows, where trees root on earthworks',
      'moss and algae growing in the coats of slow animals',
    ],
    habitats: ['ancient grassland burrows', 'giant-tree forest edges', 'hedge banks between fields'],
    lore: 'Old Elmbastions sleep so long in one place that travellers mistake them for a copse on a bank.',
    stages: {
      elmsprig: {
        change:
          'base: a round cub with a big blocky head on short legs, a small bark rump patch and a three-leaf sapling on its turf saddle',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      elmbarrow: {
        change:
          'a long, low digger with broad clawed forepaws and a flatter face; the sapling becomes a forked young elm; adds a mane of two fern fronds sweeping back from its brow',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      elmbastion: {
        change:
          'a massive hulk with deep shoulders, thick columnar legs and its heavy head held low, carrying a whole vase-crowned elm; adds the bastion: its rump grows into a furrowed bark shield that plugs burrows',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  narwee: {
    concept: 'A tusked whale whose spiral tusk freezes into a tall ice spire as it grows.',
    hook: 'a spiral tusk that becomes an ice spire',
    inspiration: ['narwhal and its spiral tusk', 'church spires and faceted ice towers on a frozen fjord'],
    habitats: ['kelp forests', 'sea caves'],
    lore: 'In hard winters a Spirewhal sleeps under the fjord ice and only its spire shows, like a lost steeple.',
    stages: {
      narwee: {
        change: 'base: a round calf, nearly all head, with a short grooved ice tusk',
        anatomy: ['fins', 'tail', 'noLegs', 'horns'],
      },
      spirewhal: {
        change: 'breaching pose with the fluke raised; the tusk becomes a tall faceted ice spire',
        anatomy: ['fins', 'tail', 'noLegs', 'horns'],
      },
    },
  },
  pagofin: {
    concept:
      'A seal of the meltwater lakes on the high cold islands: a fluffy pup whose fur frosts into hexagonal ice facets, growing into a walrus-like bull with faceted ice tusks and a frosted mane.',
    hook: 'white hexagonal frost facets on the back of an ice-blue seal, more each stage',
    inspiration: [
      'harp seal: the fluffy white pup and the dark harp-shaped saddle of the adult',
      'walrus bull: tusks, a bristled whisker pad and a heavy neck',
      'hexagonal ice crystals and frost on a lake edge',
    ],
    habitats: ['meltwater lakes on the high cold islands', 'ice shelves at the island rims'],
    lore: 'On the high cold islands, the first ice on a meltwater lake is said to be a Pagorime breathing out in its sleep.',
    stages: {
      pagofin: {
        change:
          'base: a round fluffy seal pup with huge dark eyes and a small cluster of frost facets on its shoulders',
        anatomy: ['fins', 'jaws', 'tail'],
      },
      pagofloe: {
        change:
          'a sleek seal with its chest raised; the fluff is gone and a slate harp-shaped saddle set with frost facets runs along its back',
        anatomy: ['fins', 'jaws', 'tail'],
      },
      pagorime: {
        change:
          'a heavy walrus-like bull: two long faceted ice tusks grow down from a bristled whisker pad, and the neck carries a frosted mane',
        anatomy: ['fins', 'jaws', 'tail', 'horns'],
      },
    },
  },
  oasthatch: {
    concept:
      'A flightless cassowary-like bird whose casque is a smouldering kiln coal, growing from a nub on a striped chick to a tall glowing crown.',
    hook: 'the casque: a nub, then a flame-swept ember crest, then a tall glowing kiln-coal crown',
    inspiration: [
      'cassowary: casque, hair-like plumage, bare wing quills and a dagger inner-toe claw',
      'brick kilns and drying oasts with a glowing fire mouth',
    ],
    habitats: [
      'rainforest floor under the canopy',
      'step-pyramid terraces',
      'caldera lava tubes (underground)',
      'mangrove river mouth',
      'coastal scrub (tidewater)',
      'high meadows (sky-shelf)',
      'old-growth forest (first-wilds)',
    ],
    lore: 'Ruin villagers bank their cooking fires with a coal an Oastcrown has shed from its casque.',
    stages: {
      oasthatch: {
        change: 'base: a round downy chick with charcoal stripes and a stubby casque nub',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      oastrunner: {
        change:
          'loses the stripes, stretches into a running stride with a long neck; the casque sweeps back; adds red dangling wattles',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      oastcrown: {
        change:
          'a heavy upright adult with a tall glowing casque and a dagger inner-toe claw; adds black quill plumes over the rump and flank',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      oastvolt: {
        change:
          'the same heavy adult, but the casque splits into a forked lightning-rod crest and the wattles turn crackling blue',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  squallow: {
    concept:
      'A colossal storm swallow that rides the squall line in over the port; its forked tail streamers trail behind it like sheets of rain, and a storm cloud billows round its neck.',
    hook: 'a deeply forked tail of two long streamers trailing behind, ending in rain drops',
    inspiration: [
      'barn swallow: forked tail streamers, rust throat and forehead, cream breast, glossy blue back',
      'a squall line seen from the harbour: grey rain curtains hanging below a dark cloud shelf',
      'storm petrels and swifts riding gale fronts on swept, sickle wings',
    ],
    habitats: ['the port coast and harbour cranes in a storm', 'smokestack tops above the capital wards'],
    lore: 'Dockhands tie down the cranes when a Squallow crosses the breakwater; the rain arrives a minute behind its tail.',
    stages: {
      squallow: {
        change: 'single legendary form: a banking glide on huge scimitar wings, the fork streaming behind',
        anatomy: ['beak', 'wings', 'legs'],
      },
    },
  },
  xylonip: {
    concept:
      'A wood-boring stag beetle whose mandibles grow like a deer’s antlers; in the First Wilds some young turn into an upright, dragon-plated brawler.',
    hook: 'pale antler-like mandibles, kept and grown at every stage',
    inspiration: [
      'stag beetles and their larvae boring through fallen trunks',
      'deer antlers growing a tine a year',
      'heraldic dragons with plated backs (branch only)',
    ],
    habitats: ['First Wilds giant-tree forest deadwood', 'Terrace orchard stumps'],
    lore: 'Xylostags shed their antler mandibles every spring; the old ones are hung over forest doorways for luck.',
    stages: {
      xylonip: {
        change: 'base: a big-headed young stag beetle with short forked antler mandibles',
        anatomy: ['legs', 'jaws'],
      },
      xylostag: {
        change: 'the body lengthens on tall legs and the mandibles branch into full three-tine antlers',
        anatomy: ['legs', 'jaws'],
      },
      xylodrake: {
        change:
          'stands upright on four legs and boxes with clubbed front legs; adds swept jade horns, with jade plates down its back',
        anatomy: ['legs', 'jaws', 'horns', 'hands'],
      },
    },
  },
  gristkit: {
    concept:
      'A desert ground squirrel that shades itself under its own bushy tail held up like a parasol; the grizzled tail hairs crackle with static in the dry heat, and the adult stands tall with the tail fanned right over its head as a sparking canopy.',
    hook: 'a huge bushy grizzled tail held up as a parasol, its hairs tipped with static sparks: arched up behind at stage 1, fanned over the head as a canopy at stage 2',
    inspiration: [
      'Cape ground squirrels, which flick their bushy tails over their backs as sunshades in the open desert',
      'static electricity making dry hair stand on end and crackle',
      'a parasol held up against the noon sun',
    ],
    habitats: ['savanna steppe burrows', 'the dune sea edges by the fallen star-gate'],
    lore: 'Herders say a Gristshade’s parasol hums before a dust storm, and that standing under it once will make your hair stand up all day.',
    stages: {
      gristkit: {
        change:
          'base: a squirrel sitting up on its haunches, paws at the chest, the bushy tail arched up behind like a furled parasol',
        anatomy: ['legs', 'hands', 'tail', 'claws'],
      },
      gristshade: {
        change:
          'stands tall on its hind legs with one paw raised; the tail sweeps up and over its head as a wide open canopy, spark ticks crackling along its rim',
        anatomy: ['legs', 'hands', 'tail', 'claws'],
      },
    },
  },
  dukehop: {
    concept:
      'A boxing mountain hare with woolly red-brown fur that crackles with static and big charcoal fist-paws; it spars on the terrace walls.',
    hook: 'two big charcoal fist-paws held up in a boxing guard',
    inspiration: [
      'mountain hares boxing in spring (rearing up and trading blows with the forepaws)',
      'static electricity crackling in dry winter wool',
      'old prize-fight boxing stances',
    ],
    habitats: ['grassy terrace steps', 'windy ridges above the fields'],
    lore: 'Herders say two Dukejabs boxing in the frost can light the dry grass with their sparks.',
    stages: {
      dukehop: {
        change:
          'base: a woolly leveret crouched low like a loaf on its long hind feet, ears laid back along its back, fist-paws tucked under the chin',
        anatomy: ['legs', 'jaws', 'hands'],
      },
      dukejab: {
        change:
          'rises upright onto its hind legs in a sparring stance, feet apart and ears straight up, one fist jabbing straight out; adds a woolly ruff on the chest',
        anatomy: ['legs', 'jaws', 'hands'],
      },
      dukevolt: {
        change:
          'a burly hare-boxer caught in a leaping kick: leaning back on one leg, the other foot driving forward, long ears streaming back; adds heavy shoulders and a fur crest, and its ear tips and crest throw yellow zigzag sparks',
        anatomy: ['legs', 'jaws', 'hands'],
      },
    },
  },
  twigjab: {
    concept:
      'A brawling leaf-green mantis whose grasping forelegs end in heavy hammer-heel clubs, held up in a boxer’s guard. In the Iron Capital canals it can instead grow into a flat water-scorpion ambusher that breathes through a short two-filament siphon.',
    hook: 'raptorial forelegs whose last segment swells into a green hammer club with a rust strike face and a hooked spine, held up in a guard',
    inspiration: [
      'praying mantises (raised thorax, triangular head, folded raptorial forelegs, wing covers)',
      'smashing mantis shrimp (the club-like heel of the foreleg), set on an insect',
      'boxers’ high guard and jab',
      'water scorpions (flat body, breathing siphon, raptorial forelegs, paddling legs)',
    ],
    habitats: [
      'Iron Capital rooftop gardens and canal reeds',
      'First Wilds tall grass',
      'Fjord Isles heath',
      'Starwell oasis scrub',
    ],
    lore: 'Canal workers hear a Twigjab before they see it: a sharp crack in the reeds, and a snail shell split clean in two.',
    stages: {
      twigjab: {
        change:
          'base: a wingless upright nymph with a big head, a short upturned abdomen, wing buds and two small hammer clubs up in a guard',
        anatomy: ['legs', 'claws', 'jaws', 'hands'],
      },
      twigbrawl: {
        change:
          'taller and longer, bigger clubs; adds wings, held half-raised in a threat display (cream hind wing fanned behind leaf-green covers)',
        anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
      },
      twigmaul: {
        change: 'a heavy armoured thorax of shingled plates and huge clubs; the guard drops into a crouch',
        anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
      },
      twigwader: {
        change:
          'a canal water-scorpion form: a flat leaf-shaped body, paddle-shaped middle and hind legs, a short segmented two-filament breathing siphon; the forelegs stay raptorial with small hammer clubs',
        anatomy: ['legs', 'claws', 'jaws', 'tail'],
      },
    },
  },
  muckdrift: {
    concept:
      'A slow river manatee of the flooded forest that lets a giant rimmed water lily grow on its back; the old ones carry a whole floating lily garden with a white-to-pink flower.',
    hook: 'a giant rimmed lily pad growing on its back',
    inspiration: [
      'the Amazonian manatee: a smooth grey-blue river grazer with a blunt bristly snout, paddle tail and small flippers',
      'the giant water lily: huge round floating pads with an upturned red-backed rim and a notch, and a flower that opens white and turns pink',
      'the walkway towns of the Canopy Ruins, which moor their rafts beside lily beds',
    ],
    habitats: [
      'the mangrove and reef river mouth',
      'the flooded forest under the vine-choked aqueduct',
      'river caves',
    ],
    lore: 'Boat children in the walkway towns lay their wishes on a Muckbloom’s pads; if the flower turns pink by morning the wish is kept.',
    stages: {
      muckdrift: {
        change: 'base: a young manatee carrying one rimmed lily pad on its back',
        anatomy: ['fins', 'jaws', 'tail'],
      },
      muckbloom: {
        change:
          'a heavy adult carrying a lily garden of pads, with a white-to-pink lily flower rising from it',
        anatomy: ['fins', 'jaws', 'tail'],
      },
    },
  },
  mittenfold: {
    concept:
      'A snow-white tent-making bat of the frosty summit canopy: it roosts upside down wrapped in its pale wings like a pair of mittens, and flies out on wide frosted wings led by a glowing gold nose-leaf.',
    hook: 'a snow-white bat with a glowing gold nose-leaf and gold-rimmed, icicle-tipped ears',
    inspiration: [
      'white tent-making bats: small fluffy white bats with a yellow leaf-shaped nose-leaf and yellow-rimmed ears that roost in tight groups under leaves',
      'hoarfrost on fur and icicles on eaves; knitted mittens with a thumb, like the folded wing with its thumb claw',
    ],
    habitats: ['frost-capped table-mountain summit', 'misty summit meadows by the ruin steps'],
    lore: 'Summit walkers follow the Mittenglow lights through the fog; they always fly where the path is safe.',
    stages: {
      mittenfold: {
        change:
          'base: roosts hanging upside down from its hooked feet, the body wrapped in both wings like mittens (forearm ridges and a thumb claw at each wrist), the head at the bottom with the ears pointing down and dripping icicles',
        anatomy: ['wings', 'legs', 'jaws', 'floating'],
      },
      mittenglow: {
        change:
          'turns upright and takes flight: the wings unfold into a wide frosted span with four finger bones and icicles at the finger tips, the legs hang below, and the nose-leaf grows into a tall glowing lancet between taller gold-rimmed ears',
        anatomy: ['wings', 'legs', 'jaws', 'floating'],
      },
    },
  },
  shockbarb: {
    concept:
      'A fighting fish of the Iron Capital foundry channels: a red betta that flares a dark gill beard and fins rimmed with yellow zigzags that crackle when it squares up; grown, it spreads a half-moon tail, a sail dorsal and a beard that frames its head like a mane.',
    hook: 'a dark gill beard flared behind the jutting jaw, rimmed with a yellow zigzag',
    inspiration: [
      'the betta (Siamese fighting fish): an upturned jutting jaw, a dark gill membrane it flares to threaten, and short fins on wild fighters but a huge half-moon tail on display males',
      'a boxer squaring up, and arc sparks off dockside welding',
    ],
    habitats: [
      'the warm, still outflow channels below the foundries',
      'rain barrels, cisterns and canal lock pools of the capital',
      'the brackish tideway where the canals meet the harbour',
    ],
    lore: 'Foundry hands keep a Shockbarb in a jar on the windowsill: when it flares and crackles, a stranger is coming up the stairs.',
    stages: {
      shockbarb: {
        change: 'base: a short-finned, level fighter with a round tail fan, the gill beard just flaring',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
      shockveil: {
        change:
          'full display: the tail opens into a half-moon fan, a tall sail dorsal and a long anal fin spread the outline into a D, the beard flares round the head like a mane and long ventral streamers hang below',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
    },
  },
  zastrino: {
    concept:
      'A woolly rhinoceros of the First Wilds glacier: a shaggy slate coat over a high shoulder hump, a low heavy head and a long, flat, forward-swept horn of faceted glacier ice that it sweeps through the snow to graze.',
    hook: 'a long, flat, forward-swept horn of faceted glacier ice',
    inspiration: [
      'woolly rhinoceros: long flattened front horn, small second horn, high shoulder hump, shaggy coat, short pillar legs and three-toed feet',
      'zastrugi, the wind-carved ridges of snow (the name and the swept horn)',
      'glacier ice cleaved into flat facets',
    ],
    habitats: ['primeval glacier shore', 'windswept snow steppe below the fossil cliffs'],
    lore: 'Glacier herders follow a Zastrino across the snow steppe: where its horn has swept, the grass is bare to graze.',
    stages: {
      zastrino: {
        change:
          'single form: a woolly rhinoceros standing square on four pillar legs, head low, the ice horn swept forward and up',
        anatomy: ['legs', 'jaws', 'horns', 'tail'],
      },
    },
  },
  shoalgill: {
    concept:
      "A canal sturgeon that noses through the silt under the capital's lock gates; the bony scutes along its back and flanks stand in rows like the rivets of the canal walls, and each stage grows longer and more armoured until Sterngill, a giant armoured with rows of broad bony plates like a barge hull.",
    hook: 'rows of bronze bony scutes along the back (and, later, the flanks), like rivet rows',
    inspiration: [
      'sturgeons: rows of bony scutes, a shovel snout with barbels and a shark-like upper tail lobe',
      'riveted iron canal walls, lock gates and barge hulls',
    ],
    habitats: ['the capital canals and lock basins', 'silty river mouths on the port coast'],
    lore: 'Lock keepers count the scutes of the Shoalgill they pass; a Sterngill with a full row is older than the canal.',
    stages: {
      shoalgill: {
        change:
          'base: a stubby, round-bellied fry level in the water, with a short up-tipped snout, paddle-like pectoral fins held out, fine barbels and one row of keeled scutes along the back',
        anatomy: ['fins', 'tail', 'noLegs'],
      },
      sluicegill: {
        change:
          'grows long and lean and dives nose-down to the silt: a long shovel snout trailing long barbels, the tail lobe high behind, the pectoral fins swept back like glider wings, and a second row of rivet scutes along the flank',
        anatomy: ['fins', 'tail', 'noLegs'],
      },
      sterngill: {
        change:
          'a hump-backed giant rising nose-up like a barge bow: the flank row broadens into bony plates, a belly row appears, the back scutes grow tall, broad keel-like pectoral fins spread down and the tube mouth hangs pushed out to feed',
        anatomy: ['fins', 'tail', 'noLegs'],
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
    habitats: [
      'peat banks of the reed mazes',
      'flooded catacomb walls',
      'under the sunken customs house',
      'lagoon shores',
      'wet valley meadows',
    ],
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
    habitats: [
      'the tidal lighthouse gallery',
      'storm-lashed headlands',
      'high open plains before a storm',
      'lighthouse coast',
    ],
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
  pugstilt: {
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
    lore: 'Tide-pool children on the shore beneath the Sky Shelf put two Pugstilt on one stone to watch them spar; the one that keeps the stone keeps its guard up for the rest of the day.',
    stages: {
      pugstilt: {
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
  spangbask: {
    concept:
      'An earthstar fungus that walks: a papery spore sac raised on its own split star rays, puffing spores from a beaked pore.',
    hook: 'a puffball sac standing on split, pointed star rays used as legs, with a beaked pore puffing spores',
    inspiration: [
      'earthstar fungi: the outer skin splits into pointed rays that bend down and lift the puffball sac off the ground',
      'puffballs releasing spore clouds when tapped, and moss cushions on forest soil',
    ],
    habitats: ['old forest floor', 'mossy banks under the first trees'],
    lore: 'Children in the First Wilds tap a Spangbask for luck; it answers with a puff of spores and walks off offended.',
    stages: {
      spangbask: {
        change: 'base: a squat sac on six short split rays, puffing a small spore cloud',
        anatomy: ['legs'],
      },
      spangcrest: {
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
    habitats: ['sewers under the capital wards', 'canal outfalls', 'flooded metro sumps (underground)'],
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
      'bare island peaks',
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
      ulufrond: {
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
      dingchime: {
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
    habitats: ['Starwell tombs (underground)', 'sun-clock pillar crevices at dusk', 'desert ledges'],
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
    habitats: ['savanna at the forest edge', 'open ruin plazas', 'open plains'],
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
  // Data hygiene (2026-12-07): the T23b-a families whose briefs changed after their data was
  // generated; brief fields as at each data.ts's last generation, so stats stay as committed.
  bloomote: {
    concept:
      'A moon jellyfish that drifts through the reed fog above the water; the ring of four glowing crescents seen through its bell looks like a dreaming eye and lulls whatever watches it.',
    hook: 'four glowing rose crescents in a ring seen through the lilac bell, like a dreaming eye-ring',
    inspiration: [
      'the moon jellyfish: a clear saucer bell, four horseshoe gonad rings, frilled oral arms, a fringe of fine tentacles',
      'the drifting reed fog of the delta at dawn',
    ],
    habitats: ['reed mazes in fog', 'the delta mouth at slack tide', 'Lantern Market canals at night'],
    lore: 'Reed cutters who stare too long at a Bloomjelly wake up on the bank at noon with a full basket and no memory of cutting.',
    stages: {
      bloomote: {
        change:
          'base: a broad saucer bell with two short frilled oral arms and a short fringe of tentacle stubs',
        anatomy: ['floating', 'noLegs', 'tentacles'],
      },
      bloomjelly: {
        change:
          'the bell deepens into a tall dome with a visible inner bell; adds long ruffled oral-arm curtains that trail far below it',
        anatomy: ['floating', 'noLegs', 'tentacles'],
      },
    },
  },
  bristlepig: {
    concept:
      'A delta forest pig that swims from island to island; its upper tusks grow up through the top of its snout and curl back towards its brow, and a bristly crest rises along its back.',
    hook: 'ivory tusks that grow up through the top of the snout and curl back towards the eyes',
    inspiration: [
      'the babirusa: upper tusks that pierce the snout and curl back over the face',
      'striped wild piglets and bristle-maned forest hogs',
      'mangrove islands crossed by swimming pigs at low tide',
    ],
    habitats: ['mangrove islands', 'rice-grass floodplain', 'reed mazes'],
    lore: "A Bristletusk's tusks never stop curling; the old ones are said to grow a full circle and stare through their own tusk-rings.",
    stages: {
      bristlepig: {
        change:
          'base: a round piglet with a short bristle crest and two small tusk curls just breaking through the snout',
        anatomy: ['legs', 'jaws', 'tail'],
      },
      bristletusk: {
        change:
          'a heavy humped boar; the stripes fade and the crest stands tall; the upper tusks curl right back to the brow; adds a lower tusk pair sweeping up from the jaw',
        anatomy: ['legs', 'jaws', 'tail'],
      },
    },
  },
  bullfry: {
    concept:
      'A darting delta archerfish that knocks insects off the reeds with a beam-straight jet of water: an upturned jaw, a big eye near the snout and dark bars on a silver-blue body; the final grows a humped nape, a ribbed cannon-throat pouch along the jaw and a spiny dorsal crest.',
    hook: 'a jutting upturned lower jaw like a spout, under a big eye set near the snout',
    inspiration: [
      'archerfish spitting water jets at insects on overhanging leaves',
      'harbour signal cannons and bamboo water pistols at the Lantern Market',
    ],
    habitats: ['mangrove channels under the roots', 'canals between the floating market barges'],
    lore: 'Lantern Market cooks keep a Bullarcher in the canal: no moth ever reaches the fish stall.',
    stages: {
      bullfry: {
        change:
          'base: a chubby fry with a huge eye, a small upturned spout jaw, three back bars and stubby fins',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
      bullspout: {
        change:
          'stretches into the flat-backed archer shape; long rayed dorsal and anal fins open at the rear',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
      bullarcher: {
        change:
          'a deep, hump-naped hunter: a ribbed cannon-throat pouch swells along the jaw line, and the dorsal rays harden into a tall spiny crest',
        anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      },
    },
  },
  cirrip: {
    concept:
      'A tern line of the delta winds: a fluffy wind-chick grows into a sleek black-capped tern and then a great frigate-tern that rides the storm fronts on crescent wings.',
    hook: 'a forked swallow tail whose two streamers grow longer each stage',
    inspiration: [
      'terns and their black caps, red bills and forked tails',
      'frigatebirds gliding for days on long swept wings; cirrus cloud streaks',
    ],
    habitats: ['tidal flats', 'mangrove crowns', 'storm fronts over the delta'],
    lore: 'When the Cirrogusts fly inland in a line, the delta towns tie down their barges.',
    stages: {
      cirrip: {
        change: 'base: a fluffy round chick with wing stubs, a fuzzy cap and a short forked tail',
        anatomy: ['beak', 'wings', 'legs'],
      },
      cirrotern: {
        change: 'a sleek standing tern: long folded wings crossing over long tail streamers; sharp cap',
        anatomy: ['beak', 'wings', 'legs'],
      },
      cirrogust: {
        change:
          'takes to the air: huge swept crescent wings spread in a glide; streamers twice the body length',
        anatomy: ['beak', 'wings', 'floating'],
      },
    },
  },
  delfkid: {
    concept:
      'A cliff ibex whose horns grow as ridged stone, ring upon ring of strata, and whose hooves are knapped flint; it climbs the sheer walls above the terraces.',
    hook: 'back-curving grey stone horns ringed with strata ridges, longer each stage',
    inspiration: [
      'wild mountain ibex and their ringed, back-curving horns on sheer cliffs',
      'layered sedimentary strata and knapped flint tools',
    ],
    habitats: ['cliff faces above the terraces', 'the high pass', 'scree slopes'],
    lore: 'Quarrymen read the age of a Delfcrag from its horn rings, one stratum for every winter.',
    stages: {
      delfkid: {
        change:
          'base: a leggy kid with a big head and two short ringed stone horn stubs, one forehoof raised mid-skip',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
      delfbuck: {
        change: 'a lean buck standing tall, head high; the horns grow into long arcs with more strata rings',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
      delfcrag: {
        change:
          'enormous scimitar stone horns sweeping back over the body; adds a dark chin beard; stands with its forehooves up on a crag',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
    },
  },
  dimnook: {
    concept:
      'A shaggy cellar ape of the monastery vaults: small, sly and pale-faced, it grows into a hulking hunched night guardian cloaked in its own long fur.',
    hook: 'a shaggy hood of fur swept back from the brow over the shoulders, growing into a long mantle',
    inspiration: [
      'mountain snow-ape folklore and real great apes: long arms, knuckle-walking, big flat feet',
      'monastery cellars and storerooms, lamp-lit night watches and long wool cloaks',
    ],
    habitats: ['monastery cellars and vaults', 'grain stores and caves under the terraces'],
    lore: 'Monastery cooks say a Dimnook in the cellar means the stores will last the winter; a Dimvault at the door means no thief will reach them.',
    stages: {
      dimnook: {
        change: 'base: a small crouching shaggy ape with long arms, big feet and a swept-back shaggy hood',
        anatomy: ['legs', 'hands', 'jaws'],
      },
      dimvault: {
        change:
          'hulking and hunched, knuckle-walking on big fists; the shaggy hood grows into a long mantle that sweeps to the ground',
        anatomy: ['legs', 'hands', 'jaws'],
      },
    },
  },
  dipotter: {
    concept:
      'A glacier-lake seal-otter: an otter head and tail on a sleek seal body, dense blue fur, clawed webbed forepaws; it grows a pale ice-blue blaze, then a thick ruff of wet fur.',
    hook: 'an otter head on a seal body, propped on big clawed webbed forepaws',
    inspiration: [
      'freshwater lake seals that live far from the sea',
      'river otters (round ears, broad muzzle, thick tapering tail, clawed webbed paws)',
      'milky-blue glacier lakes under the high terraces',
    ],
    habitats: ['glacier lakes', 'cold terrace reservoirs'],
    lore: 'Terrace farmers say a Dipmoraine surfacing in the reservoir means the glacier will send water all summer.',
    stages: {
      dipotter: {
        change: 'base: a small round pup with a big head and stubby webbed paws',
        anatomy: ['fins', 'jaws', 'tail', 'claws'],
      },
      diptarn: {
        change: 'a long sleek swimmer with the chest raised; adds a pale ice-blue chest blaze',
        anatomy: ['fins', 'jaws', 'tail', 'claws'],
      },
      dipmoraine: {
        change: 'big and powerful, head held high; the blaze grows into a thick ruff of wet ice-blue fur',
        anatomy: ['fins', 'jaws', 'tail', 'claws'],
      },
    },
  },
  dunlurk: {
    concept:
      'A flat crevice lizard of the dry-stone terrace walls that slips into the gaps between the stones; grown, it gulps air and puffs its body round, bracing its legs against the wall so nothing can pull it out.',
    hook: 'a wide, blunt lizard head over loose neck folds, on a flat body with splayed clawed legs',
    inspiration: [
      'the chuckwalla, a desert lizard that wedges into rock crevices by gulping air and inflating its body',
      'dry-stone terrace walls: flat stones laid in courses with staggered joints, no mortar',
      'the loose neck and flank skin folds of crevice-dwelling lizards',
    ],
    habitats: ['the gaps of dry-stone terrace walls', 'sun-warmed scree slopes below the high pass'],
    lore: 'Pull a Dunbloat from the wall and the wall comes with it; terrace farmers just build around it.',
    stages: {
      dunlurk: {
        change:
          'base: a flat, low lizard with its body pressed to the stone and its forelegs propped to raise a wide head; loose skin folds on neck and flank, splayed legs and a thick blunt tail; slate pebble scales along the back',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      dunbloat: {
        change:
          'the inflated defensive posture: the body gulped full of air into a tall dome, legs spread wide and braced, head tucked low, the tail thick and ochre-banded; the back pebbles have become flat stone plates laid in courses like a dry-stone wall',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  impkin: {
    concept:
      'A highland snow macaque youngster: hunched, long arms to the ground, short legs, a long curling tufted tail, a bare rose face and thick cream cheek fur. It adapts to wherever it grows up, and each of its six grown forms carries one new feature of that place.',
    hook: 'the long curling tail with a cream tuft and the bare rose face; each branch adds one feature of its place',
    inspiration: [
      'snow macaques bathing in hot springs',
      'mountain monasteries, mines, geodes and frost fields of the highlands',
      'boxers and night raiders of folk tales',
    ],
    habitats: ['terrace hot springs', 'Canopy Ruins treetops', 'Iron Capital rooftops and mine tips'],
    lore: 'Impkin troops raid terrace orchards; what each youngster grows into tells the farmers where the troop spent the winter.',
    stages: {
      impkin: {
        change: 'base: a hunched young macaque with a curling cream-tufted tail',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      impolith: {
        change:
          'sits upright and calm; geode crystals grow from the tail tip, with a small second cluster on one shoulder',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      impugil: {
        change: 'huge forearms with gold-lit knuckle pads; a radiant fur crest like sun rays',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      imprime: {
        change: 'frost-lichen fur in violet patches; icicle spikes along the tail; frosty cheek fur',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      impulsite: {
        change: 'magnetite plates over the shoulders with yellow spark arcs between two shoulder spikes',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      impshade: {
        change: 'sooty fur, a dark mask, long hooked claws, a lean crouch and slit eyes',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
      impcinder: {
        change: 'steaming fur; an ember-glowing crest and mane on the head and shoulders; ember cheek fur',
        anatomy: ['legs', 'tail', 'hands', 'jaws'],
      },
    },
  },
  // Art pass 2 (T23c-franchise group A): briefs as on main 3d5f9c0.
  eonfern: {
    concept:
      'A dawn-age feathered runner dinosaur whose feathers are fern fronds and whose back carries mudstone plates from the fossil cliffs; it grows from a crested chick into a heavy fern-maned stomper.',
    hook: 'a coiled fiddlehead fern crest on the crown (Eoncomet: unrolled into a comet streak)',
    inspiration: [
      'small feathered running dinosaurs and their crests',
      'tree-fern fronds and the coiled fiddlehead of a young fern',
      'layered mudstone from fossil cliffs',
    ],
    habitats: [
      'First Wilds fossil cliffs and ancient grassland',
      'Terrace Valleys fern gullies',
      'Iron Capital quarry edges',
    ],
    lore: 'Eonterran herds leave mudstone flakes on the fossil cliffs; the oldest flakes hold fern prints.',
    stages: {
      eonfern: {
        change:
          'base: a big-headed hatchling squatting upright on folded legs, its pear-shaped body tall, its short frond tail resting on the ground; two mudstone plates and a coiled fiddlehead',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      eonsprint: {
        change:
          'a level sprinter in full stride: body and stiff frond tail make one horizontal line, the near leg reaches forward while the far leg pushes off, the neck thrusts the head forward and the frond arms sweep back; three plates',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      eonterran: {
        change:
          'a front-heavy stomper: the back arches into a high hump of four large plates, the heavy-jawed head hangs low and forward under a ruff of fern fronds like a charging bull, the legs are short wide-set columns and the thick tail drags on the ground',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      eoncomet: {
        change:
          'the fiddlehead unrolls into a long comet streak swept back from the crown, echoed by a streak plume on the tail; plain feathers and pale plates',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  gaunstrike: {
    concept:
      'A colossal mantis of dry lightning that stalks the salt flats by the meteor crater; its raised forelegs end in forked lightning-rod spikes that call the storm down.',
    hook: 'raptorial forelegs raised in prayer, each spined femur ending in a forked zigzag lightning-rod tibia',
    inspiration: [
      'praying mantises: a raised prothorax, folded raptorial forelegs, a triangular head',
      'lightning rods and forked dry-lightning strikes over salt flats',
    ],
    habitats: ['the salt lake', 'the rim of the meteor crater'],
    lore: 'Dry storms over the salt lake are said to be Gaunstrike calling lightning down to the crater it fell beside.',
    stages: {
      gaunstrike: {
        change: 'single form: legendary; the meteor-crater pair of Gemcinder',
        anatomy: ['legs', 'claws', 'jaws', 'wings'],
      },
    },
  },
  cloakit: {
    concept:
      'A fog heron of the reed mazes whose legs fade into mist below the knee and whose back plumes grow into a cloak, longer each stage.',
    hook: 'a cloak of pale plumes from the nape over the back, larger each stage, its hem pointed like frayed fog',
    inspiration: [
      'grey herons and breeding egrets with long lacy back plumes',
      'river fog drifting low through reed beds at dawn',
      'a hooded travelling cloak with a ragged hem',
    ],
    habitats: ['foggy reed mazes', 'flooded paddies at dusk', 'misty pools below the terraces'],
    lore: 'Reed cutters say that when the fog lifts all at once, a Cloakwraith has just taken flight.',
    stages: {
      cloakit: {
        change:
          'base: a round downy chick with a big head, a short bill and a small plume hood over its shoulders',
        anatomy: ['beak', 'wings', 'tail', 'floating'],
      },
      cloakwade: {
        change:
          'grows a long S-neck and a dagger bill (egret build); the hood becomes a plume cloak reaching past the tail',
        anatomy: ['beak', 'wings', 'tail', 'floating'],
      },
      cloakwraith: {
        change:
          'stands tall and upright; adds two long crown plumes; the cloak hangs to the water and trails into long wisps',
        anatomy: ['beak', 'wings', 'tail', 'floating'],
      },
    },
  },
  // T23c-stages art pass 2 (2026-12-07): brief fields as on main 3d5f9c0.
  gluedrip: {
    concept:
      'A desert resin assassin bug that daubs its front legs with sticky scrub-bush resin to glue prey, then stabs it with a curved venom beak; the wingless nymph creeps low, the adult rears up on four legs with leaf-green wings and both glue-dripping forelegs raised.',
    hook: 'forelegs coated in globs of amber resin that drip, held up to snare prey',
    inspiration: [
      'resin assassin bugs, which coat their forelegs in plant resin to trap bees',
      'creosote and other resinous desert scrub, whose leaves weep sticky gum',
      'a glue brush lifted dripping from the pot',
    ],
    habitats: ['Starwell fog coast', 'resin scrub where the desert meets the sea'],
    lore: 'Scrub bees give the resin bushes a wide berth: a Gluedrip waits in the gum with its forelegs held up like a pair of sticky flowers.',
    stages: {
      gluedrip: {
        change:
          'base: a low wingless nymph with a big banded abdomen, leaf wing pads and resin-glob forelegs held out in front',
        anatomy: ['legs', 'jaws'],
      },
      gluelance: {
        change:
          'rears up steeply on four legs: a spined shoulder shield, leaf-green wings over the abdomen, and both dripping forelegs raised high',
        anatomy: ['legs', 'jaws', 'wings'],
      },
    },
  },
  gnawchick: {
    concept:
      'A desert vulture with a bare rose head and a ruff collar that turns toxic violet; the adult mantles over carrion with huge layered wings half-open.',
    hook: 'a ruff of layered downy toxic-violet feather tufts with a bone-cream inner edge ringing the base of the bare neck, small at stage 1, great at stage 2',
    inspiration: [
      'lappet-faced and king vultures: bare wattled heads, a feather ruff at the base of the neck, a heavy hooked beak',
      'poisonous desert flowers and toxin droplets on a foxglove bell',
    ],
    habitats: ['dune sea', 'the tombs and the meteor crater rim'],
    lore: 'Gizzcondors circle the crater rim after a dust storm; travellers say they eat what even the sand will not.',
    stages: {
      gnawchick: {
        change:
          'base: a downy round chick with a big bare head, a tuft of down, a small ruff and stubby wings',
        anatomy: ['beak', 'wings', 'legs', 'claws'],
      },
      gnawcondor: {
        change:
          'a large hunched vulture; adds huge layered wings held half-open; the ruff grows into a great layered feather collar; the neck lengthens',
        anatomy: ['beak', 'wings', 'legs', 'claws'],
      },
    },
  },
  gusherpup: {
    concept:
      'A geyser seal of the hot springs where the lava fields meet the fog coast: blowhole vents along its back puff steam, one more vent and a taller plume each stage.',
    hook: 'ember-rimmed blowhole vents along the back puffing steam; more vents and a taller plume each stage',
    inspiration: [
      'elephant seal bulls and their inflatable proboscis',
      'hot-spring geysers and fumarole cones on a volcanic shore',
    ],
    habitats: ['hot springs where the lava fields meet the fog coast', 'the fog coast'],
    lore: 'Fog-coast fishers read the weather from Geyserbull plumes: a straight column means a calm sea.',
    stages: {
      gusherpup: {
        change:
          'base: a plump pup lying flat on its belly, round head resting low and forward, two small steaming vents',
        anatomy: ['fins', 'jaws', 'tail'],
      },
      gushspout: {
        change:
          'sits bolt upright on long straight fore flippers with the hind flippers tucked under, muzzle up; three vents climb its back',
        anatomy: ['fins', 'jaws', 'tail'],
      },
      geyserbull: {
        change:
          'a massive bull that rears its front half high off a long heavy rear on the ground, chest shield folded; adds an inflated proboscis drooping over the open mouth that vents a tall geyser plume; four vents in all',
        anatomy: ['fins', 'jaws', 'tail'],
      },
    },
  },
  hailcub: {
    concept:
      'A ratel-like digger that eats fallen meteorites: its pale back mantle sets into pitted iron-stone plates flecked with star dots.',
    hook: 'a pale mantle of pitted, angular iron-stone plates along the back, flecked with star-gold dots',
    inspiration: [
      'honey badger (ratel): pale back mantle over a dark body, heavy digging claws, fearless temper',
      'stony-iron meteorites with pitted, thumbprinted crusts and impact craters',
    ],
    habitats: ['meteor-strewn desert flats', 'crater rims', 'scree slopes under the observatory range'],
    lore: 'Stargazers follow a Hailcrater after a meteor shower: it always reaches the fallen stone first.',
    stages: {
      hailcub: {
        change:
          'base: a big-headed cub caught digging: rump and three mantle plates high, head down between short clawed forepaws',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      hailbrawn: {
        change:
          'a low brawler stance, head lowered and forepaws splayed; the plates grow into a raised ridge of five; huge digging claws',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      hailcrater: {
        change:
          'stands tall at the shoulder on long straight forelegs under a towering hump scarred with ringed impact craters; rump and head both low',
        anatomy: ['legs', 'jaws', 'claws'],
      },
    },
  },
  hauntmite: {
    concept:
      'A pale ghost moth drawn to the observatory lamps: its wings carry big glowing eyespots and their trailing edges fray into wisps of night air.',
    hook: 'a pale furred moth with a big glowing gold eyespot on each forewing and wisp-frayed hindwings',
    inspiration: [
      'ghost moths and swift moths that dance pale at dusk',
      'eyespot moths (emperor and owl moths) and long-tailed moon moths',
      'observatory lamps and candle smoke',
    ],
    habitats: ['observatory grounds', 'lamp-lit ruins', 'night dunes'],
    lore: 'Astronomers on the Starwell range cover their lamps on eclipse nights; it is the only night the Hauntumbra come.',
    stages: {
      hauntmite: {
        change:
          'base: a round furred moth resting in the air with its wings folded back over its body like a low roof, one gold eyespot each and short wisp tails',
        anatomy: ['wings', 'floating', 'legs'],
      },
      hauntlamp: {
        change:
          'it rears upright and raises both forewings in a tall V; the eyespots grow a ring of radial star points and glow like lamps',
        anatomy: ['wings', 'floating', 'legs'],
      },
      hauntcandle: {
        change:
          'a long-winged glider: the forewings sweep straight back and the hindwings stretch into two long twisting tails trailing like candle smoke',
        anatomy: ['wings', 'floating', 'legs'],
      },
      hauntumbra: {
        change:
          'regional branch: near-black wings wrapped down round the body like a cloak, with hooked crescent tips at the hem; the lamp eyespot becomes an eclipse (a violet ring and a dark crescent over a gold disc)',
        anatomy: ['wings', 'floating', 'legs'],
      },
    },
  },
  hazepod: {
    concept:
      'A fog-coast ghost octopus that drifts inland on the sea mist and haunts the desert tombs; its arm tips thin out into curls of fog.',
    hook: 'a lavender octopus whose arm tips fray into pale curling fog wisps',
    inspiration: [
      'deep-sea dumbo and blanket octopuses (a trailing web cape between the arms)',
      'sea fog rolling inland over a desert coast at night',
      'burial shrouds in old cliff tombs',
    ],
    habitats: ['fog coast', 'cliff tombs', 'tide caves'],
    lore: 'Tomb keepers leave lamps lit on foggy nights so a Hazemantle drifting in from the coast can find its way back out.',
    stages: {
      hazepod: {
        change:
          'base: a big-eyed little octopus sitting upright, its egg-shaped mantle standing tall and its short wisp-tipped arms curled under it',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      hazereach: {
        change:
          'posture changes to a jet pose: the long mantle sweeps up and back on a diagonal, the arms stream forward below it, and one long near arm reaches ahead and up, curling into a fog-wisp hand',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
      hazemantle: {
        change:
          'it settles into a hooded drift, the mantle swept forward over the eyes; the web between the back arms grows into a long frayed cape trailing behind like a draped shroud, and a hood-like mantle brow shades the eyes; long trailing arms',
        anatomy: ['tentacles', 'noLegs', 'floating'],
      },
    },
  },
  hexember: {
    concept:
      'An ember larva of the lava fields: a flat, segmented ambusher with sickle jaws and a back of cracked coal plates that glow from within. It can pupate six ways, and every adult keeps the glowing ember spots of its coal plates.',
    hook: 'black coal plates (or coal-dark wing cases) dotted with glowing ember spots',
    inspiration: [
      'antlion and ground-beetle larvae (flat bodies, sickle jaws, ambush in loose ground)',
      'cooling lava crust: black plates with orange light in the cracks',
      'insect metamorphosis: one larva, many very different adults',
    ],
    habitats: ['Starwell lava fields and warm cinder flats', 'First Wilds volcanic scree'],
    lore: 'Lava-field children say a Hexember chooses its adult form by the first thing it sees when it climbs out of the cinders.',
    stages: {
      hexember: {
        change:
          'base: a flat segmented larva with sickle jaws, six stubby legs and coal plates with ember spots',
        anatomy: ['legs', 'jaws'],
      },
      hexhorn: {
        change:
          'a heavy rhinoceros beetle; the coal plates become dark wing cases and a curved ember-cracked horn grows',
        anatomy: ['legs', 'jaws', 'horns'],
      },
      hexglow: {
        change: 'a firefly; the rear segments become a gold lantern with radial star points',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      hexlace: {
        change: 'a lacewing (the antlion adult): a long slim abdomen and two pairs of veined lace wings',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      hexfrost: {
        change: 'a low burrowing beetle; hexagonal frost plates on the wing cases and broad digging forelegs',
        anatomy: ['legs', 'jaws', 'claws'],
      },
      hexvolt: {
        change: 'a long click beetle; zigzag-edged wing cases and long zigzag antennae tipped with sparks',
        anatomy: ['legs', 'jaws'],
      },
      hexdrake: {
        change: 'a horned dragonfly: two pairs of swept wings and triangular plates along a long abdomen',
        anatomy: ['legs', 'jaws', 'horns', 'wings'],
      },
    },
  },
  humdrom: {
    concept:
      'A dreaming camel-giraffid of the dunes whose hump is a pale orb ringed with violet circles, where it keeps its dreams; it grows into a tall seer with a double orb hump and a crowned head, or, in Starwell, into a low-crouching horned drake with a plated back and a raised spade tail.',
    hook: 'a pale orb hump ringed with concentric violet circles',
    inspiration: [
      'dromedary camel: the hump, knobbed knees, two-toed feet, a calm half-closed gaze',
      'okapi and giraffe: ossicones, a long neck, long legs',
      'ripples spreading on still water, and dream-catcher rings',
    ],
    habitats: ['the open dunes', 'oasis edges', 'the Starwell canyon rims (Humspire)'],
    lore: 'Caravans that camp beside a sleeping Humdrom wake remembering the same dream.',
    stages: {
      humdrom: {
        change:
          'base: a big-headed calf on long knobbed legs with one ringed orb hump and two ossicone knobs',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      humseer: {
        change: 'a tall upright neck, a double ringed orb hump and a symmetric three-lobed crest on the head',
        anatomy: ['legs', 'tail', 'jaws'],
      },
      humspire: {
        change:
          'it drops into a low drake crouch: legs splayed and bent, the thick neck thrust forward level with the back, two long swept horns, triangular plates along the neck and over the orb hump, and a thick tail raised in an S-curve ending in a spade',
        anatomy: ['legs', 'tail', 'jaws', 'horns'],
      },
    },
  },
  hurlbur: {
    concept:
      'A tumbleweed hedgehog: its spines are a coat of springy green-gold stems; it has a pointed snout with a dark nose, small clawed feet and rolls with the desert wind. The final rears up on its hind feet: a tall bramble cape of curling stems and hooked seed burrs down its back, clawed arms raised and a bramble whip tail.',
    hook: 'a domed coat of springy green-gold stems standing up like hedgehog spines',
    inspiration: [
      'hedgehogs (pointed snout, short legs, a domed spine coat that rolls into a ball)',
      'tumbleweeds and desert brambles that roll and scatter seed',
      'hooked seed burrs that catch on fur',
    ],
    habitats: ['Starwell dune scrub and wind gaps', 'Sky Shelf grassy ledges'],
    lore: 'After a windy night the dunes are seeded in lines: the tracks of rolling Hurlbrambles.',
    stages: {
      hurlbur: {
        change:
          'base: a small hedgehog whose spines are short springy stems with two leaf sprouts; a pointed cream snout and clawed feet',
        anatomy: ['legs', 'claws'],
      },
      hurlbramble: {
        change:
          'it rears up on two hind feet with raised clawed arms; the coat becomes a tall bramble cape of curling stems and hooked seed burrs down its back, and a bramble whip tail curls on the ground',
        anatomy: ['legs', 'claws'],
      },
    },
  },
  illumite: {
    concept:
      'A cave glow-millipede of monastery cellars: a dark indigo segmented body with a pair of glowing lantern pores on every segment; it grows into a long millipede that rears up under a halo of glowing feelers.',
    hook: 'a double row of glowing lantern pores along the segments',
    inspiration: [
      'glow-worms and firefly larvae with rows of light organs',
      'millipedes with plated segments and many short legs',
      'oil lamps set in niches along cellar walls',
    ],
    habitats: ['monastery cellars', 'ruin crypts', 'city undercrofts'],
    lore: 'Monks never light the lowest cellar: an Illumipede lives there, and its halo shows the way.',
    stages: {
      illumite: {
        change: 'base: a short millipede with six plated segments, the head raised, two glowing feelers',
        anatomy: ['legs', 'jaws'],
      },
      illumipede: {
        change:
          'longer; its front third rears up high, and a fan of glowing feelers and palps rings the head like a halo',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  inkwisp: {
    concept:
      'The ghost of a carp painted in ink wash, swimming through mountain mist: a real fish head and hand-like fins, its rear body dissolving into curling ink mist instead of a tail.',
    hook: 'the ink-mist curls where the tail should be',
    inspiration: [
      'koi and river carp: barbels, gill covers, big rounded scales',
      'ink-wash brush painting of fish and mist',
      'mist rolling over mountain terraces at dawn',
    ],
    habitats: ['misty terrace ponds', 'fog-filled valleys at dawn', 'fjord sea mist'],
    lore: 'On misty mornings the terrace ponds look empty; the carp have gone swimming in the fog.',
    stages: {
      inkwisp: {
        change: 'base: a short round carp spirit, two mist curls for a tail, a small dorsal fin',
        anatomy: ['floating', 'noLegs', 'fins'],
      },
      inkwraith: {
        change:
          'a long arched ghost carp with long barbels and flowing veil fins; the dorsal fin is a torn ink brushstroke and the mist tail winds into a big spiral',
        anatomy: ['floating', 'noLegs', 'fins'],
      },
    },
  },
  kandlit: {
    concept:
      'A heath firefly beetle under a rose-pink shield whose ringed tail is a lantern; it grows into a flier that lights the moor at dusk.',
    hook: 'a gold lantern tail with segment rings, haloed by a pale star of light',
    inspiration: [
      'firefly beetles: a shield-like pronotum hiding the head, ribbed soft wing cases and a glowing tail',
      'candle lanterns and the ringed glass of a lighthouse lamp',
    ],
    habitats: ['heath and moor', 'Beaconholm lighthouse', 'pine islands at dusk'],
    lore: 'On midsummer nights the heath above Beaconholm is lit by Kandlewings guiding the late boats in.',
    stages: {
      kandlit: {
        change: 'base: a small firefly with closed wing cases and a lantern tail',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      kandlewing: {
        change:
          'the wing cases lift and the pale flight wings fan open behind them; the lantern is larger and brighter',
        anatomy: ['legs', 'jaws', 'wings'],
      },
    },
  },
  kirkskate: {
    concept:
      'The ghost of a skate that haunts the drowned church: a pale translucent disc with a pointed snout, a thorny whip tail and wing edges that fray into wisps.',
    hook: 'a pale skate disc with a pointed snout whose wing edges fray into wisps, and a thorny whip tail',
    inspiration: [
      'thornback and common skates, with their pointed snouts, thorn rows and egg cases (mermaid purses)',
      'light through the pointed lancet windows of an old stone church',
      'drifting veils of a ghost under water',
    ],
    habitats: ['the drowned church', 'fjords', 'sea caves'],
    lore: 'When the tide is low the drowned church fills with light, and something pale glides between the pews.',
    stages: {
      kirkskate: {
        change:
          'base: a small hatchling skate with big eyes, short fraying wings and two curling egg-case tendrils still trailing behind it',
        anatomy: ['fins', 'tail', 'floating'],
      },
      kirkhaunt: {
        change:
          'the tendrils are shed and it rears upright like a spire: snout up, wing tips raised high, tattered wisps hanging like a shroud; it turns its pale underside (nostril eyes, mouth, gill slits) to the viewer, with pointed-arch patches of window light standing on the wings; its eyes glow church-candle gold',
        anatomy: ['fins', 'tail', 'floating'],
      },
    },
  },
  kolskink: {
    concept:
      'A black-sand monitor lizard whose back scales are hexagonal basalt; with age they rise into columns and, at last, a crown.',
    hook: 'hexagonal basalt scales in rows along the back',
    inspiration: [
      'desert monitor lizards and their long, low sprawl',
      'hexagonal basalt columns where lava cooled on a black-sand shore',
    ],
    habitats: ['black-sand lava desert', 'geothermal vents at Steamholt'],
    lore: 'Fishers in the black-sand coves say every column on a Kolossaur marks a century of cooling.',
    stages: {
      kolskink: {
        change: 'base: a low, smooth monitor with two rows of pale hex scales along the back',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      kolcrag: {
        change:
          'its spine scales rise into raised basalt columns, warm from the sun on the black sand; it is longer and higher on its legs',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      kolossaur: {
        change: 'massive and deep-bodied; adds a fanned crown of basalt columns around the neck',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  kuprapede: {
    concept:
      'A millipede of the old copper mine whose back rings are hammered copper plates, each edged in green verdigris.',
    hook: 'a long run of hammered copper ring plates, each with a green verdigris rim',
    inspiration: [
      'giant pill and flat-backed millipedes and their ringed tergites',
      'hand-hammered copper sheet weathered green at the seams, and ore nodules in mine spoil',
    ],
    habitats: ['the old copper mine', 'spoil heaps on the heath and moor'],
    lore: 'Miners said the old seams were found by following a Kuprapede: it only eats where the copper runs.',
    stages: {
      kuprapede: {
        change: 'base: a low millipede of seven copper rings, head raised',
        anatomy: ['legs', 'jaws'],
      },
      kuprocoil: {
        change:
          'longer, it rears its front half up from a tail coil; a crest of ore-nodule plates grows along the raised neck',
        anatomy: ['legs', 'jaws'],
      },
    },
  },
  lampip: {
    concept:
      'A firefly of the long fjord dusk: a plated glow-worm larva grows into a winged firefly, then a crowned one whose shield flares into star points.',
    hook: 'a pale star-tipped lantern at the tail end, bigger and brighter each stage',
    inspiration: [
      'firefly larvae (glow-worms) with flat overlapping back plates and a glowing tail',
      'adult fireflies: a rose-and-gold shield over the head, dark wing cases, a pale lantern abdomen',
      'star-shaped lantern panes in old harbour lamps (shape only)',
    ],
    habitats: ['meadow edges above the fjord', 'birch woods at dusk', 'harbour lanes at night'],
    lore: 'On the longest dusk of summer, fjord children count Lampcrowns over the water to guess the herring run.',
    stages: {
      lampip: {
        change:
          'base: a flat plated glow-worm larva on six short legs, a hooded dark head and a star-tipped lantern tail held up',
        anatomy: ['legs', 'jaws'],
      },
      lampbeam: {
        change:
          'stands tall as a winged firefly: dark gold-rimmed wing cases lift over a long lantern abdomen; long antennae',
        anatomy: ['legs', 'jaws', 'wings'],
      },
      lampcrown: {
        change:
          'rears up with wing cases open and veined hindwings spread; the rose shield flares into a crown of glowing star points',
        anatomy: ['legs', 'jaws', 'wings'],
      },
    },
  },
  lithgaze: {
    concept:
      'A sea-cliff lizard whose back scutes look like carved runestones; it holds a stare that seems to read the walker. In the fjord sea caves a venom-dark branch grows instead.',
    hook: 'a row of carved runestone scutes along the back, each with a round violet glyph',
    inspiration: [
      'wall lizards and spiny-backed agamas basking on sea cliffs',
      'carved runestones and standing stones on northern headlands',
    ],
    habitats: [
      'sunny sea cliffs of the fjord',
      'harbour walls of Tidewater',
      'old monument stones in the city',
    ],
    lore: 'Cliff walkers leave a pebble on a Lithglyph’s stones; it remembers every face that does.',
    stages: {
      lithgaze: {
        change:
          'base: a small sprawling cliff lizard with three carved runestone scutes, head raised in a steady stare and a curled tail',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      lithglyph: {
        change:
          'rises high on straight forelegs, the scutes grow into four tall standing stones; adds a third-eye brow stone',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
      lithmurk: {
        change:
          'drops into a low stalking crouch with elbows raised; the stones darken into hooked crescent spines and venom drips from new fangs',
        anatomy: ['legs', 'tail', 'jaws', 'claws'],
      },
    },
  },
  lomskitter: {
    concept:
      'A cliff gull of the sea stacks: a downy chick that skips along the ledges grows into a gale-riding gull, or, where the puffin turf is deep, into a burrow seer.',
    hook: 'ink-dipped crescent wingtips that cross past the tail, longer and more swept each stage',
    inspiration: [
      'kittiwakes and other small cliff gulls on fjord sea stacks (ink-dipped wingtips, black legs)',
      'burrow-nesting seabirds on turf-topped islands',
      'the layered strata of weathered sea stacks',
    ],
    habitats: ['sea-stack ledges', 'skerry colonies', 'turf-topped islands (Lomhollow)'],
    lore: 'Fishers read the weather from the stacks: when the Lomstacks bank low, a storm is a day out.',
    stages: {
      lomskitter: {
        change:
          'base: a downy round chick mid-skip on one black foot, a crown tuft, an ink ear spot and stubby ink-tipped wings',
        anatomy: ['beak', 'wings', 'legs'],
      },
      lomgale: {
        change: 'a sleek adult gull; it raises one long crescent wing into the gale, ink primaries fanned',
        anatomy: ['beak', 'wings', 'legs'],
      },
      lomstack: {
        change:
          'a great gull banking with both wings spread wide; adds a tiered neck ruff stacked like sea-stack strata',
        anatomy: ['beak', 'wings', 'legs'],
      },
      lomhollow: {
        change:
          'settles low into a flat-bottomed ground gull with an umber back and digging claws; violet circles ring its seer eyes',
        anatomy: ['beak', 'wings', 'legs', 'claws'],
      },
    },
  },
};
