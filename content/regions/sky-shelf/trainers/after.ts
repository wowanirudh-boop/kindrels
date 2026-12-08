/**
 * What each placed Sky Shelf trainer says when talked to after a loss (track NPC-REGION, the
 * NPC-CORE `after` field): a tip, a hint toward somewhere, or a bit of character. Hall masters
 * point to the next place. Kept as one table, keyed by trainer id, so the trainer files stay as
 * they are; `trainer()` in `./common.ts` reads it. Rivals are not listed here.
 */
export const SKY_SHELF_AFTER_LINES: Readonly<Record<string, readonly string[]>> = {
  // ---- Hall masters: the next place ----
  'sky-shelf-master-orla': [
    'Updraft Hall is next, in Driftmere.',
    'Take the gondola from the east end of Meadow Steps.',
  ],
  'sky-shelf-master-ilka': [
    'Mindforge Hall is in Lattice, past Orchard Rise.',
    'Get a grapple line for the cliff first.',
  ],
  'sky-shelf-master-aldo': [
    'Twinstep Hall is down in Undershore.',
    'Go past the gravity falls, and bring two Kindrels who get along.',
  ],
  'sky-shelf-master-marit': [
    'Wyrmrest Hall is on the Shattered Isle.',
    'Take a reed skiff to the wind lift islet.',
  ],
  'sky-shelf-master-wyn': [
    'That was the last hall. Halo Spire is east, by the wind lift.',
    'The championship gate waits for you there.',
  ],

  // ---- Hall juniors ----
  'sky-shelf-hall1-tamsin': ['Orla opens with her fastest Kindrel. Lead with something tough.'],
  'sky-shelf-hall1-bram': ['I polish the starstones every night. They glow brighter after a good fight.'],
  'sky-shelf-hall1-wenna': ['Metal types shrug off astra hits. I should have brought one.'],
  'sky-shelf-hall2-corin': ['Stand on the vents and the wind carries you. Ilka loves that trick.'],
  'sky-shelf-hall2-sabeth': ['Air types hate a cold snap. Ice moves bring them down fast.'],
  'sky-shelf-hall2-dov': ['I bet my lunch on that battle. Now I am hungry and humble.'],
  'sky-shelf-hall3-nell': ['Aldo thinks three moves ahead. Try to think four.'],
  'sky-shelf-hall3-oskar': ['Fire melts his metal ones. Dark moves rattle the psychic ones.'],
  'sky-shelf-hall3-petra': ['The floor plates hum when you think too hard. Funny, right?'],
  'sky-shelf-hall4-ide-and-ola': ['Hit the one that heals first. That is our secret. Was our secret.'],
  'sky-shelf-hall4-gus-and-fen': ['Two weak spots that match are trouble in pairs. Mix your team.'],
  'sky-shelf-hall4-rue-and-hal': ['It was Hal’s fault. Hal says it was mine. Marit says it was both.'],
  'sky-shelf-hall5-esk': ['Dragon types fear the cold. Pack Ice moves for Wyn.'],
  'sky-shelf-hall5-merrow': ['Wyn never raises her voice. Her Kindrels do the shouting.'],
  'sky-shelf-hall5-sefa': ['Light moves shine through dragon scale. Remember that up there.'],

  // ---- Routes and towns ----
  'sky-shelf-anchorrest-hobb': ['My herd grazes the Steps at dawn. Walk soft and they won’t scatter.'],
  'sky-shelf-meadow-lark': ['The tall meadow hides more than grass. Walk it slowly.'],
  'sky-shelf-meadow-tobin': ['Sheep keep away from the rim. Smart sheep. Be a smart sheep.'],
  'sky-shelf-meadow-aster': ['Dew is best before the sun is high. Come early some day.'],
  'sky-shelf-meadow-quill': ['The gondola east goes to Driftmere. I check its cables each week.'],
  'sky-shelf-driftmere-elsie': ['The gondola is always free. I only ask for tickets to look busy.'],
  'sky-shelf-orchard-fenn': ['The terraces east are steeper. Mind your footing.'],
  'sky-shelf-orchard-moss': ['Old trees drop the best fruit. And the odd lost item, too.'],
  'sky-shelf-orchard-ivy': ['Come back after dark. Ghost types drift between the trees.'],
  'sky-shelf-orchard-pip-and-pell': ['Pip picks the left side. I pick the right. We still lost.'],
  'sky-shelf-kiln-varn': ['The vents puff on a beat. Count to four and walk past.'],
  'sky-shelf-kiln-cinder': ['Water moves cool these Fire types fast. I learned that the hard way.'],
  'sky-shelf-kiln-ostrom': ['Dig the soft spots with a survey pick. Starstone dust turns up.'],
  'sky-shelf-lee-dusa': ['Grass and Water moves work best on the Terra types out here.'],
  'sky-shelf-lee-saffi': ['Dune treads keep the sand off your ankles. Mostly.'],
  'sky-shelf-lee-harl': ['Wind from the west today. The gondola will rock. Hold on.'],
  'sky-shelf-frost-brenna': ['Blue posts mark the safe ice. Red posts mean thin ice.'],
  'sky-shelf-frost-kell': ['Fire moves are worth gold up here. Ice types hate them.'],
  'sky-shelf-frost-ysolde': ['On a starfall night, look at the ice field. Rare ones wake.'],
  'sky-shelf-frost-ruth-and-rod': ['The north rim goes down to the gravity falls. Rope up!'],
  'sky-shelf-lattice-gerda': ['If you go into the Works, look at the Kindrels’ eyes. Just look.'],
  'sky-shelf-falls-orrin': ['Fish swim up the fall here. I gave up trying to catch them.'],
  'sky-shelf-falls-tilde': ['Dive in the pool, pop out on top. Best ride on the Shelf.'],
  'sky-shelf-falls-jory': ['Undershore is south, past the pool. Rest there first.'],
  'sky-shelf-undershore-maeve': ['Astra chips wash up after a storm. Check the shingle then.'],
  'sky-shelf-core-upper-sten': ['The cuts get deeper below. Someone is mining in a hurry.'],
  'sky-shelf-core-heart-vida': ['The crystals pulse slower each year. My maps don’t lie.'],
  'sky-shelf-core-root-colm': ['The roots end at the sea. Undershore’s root door is close.'],
  'sky-shelf-shatter-alder': ['This fragment broke off in one night. I was asleep on it.'],
  'sky-shelf-shatter-noor': ['The ice roads shift by night. Cross in daylight if you can.'],
  'sky-shelf-shatter-bastian': ['Maybe results aren’t everything. You sure aren’t a dial.'],
  'sky-shelf-halo-celandine': ['Rest between rounds. The mending house here costs nothing.'],

  // ---- Faction battles ----
  'sky-shelf-asc-gate-1': ['Sign-in is at the academy. I’ll pretend I saw you there.'],
  'sky-shelf-asc-gate-2': ['The third desk is worse than me. Much worse.'],
  'sky-shelf-asc-gate-3': ['Results on schedule. That’s all they ask of us. All of it.'],
  'sky-shelf-asc-twin-a': ['Two plus two was supposed to be four. Not today.'],
  'sky-shelf-asc-twin-b': ['The batch is spoiled now. I can’t say I’m sorry.'],
  'sky-shelf-asc-provost-liesl': ['Go on. Dr Strand is at the core. Ask him what “better” means.'],
  'sky-shelf-asc-core-cutter': ['The stone cracks if you cut it too fast. We cut it too fast.'],
  'sky-shelf-asc-heart-warden': ['Take the miners up. I’ll say I never saw them go.'],
  'sky-shelf-asc-root-cutter': ['The roots creak at night now. I don’t like the sound.'],
  'sky-shelf-dom-engine-hand': ['Ministry orders don’t cover losing. I’ll write that down.'],
  'sky-shelf-dom-crew-hand': ['The book says regroup. I am regrouping. Over here.'],
  'sky-shelf-dom-captain-brask': ['The Marshal will hear of you. Be ready when he does.'],
};
