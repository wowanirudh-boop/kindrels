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
  ammorbit: {
    concept:
      'A living ammonite out of the fossil cliffs: a knob-keeled spiral shell of night indigo dotted with pale stars, and a soft cream-pink body with a hood, big eyes and a fan of tentacles that swims low over the estuary floor.',
    hook: 'a large spiral shell with a knobbed keel, ribbed whorls and pale star dots, the body peeking from its mouth',
    inspiration: [
      'ammonite fossils with ribbed whorls and a knobbed keel',
      'the living nautilus: a hooded head, large eyes and many tentacles',
      'orbit diagrams and star charts: rings circling a centre, dot clusters',
    ],
    habitats: ['tidal estuary pools below the fossil cliffs', 'flooded primordial caverns'],
    lore: 'Ammorbit shells wash out of the fossil cliffs after storms, and some of them are still alive.',
    stages: {
      ammorbit: {
        change:
          'single form: shell up and behind, the hooded head and tentacles reaching forward, swimming low',
        anatomy: ['shell', 'tentacles', 'floating'],
      },
    },
  },
  wraithcoil: {
    concept:
      'The wanderer of the fossil cliffs: the ghost of an ancient coiled-shell cephalopod, a great ribbed spiral shell in pale spectral lilac with a dusky glow at its heart, a hooded mantle over one glowing eye, and many trailing tentacles that fade into wisps as it drifts above the ground.',
    hook: 'a great ribbed spiral (ammonite) shell with inner whorls and a dusky glow at the navel',
    inspiration: [
      'ammonites, the spiral-shelled cephalopods of the deep past whose fossils fill sea cliffs',
      'the living nautilus, with its leathery hood and many arms',
      'will-o-the-wisp lights drifting over old ground at night',
    ],
    habitats: ['First Wilds fossil cliffs at night', 'primordial caverns (fossil galleries)'],
    lore: 'Fossil hunters on the cliffs leave the best spirals where they lie: the Wraithcoil comes back at night to look for its shell.',
    stages: {
      wraithcoil: {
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
  chandlewisp: {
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
      chandlewisp: {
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
  croakbrawl: {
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
    lore: 'Barge hands settle disputes by whose Croakbrawl blinks first; nobody touches the loser’s shoulders for a day.',
    stages: {
      croakbrawl: {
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
  oastchick: {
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
      'caldera lava tubes',
      'mangrove river mouth',
      'coastal scrub (tidewater)',
      'high meadows (sky-shelf)',
      'old-growth forest (first-wilds)',
    ],
    lore: 'Ruin villagers bank their cooking fires with a coal an Oastcrown has shed from its casque.',
    stages: {
      oastchick: {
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
  muckpad: {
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
      muckpad: {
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
};
