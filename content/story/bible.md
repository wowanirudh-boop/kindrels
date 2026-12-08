# Story bible

The canon every story track writes against. Prose lives here; the facts scenes build on are also data in `content/story/` (`arc.ts`, `factions.ts`, `rivals.ts`, `tone.ts`, `cast/`), and `tests/sim/story/` checks that the two agree. All names are working names.

---

## Owner summary (one page)

**What you decided.** Starfall as the global mystery; five rivals; one ending, with flavour; and, in each standard region, one or two local factions plus one of the two global factions.

**The mystery.** Long ago a star-stone fell where First Wilds now lies. Life that grew near it carries a trace of it, the _spark_, and Kindrels are that life. The spark remembers what a Kindrel has faced (Expertise). Given enough lived experience (EP), it can reshape the body, but only if the Kindrel accepts (voluntary evolution). People have learned to _force_ the spark with Astra stone. The result is strong but brittle and blank. The game's answer is **change can be earned, never given.** Nobody designed Kindrels: the wonder is natural, and the wrongdoing is human and recent.

**How it unfolds.**

- **Five standard regions, any order.** Each has its own story, 6 halls and a championship. Each yields one clue to the mystery.
- **The university hub.** Between expeditions, Meridian University plays short chapters keyed to how many regions are done. A paper Professor Ashdown withdrew 25 years ago is stolen. The first world rankings are posted. Ashdown confesses that her old partner, Strand, kept using the method she abandoned. Kasimir's family gets a conscription notice.
- **Five clues, then Sky Shelf.** Together the clues point to the floating islands.
- **Sky Shelf** reveals the Ascendancy: Strand's academy sells forced evolution, and a ledger shows where its Kindrels are shipped.
- **Iron Capital** reveals the buyer, the Dominion. Its lottery drafts household Kindrels, and it reads public championship records to choose whose (your optional sub-thread).
- **First Wilds.** Marshal Kael flees there to force the source itself. Every faction ends up in one uneasy alliance. The Firstborn, the first Kindrel, wakes and refuses.
- **The end.** The global championship (64 players) follows, then one epilogue.

**Factions, per your option.** Two global factions: the **Ascendancy** (forced evolution, to lift people out of poverty) and the **Dominion** (one order and one defence for all regions). Each standard region shows exactly one of them, in part: a buyer who signs "S.", a polite Ministry survey crew, a clerk copying championship results. Their full reveals stay in the advanced regions (Ascendancy 2 standard regions, Dominion 3). Each standard region also has one or two local factions:

| Region            | Local factions                                                 | Global faction seen |
| ----------------- | -------------------------------------------------------------- | ------------------- |
| Tidewater Delta   | Preservation Order cell (sabotage); Lantern Market guild       | Dominion            |
| Terrace Highlands | the Continuum (sympathetic antagonist); Mistcloister's keepers | Ascendancy          |
| Starwell Desert   | the Observatory; the Crater Claim Company (no villain)         | Ascendancy          |
| Fjord Isles       | the Liberation Front; Copperhold, a fishing company            | Dominion            |
| Canopy Ruins      | the Canopy Council (no villain)                                | Dominion            |

Starwell and Canopy keep plots with no local villain, as the design document asks.

**The five rivals, and why these five.** All five want to be world number one and all keep competing to the end. Each philosophy is a lens on one faction's question.

| Rival        | Type       | Philosophy                   | Why this one                                                                                     |
| ------------ | ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------ |
| Cassia Reyne | prodigy    | "Winning proves everything." | Mirrors the Ascendancy's shortcut. Her overtraining shows the cost of strength without patience. |
| Theo Brandt  | researcher | "Understand first."          | The one tempted by Strand's science, and the one who brings back the ledger.                     |
| Nadia Solis  | idealist   | "Kindrels should choose."    | Argues with the Liberation Front from inside the sport; she never quits it (review fix D8).      |
| Kasimir Volk | pragmatist | "Rules keep people safe."    | From Iron Capital. He chooses truth over loyalty when a rule stops explaining itself.            |
| Rafe Mallory | underdog   | "Every day a bit better."    | The thesis in a person: change earned slowly.                                                    |

Of the seven example personalities, the explorer and the perfectionist are left out. The explorer is the player's own role in the Atlas Project, and it lives on in Theo's maps. The perfectionist overlaps the prodigy, so it is folded into Cassia.

**One ending.** It is the same story for everyone. Flavour comes from three things:

- each rival's fate, with a warmer or cooler last line depending on how the player treated them;
- each faction leader's epilogue line, depending on whether the player heard them out or stood firm at their confrontation;
- the final world rankings.

**Tone.** Warm, curious and wry, with honest weight at a few moments. Every faction leader is right about something. No one dies on screen. Two local plots have no villain.

**What needs your eye.** Nothing blocks the scene tracks. Optional: the names of the cast, and whether the Dominion should show up in three standard regions and the Ascendancy in two, or the other way round.

---

## 1. Rules for writers

1. **Any order.** No standard region reads or sets another region's flags (the story lint enforces this). A standard region may read hub flags (`hub-chapter-N-done`) for optional lines only.
2. **Reputation tiers.** Local characters greet the player by tier: `newcomer` at expedition count 0–1, `known` at 2–3, `renowned` at 4.
3. **Rival beats are region-neutral** and keyed to the rival's own appearance number (§5). Each rival also has one flavour line per standard region; the rival track (S7) writes them.
4. **The global factions are visible but only in part** in the standard regions. A scene there may show their people, their money and their paperwork, but never their leaders, their plan or their names for it (Rootstock, the resonance method). Every glimpse must make sense on its own, whether or not the player has seen any chapter.
5. **Story battles** accept Kindrels from any region (design document §3 v0.4), use Fair AI (§20) and never force a loss. A lost story battle can be retried; rival battles carry a `lose` branch, so a rival's arc reads the same whether the player wins or loses.
6. **Legendaries.** Story-linked ancient Kindrels (the Elder, the tomb guardian, the Loom's guardian, the Firstborn) are met and fought in the story but never captured there. Capture happens only in the endgame's rare expeditions (owner answer M4 b).
7. **Forced evolution is never a player mechanic.** It exists only in faction hands. The player's Kindrels evolve only by EP and consent (design document §12).
8. **No franchise names or league terms.** Write "hall", "hall master", "High Council" and "championship".

### The five-beat spine

Every region uses the same five beats, with halls in between: **Arrival → Problem → Escalation → Confrontation (boss battle) → Resolution**. Then the region's championship: the 64-trainer bracket, the High Council, and the final stage with the champion and at least one rival.

A region's core story is done when `story:<region>:done` is set (in data, `<region>-story-done`). Each confrontation with a faction leader, or with the local lead standing in for one, offers a two-option tone choice, **hear them out** or **stand firm**. It sets `<region>-stance-heard` or `<region>-stance-opposed`, and the epilogue reads the result (§6).

### Cutscene budget

About 2 cutscenes per standard region, 4 per advanced region and 10 for the finale. Each cutscene has at most 8 cards, can be skipped, and shows a one-card recap when skipped.

---

## 2. The global mystery: Starfall

The player carries one question: _why are Kindrels the only living things that change themselves?_ The answer comes in layers.

| Layer        | Truth                                                                                                                                                                                                                                                       | Where it is learned                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Origins      | A star-stone fell where First Wilds lies: the Starfall. Life near it carries its trace, the spark. Astra Kindrels are closest to the source; Astra stone is the star's flesh; Sky Shelf's islands are pieces that never came down.                          | Tidewater mosaic; Starwell charts; Sky Shelf |
| Expertise    | The spark remembers what a Kindrel has faced. That is why Expertise is earned only in real battle, and only against what was faced.                                                                                                                         | Fjord lineage; Ashdown's debriefs            |
| Evolution    | When enough experience gathers (EP), the spark can reshape the body, and the Kindrel must accept the change.                                                                                                                                                | Fjord lineage; Terrace Elder                 |
| Manipulation | Forcing the spark with Astra stone gives change without the experience behind it: strong, brittle, blank. The Loom's builders tried it and their civilisation fell. Ashdown and Strand rediscovered it (the resonance method); she withdrew it, he did not. | Canopy Loom; chapter 4; Sky Shelf            |
| The finale   | The Dominion tries to force the source itself, which would push every Kindrel in the world at once. The Firstborn refuses.                                                                                                                                  | First Wilds                                  |

The thesis, stated once by Ashdown and shown by the Firstborn: **change can be earned, never given.**

---

## 3. The global arc, chapter by chapter

`count` is the number of completed regions. Each hub chapter plays once, the first time the player enters the hub at that count. Chapters 0–5 never name a standard region, because the order is unknown. Every rival is present at chapters 0–5 (design document §6 v0.39: rivals meet often at the university).

**Chapter 0 — Enrolment** (count 0, hub)

- Meridian University, a neutral island hub. The player meets Professor Ashdown and the five rivals and joins the Atlas Project, which gives field kits. The campus gives no Kindrel (design document v0.63): each region offers its own trio of level-5 first partners, a cyclic counter triangle different in every region, in a short welcome in its friendly first town on the first arrival. (`hub/chapter0.ts` still has a campus offer until track STARTERS-CORE merges.)
- A news board sets the world's mood: a lighthouse gone dark somewhere, protests over the rankings, a Ministry notice about "voluntary service".
- The player chooses a first region at the travel desk.

**Chapter 1 — First symposium** (count 1)

- The rivals compare notes; each speaks in their own voice about their first region (generic lines).
- Theo asks about "the Ashdown–Strand paper", and Ashdown changes the subject.

**Chapter 2 — The empty drawer** (count 2)

- The archive has been broken into and the withdrawn paper is gone.
- Liberation Front pickets stand at the gate with placards against the rankings. Nadia stops to talk with them.
- Ashdown is shaken and says less than she knows.

**Chapter 3 — The first rankings** (count 3)

- The first world rankings are posted, with data from the career simulation.
- A Front protest stops the ceremony. Nadia argues with the protesters in public ("I'll argue with you all day. I won't quit, though.") and takes her ranking place (review fix D8).

**Chapter 4 — The confession** (count 4)

- Ashdown tells the paper's history. Twenty-five years ago she and Severin Strand showed that Astra stone can force the spark. She withdrew the paper; he kept going. Her "a Kindrel decides when it changes" is her penance.
- Kasimir's family receives a conscription notice for their Kindrels.

**Chapter 5 — Convergence** (count 5)

- The only scene that combines clues, and by now all five exist. The mosaic, the Elder's crystal, the star chart, the isolated lineage and the Loom's inscription together point to the pieces "that stayed in the sky": Sky Shelf.
- A distress call arrives: the islands are sinking. The university charters a crossing.

**Chapter 6 — The Lift** (Sky Shelf, advanced 1). The Ascendancy revealed (§4).

**Chapter 7 — Conscription** (Iron Capital, advanced 2). The Dominion revealed (§4).

**Chapter 8 — Firstborn** (First Wilds, advanced 3). The finale (§6).

**Chapter 9 — World Arena** (count 8)

- The global championship, the first event of the endgame (design document §23 v0.45; 64-player format, owner answer M5 b).
- Then the epilogue (§6).

**Clue debriefs.** The first time the player returns with a clue, Ashdown debriefs it at the Atlas board. A debrief depends only on its own clue, so it never assumes an order. Ashdown's lines have three variants, by how many clues are on the board: 1, 2–4 or 5.

---

## 4. Regions

Factions are defined in `factions.ts`. A **global** faction (the Ascendancy or the Dominion) is active across the world. A **regional** faction (the Liberation Front, the Continuum or the Preservation Order) is local in its home region and returns in the advanced regions. A **local** faction belongs to one region only.

### 4.1 Factions

| Faction                 | Scope                | Leader                    | Concern (what they are right about)                                      | Method (what is wrong)                                                                                        |
| ----------------------- | -------------------- | ------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **Ascendancy**          | global               | Dr Severin Strand         | Civilisation stalls; stronger Kindrels could lift people out of hardship | Forced evolution with Astra stone; mining the islands' cores                                                  |
| **Dominion**            | global               | Marshal Idris Kael        | Eight regions need one order and one defence                             | A conscription lottery; buying forced-evolved stock; reading championship records to draft; Project Rootstock |
| **Liberation Front**    | regional (Fjord)     | Tamsin Hale               | Kindrels that learn and choose are persons                               | Releases and sabotage                                                                                         |
| **Continuum**           | regional (Terrace)   | Halvard Ness              | Bodies fail; illness is cruel                                            | Drawing the spark from long-lived Kindrels                                                                    |
| **Preservation Order**  | regional (Tidewater) | Steward Ysolde Brae       | Building destroys the places Kindrels need                               | Sabotage and sealing places off; in secret, the guardian of First Wilds                                       |
| Lantern Market guild    | local (Tidewater)    | Guildmistress Odile Marsh | The floods wreck the stilt towns                                         | Tidal sluices                                                                                                 |
| Keepers of Mistcloister | local (Terrace)      | Keeper Ilse Varrow        | The Elder should never be asked to change                                | Tradition and a closed door                                                                                   |
| Starwell Observatory    | local (Starwell)     | Director Amara Quell      | Tombs and wells cannot be dug twice                                      | Survey and petition                                                                                           |
| Crater Claim Company    | local (Starwell)     | Dez Moreno                | The desert towns are poor                                                | Fast digging, selling to whoever pays                                                                         |
| Copperhold              | local (Fjord)        | Orrin Tallow              | The fishing company must survive                                         | Working Kindrels to exhaustion in the mine                                                                    |
| Canopy Council          | local (Canopy)       | Speaker Ruel Amaro        | The migration feeds the towns                                            | Consensus                                                                                                     |
| Lift Wardens            | local (Sky Shelf)    | Pell Corrigan             | The islands are sinking                                                  | Keeping the lifts running                                                                                     |
| The Assembly            | local (Iron Capital) | Speaker Lenora Fisk       | Kael answers to it, on paper                                             | Debate and, once, a broadcast                                                                                 |

### 4.2 Tidewater Delta — "The Sluice"

- **Local factions:**
  - the Preservation Order's delta cell, under Bram Teague;
  - the Lantern Market guild, under Odile Marsh.
- **Global faction: the Dominion, in part.** A polite Ministry of Works offers to pay for the sluices if Delta Crown gets a deep-water berth. The berth plan is sized for warships, and nobody says so. Marsh notices: "Odd, that."

**Story.**

- **Premise:** the guild is building tidal sluice gates against the floods that wreck the stilt towns. Teague's cell sabotages them, because the sluices would starve the mangroves and the reed-maze nurseries of silt. Both sides are right.
- **Escalation:** a sabotage floods the Stiltmoor catacombs, trapping workers and Kindrels, and the player leads the rescue. Teague is ashamed and says so.
- **Confrontation:** Teague, at the sluice on the spring tide, with the stance choice.
- **Resolution:**
  - The catacombs' ancestral sluices let silt pass, and a compromise design follows. Marsh pays for it and turns down the Ministry's money.
  - Steward Brae appears once, at a distance, to take Teague home: "We'll speak again, somewhere older than this."

**Halls.**

- Stiltmoor — water and grass: a hall master who reads the tide and fights on it.
- Reed Maze — bug and poison: patience, hiding and slow pressure.
- Lantern Market — electric: a barge hall that rearranges between rounds.
- Mud Springs — fire: heat that wears a team down, round after round.
- Upriver Mill — ice: a miller who stops the river each winter, and the fight with it.
- Delta Crown — doubles: two sisters who never agree, until they battle.

**Clue:** `starfall-mosaic`. Catacomb mosaics show a falling star, and Kindrels changing shape around it.

**Handoff:** the player leaves with a rubbing of the mosaic for the Atlas board. Ashdown's debrief asks what the mosaic-makers saw. No line names the next region.

### 4.3 Terrace Highlands — "The Patient One"

- **Local factions:**
  - the Continuum, led in person by Halvard Ness;
  - the keepers of Mistcloister, under Ilse Varrow. Their faith, the Patient Way, is invented and treated with respect.
- **Global faction: the Ascendancy, in part.** Halo Spire "visiting scholars" supplied the Continuum's Astra lenses. They take careful notes on the Elder and leave before the player can ask why.

**Story.**

- **Premise:** Mistcloister keeps the Elder, a Kindrel said to be four centuries old, which by tradition has never been asked to evolve. Ness comes to study its long life. His acolytes' extraction rig warms the ice caves while the Mirrormere glacier lake is already swelling.
- **Escalation:** the ice dam cracks, and the player helps Stepvale and Ropehang evacuate.
- **Confrontation:**
  - Ness's lead acolyte, in the ice caves.
  - Then Ness himself, with the stance choice. He stops when he sees the cost, but does not give up his goal.
- **Resolution:** the rig is dismantled and the lake is drained safely. Varrow invites Ness to dinner, but not his machine.

**Halls.**

- Stepvale — endurance: the terrace farmers’ hall; outlast, then win.
- Mistcloister — fighting and psychic: discipline of body and mind, as the keepers teach.
- Ice Caves — ice and terra: footing, weight and the cold that holds a slope together.
- Ropehang — air: a bridge hall where the wind picks a side.
- Gorge Springs — fire: a smith who heats slowly and strikes once.
- Mirrormere — adaptive: a hall master who copies your last plan and makes it better.

**Clue:** `elder-resonance`. The Elder's long life is tied to Astra crystal grown into its body.

**Handoff:** a sketch of the crystal for the Atlas board. Ness's parting line works whether or not the player knows of Strand: "Someone sold me those lenses very cheaply. I wonder why."

### 4.4 Starwell Desert — "Stone Rush" (no local villain)

- **Local factions:**
  - the Starwell Observatory, under Amara Quell;
  - the Crater Claim Company, under Dez Moreno.

  Neither is a villain.
- **Global faction: the Ascendancy, in part.** Every crate of Astra stone ships by air to a buyer who signs only "S.", at an address on no map. If chapter 4 has played, one optional line lets the player wonder about Strand.

**Story.**

- **Premise:** Astra stone turns up in the meteor crater, and prospectors flood in. The digging cracks the tombs and the old wells that feed the salt lake. Quell and Moreno clash, and the caravan town Duneward has to move.
- **Escalation:** the tomb guardian, an ancient Kindrel, wakes and rages.
- **Confrontation:** the guardian, a wild boss in the tombs. It is not captured in the story; capture is an endgame rare expedition.
- **Resolution:**
  - A stone charter, written with the player's help, decides where digging is allowed and where it is not.
  - Moreno grumbles and signs. The last shipment to "S." is cancelled.

**Halls.**

- Canyonmouth — rock and terra: the canyon’s own walls as cover.
- Lava Fields — fire: heat and attrition at the crater’s edge.
- Starwell Dome — astra and light: the astronomers’ hall, fought under the open roof.
- Sun-Clock Pillars — precision: a hall master who wins by timing, not force.
- Fogwharf — coastal water: where the desert meets the sea, in fog.
- Oasis Rest — night battlefield: a hall fought only after dark.

**Clue:** `star-chart`. The observatory's old charts show the Starfall's path, and pieces that "stayed in the sky".

**Handoff:** Quell lends a copy of the chart for the Atlas board.

### 4.5 Fjord Isles — "Dark Beacon"

- **Local factions:**
  - the Liberation Front, under Tamsin Hale;
  - Copperhold, a fishing company, under Orrin Tallow.
- **Global faction: the Dominion, in part.** A Ministry of Supply clerk buys Copperhold's copper. At Northsound he copies the championship records by hand: names, teams and results. The records are public; copying them is legal. What they are for is the Iron Capital sub-thread (§4.7).

**Story.**

- **Premise:** Hale's Front frees Beaconholm's lighthouse Kindrels. A lighthouse goes dark and a ferry runs aground.
- **Escalation:** the player finds that Copperhold works Kindrels to exhaustion in the old copper mine. The Front is right about that.
- **Confrontation:**
  - A Front lieutenant at the drowned church.
  - Then Hale on the beacon, with the stance choice.
- **Resolution:**
  - Hale escapes but gives the player her respect.
  - The mine is shut. The keepers' Kindrels may now choose their shifts (a flavour system).

**Halls.**

- Harrowhaven — water and ice weather: a hall master who calls the squall.
- Copper Mine — metal: a miners’ hall, honest work, heavy hitters.
- Drowned Church — ghost: quiet, patient, and harder than it looks.
- Whale-Bone Arch — air: gusts off the cliffs and a long drop.
- Steamholt — fire: a spa keeper’s warm welcome and hot temper.
- Northsound — doubles: two ferry pilots who fight as one crew.

**Clue:** `isolated-lineage`. Sea-cave Kindrels that changed differently in isolation show that evolution follows experience.

**Handoff:** sea-cave field notes for the Atlas board.

### 4.6 Canopy Ruins — "The Loom" (no local villain)

- **Local faction:** the Canopy Council, under Ruel Amaro. The university dig team, under Dr Imani Achterberg (Ashdown's former student), is not a faction.
- **Global faction: the Dominion, in part.** A courteous Ministry of Works survey crew maps the Loom and copies the inscription that names First Wilds. Achterberg asks the right question: "Who sends surveyors to ruins?"

**Story.**

- **Premise:** a sinkhole collapse at Sinkward exposes the ruin-builders' Loom, which reactivates. Wild Kindrels nearby change too fast and wrongly, and the great canopy migration stalls.
- **Escalation:** the changes spread along the river caves; the Council asks for help after nine days of talk.
- **Confrontation:** the Loom's guardian under the step-pyramid: a sad, ancient forced-evolved Kindrel. It is not captured in the story.
- **Resolution:** the engine is shut down, and the migration resumes as a set-piece cutscene.

**Halls.**

- Highbough — bug and grass: the walkways’ keepers and their swarms.
- Step-Pyramid — ruin dragon: an old hall in an older building.
- Rootfall — electric: storms in the canopy, and a hall master who loves them.
- Forest Floor — stealth and status: what you cannot see is what beats you.
- Sinkward — terra: the sinkhole town’s diggers, solid as their walls.
- Sunspire — terrain control: the field changes; the plan must too.

**Clue:** `loom-engine`. The ruin-builders' engine for forcing change, and an inscription naming First Wilds.

**Handoff:** Achterberg's rubbing of the inscription for the Atlas board.

### 4.7 Advanced regions

**Sky Shelf — "The Lift"** (advanced 1; chapter 6)

- **Local faction:** the Lift Wardens, under Pell Corrigan.
- **Global faction: the Ascendancy, in full.** The Dominion is also present, through Kael's hold on the lift engines.
- **Cause:** the five clues and the islanders' distress call.
- **Problem:** the islands are sinking. The Halo Spire academy sells forced evolution as progress. Workers' Kindrels in Lattice are forced to evolve while the islands' Astra cores are mined.
- **Escalation:**
  - Theo joins Strand's lab, tempted by the science.
  - Cassia visits the labs, sees the blank-eyed results and turns down the academy's invitation.
  - The player infiltrates the labs and the hollow core.
- **Confrontation:** Strand, with the stance choice. He reveals three things:
  - every forced-evolved Kindrel ships to the Dominion's Ministry of Supply;
  - Marshal Kael holds the Shelf's lift engines hostage;
  - he did not steal Ashdown's paper: "I wrote half of it. Ask who wanted it without me."
- **Resolution:**
  - Theo returns with the shipping ledger, which names **Project Rootstock**, a Dominion plan to reach the source.
  - Mining stops, the Wardens take back the engines, and the Shelf stabilises.
- **Handoff:** `sky-shelf-ledger`. The ledger is the evidence that makes Iron Capital the next step, and the freed lifts open the air route there.

**Halls.**

- Anchorrest — astra: the oldest island, and the stone that holds it up.
- Driftmere — air: gondola lines and the wind lifts between them.
- Lattice — psychic and metal: the lab town’s hall, cold and exact.
- Undershore — combo: two moves, one action, and the nerve to time them.
- Halo Spire — dragon: the academy’s champion hall, proud and fair.

**Iron Capital — "Conscription"** (advanced 2; chapter 7)

- **Local faction:** the Assembly, under Speaker Lenora Fisk.
- **Global faction: the Dominion, in full.** Also present: the Liberation Front (Hale, with Nadia as go-between) and the Ascendancy's method in Dominion hands.
- **Cause:** the ledger.
- **Problem:** a lottery takes household Kindrels into service. The lottery is not random. The Ministry of Supply weights it with public championship records, so strong trainers' households are drafted first (the owner's optional sub-thread). The championship itself is honest; the misuse is the Dominion's. Kasimir's father is a depot officer. The Front hides in the metro and plans a mass release that would stampede the districts.
- **Escalation:**
  - The player brokers a third way with Kasimir, Nadia and Fisk: get the ledger and the copied records to the clock-tower broadcast.
  - Nadia breaks with Hale over the stampede plan and keeps competing.
  - The stolen paper turns up in the Citadel archive.
- **Confrontation:**
  - depot battles;
  - Kael's adjutant, Mira Stoll;
  - then Kael at the Citadel, with the stance choice. He is a boss who is willing to lose, because he has planned for it.
- **Resolution:**
  - Fisk reads the ledger aloud and the Assembly censures Kael. The lottery ends.
  - Kael leaves with the Iron Fleet, taking forced-evolved conscripts, Strand's method, the stolen paper and the Loom's inscription.
- **Handoff:** `iron-capital-fleet-charts`. Kasimir hands over the fleet's charts, the only route to First Wilds, and Kael's flight is the reason to go.

**Halls.**

- Foundry Ward — metal: a forge hall that tests what you are made of.
- Canal Ward — electric: the capital’s power, and who it serves.
- Quarrytown — poison: slow, patient, and fair about it.
- Grainhold — fighting: farmers who fight like they work.
- Old Quarter — dark tactical: an old spy who plays the long game.
- Portwatch — doubles: two dock captains who share one plan.
- Geothermal Field — fire endurance: the forges’ heat, battle after battle.

**First Wilds — "Firstborn"** (advanced 3; chapter 8): see §6.

**Halls.**

- Emberroot — the elder of fire and patience: heat that waits.
- Stonecircle — the elder of rock and memory: every battle remembered.
- Mirror Lake — the elder of water and change: adapt, or be carried.
- Fossil Cliffs — the elder of dragon and time: the oldest lineage still alive.
- Origin Tree — the elder of grass and growth: change earned, never given.

---

## 5. Rivals

All five share the goal of world number one (design document §6 v0.39) and keep competing to the end, in every region's championship and in the global one. They travel independently and meet at the university.

### 5.1 Arcs

Each rival has three beats in the standard regions, written to be region-neutral, and further parts in the advanced regions. The full beat notes, fates and voices are in `cast/<id>.ts`.

| Rival                    | Beat 1                                                        | Beat 2                                                        | Beat 3                                                                | Advanced regions                                                                                          | Fate                                                                             |
| ------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Cassia** (prodigy)     | Dismissive; battles to see if the player is worth remembering | The close call: her first loss, or her first "that was close" | Overtraining; rests a Kindrel for the first time, then battles anyway | Sky Shelf: refuses the academy ("That is skipping"). First Wilds: beside the player.                      | Anchor for the global final; coaches juniors; learned to train rather than prove |
| **Theo** (researcher)    | Battles for data and logs it                                  | Reading the withdrawn paper's citations                       | His theory about the theft, about 60% wrong                           | Sky Shelf: joins Strand's lab, returns with the ledger. First Wilds: reads the inscription.               | Takes over the Atlas field desk                                                  |
| **Nadia** (idealist)     | Asks her Kindrels before battles                              | Reading the Front's pamphlets: "We chose this."               | Argues with a Front member in public; keeps competing                 | Iron Capital: go-between, breaks with Hale over the stampede. First Wilds: speaks for the Front's people. | Drafts a welfare charter the halls sign                                          |
| **Kasimir** (pragmatist) | By the book, and why                                          | Home: the depot, the trains                                   | A letter: the lottery has widened                                     | Iron Capital: truth over loyalty; the broadcast; the charts. First Wilds: guides by them.                 | Joins the Assembly's reform office                                               |
| **Rafe** (underdog)      | Loses, laughs, takes notes                                    | Won a hall on his fourth try                                  | Beat another rival; battles the player as an equal                    | First Wilds: holds the camp together                                                                      | Anchor for the global top 3; opens a hall for late starters                      |

### 5.2 Why the arcs read well in every order

The scheduler gives each rival three distinct expedition indices in rising order, so beat _b_ always plays at index _b_ to _b_+2. Chapter _N_ opens at count _N_, between expedition _N_ and _N_+1. So, in all 120 orders:

| Beat | Plays at index | Always after | Always before | May rely on                                        |
| ---- | -------------- | ------------ | ------------- | -------------------------------------------------- |
| 1    | 1–3            | chapter 0    | chapter 3     | enrolment                                          |
| 2    | 2–4            | chapter 1    | chapter 4     | the symposium, and Theo's question about the paper |
| 3    | 3–5            | chapter 2    | chapter 5     | the theft and the pickets                          |

These windows are data (`arc.ts` `BEAT_WINDOWS`), and the story tests check them against the engine for every order. Anything a beat mentions from a chapter inside its window goes in an optional `if hub-chapter-N-done` line. For example, Nadia's beat 3 remembers the ceremony only if chapter 3 has played, and Kasimir's beat 3 names his own family only if chapter 4 has played. No scheduler constraint is needed: the draft's one constraint existed because Nadia left at chapter 3, and under the D8 fix she stays.

Each standard expedition has three rival slots: arrival, mid-story and before the championship. With five rivals, the scheduler puts exactly three rivals in every expedition (15 beats over 5 expeditions). It is seeded per save, so different saves see different pairings.

**One possible schedule** (a real one, seed 20261207):

| Index | Arrival  | Mid       | Before the championship |
| ----- | -------- | --------- | ----------------------- |
| 1     | Cassia 1 | Theo 1    | Nadia 1                 |
| 2     | Theo 2   | Nadia 2   | Kasimir 1               |
| 3     | Cassia 2 | Kasimir 2 | Rafe 1                  |
| 4     | Theo 3   | Nadia 3   | Rafe 2                  |
| 5     | Cassia 3 | Kasimir 3 | Rafe 3                  |

If the order is Fjord, Canopy, Tidewater, Starwell, Terrace, then Cassia's close call happens in Tidewater and Rafe's first meeting is in Tidewater too. Each beat's flavour line ties it to the place.

### 5.3 Championships and anchors

- **Who reaches the final stage** is decided by the career simulation (trainers-competition), and the story never assumes it. Every rival has pre- and post-battle lines keyed to the beat they have reached, plus a generic fallback.
- **Anchors** are soft requests that the simulation weights: Cassia in the global final, Rafe in the global top 3. Every anchored scene has a fallback line.

---

## 6. The finale and the epilogue

### 6.1 First Wilds — "Firstborn"

- **Local faction:** the Preservation Order. It turns out to be the Wilds' guardian of many generations.
- **Global faction: the Dominion, in full.** Also present: the Ascendancy (Strand, making amends), the Continuum (Ness, still hoping) and the Front (Hale).
- **Cause:** Kael's flight and the fleet's charts.
- **Arrival:** Brae distrusts everyone, and her stance choice comes here. Ness arrives, still hoping; Strand comes to make amends; Ashdown comes too, her one time in the field.
- **Escalation:**
  - The rivals, Hale, Brae, Strand and Ness form an alliance of necessity, and Rafe holds the camp together.
  - The Dominion digs at the origin tree. **Project Rootstock** is a Loom built to the Canopy design and fed with Astra cores, meant to force the source and push every Kindrel at once.
  - Kael believes it will make the world safe.
- **Confrontation:** the fleet's commanders (some battles are doubles alongside a rival), then Kael at the first nest. He loses with dignity.
- **Climax:**
  - The Firstborn wakes. It is a story battle that cannot be captured; capture is an endgame rare expedition.
  - Rootstock's forced pulse fails against it. The spark answers lived experience, not force.
  - Ashdown says the thesis once: change can be earned, never given.
- **Resolution:**
  - Kael surrenders.
  - Ness accepts that the spark cannot be given to people and finds peace.
  - The Order opens the Wilds to the university as a shared reserve.
  - Handoff flag: `first-wilds-firstborn`.
- **Then:** the First Wilds halls and championship; then chapter 9.

### 6.2 The epilogue (one ending)

The same story ends for everyone. After the global championship, three short cutscenes (at most 8 cards each) and one scene play:

1. **The rivals.** One card per rival: their fate (`fate`), their final world ranking (from the career simulation, never assumed) and one box chosen by regard. The `warm` box plays when the rival's regard is at least `WARM_REGARD` (3, in `rivals.ts`); otherwise the `cool` box plays. Both are kind.
2. **The factions.** One card per faction leader (Strand, Kael, Hale, Ness, Brae), chosen by the stance flag of their confrontation: `heard` if the player heard them out, `opposed` otherwise.
   - Strand: Sky Shelf
   - Kael: Iron Capital
   - Hale: Fjord
   - Ness: Terrace
   - Brae: First Wilds
3. **The places.** One card per region, with its lead's epilogue box: Marsh and Teague, Varrow, Quell and Moreno, Tallow, Achterberg and Amaro, Corrigan, and Fisk.
4. **The Atlas board.** Ashdown, the board full, asks the player one question: "What will you look for next?" The endgame opens.

Choices never branch the plot. They change only the next line, the regard counters and these epilogue boxes.

---

## 7. Tone

- **Voice:** warm, curious and wry, with honest weight at a few moments. A good field-trip story told by people who like each other; never grimdark, never twee.
- **Villains** argue their case in one clear sentence a ten-year-old can follow (`case` in each leader's file). No cackling. Every leader has at least one scene where they are right about something (`rightAbout`).
- **Harm:** no one dies on screen. Harm to Kindrels is shown through exhaustion, fear and blank forced-evolved eyes, never gore. Loss is shown through absence and memory. Illness (Ness) is shown with dignity.
- **Dialogue boxes:** 1–3 lines, at most 90 characters a line. At most 6 boxes before the player acts again, except in cutscenes.
- **The player character** is mostly quiet, with occasional tone choices of two or three options (earnest, wry, firm).
- **Speech habits:**
  - Ashdown asks questions.
  - Cassia speaks in short declaratives.
  - Theo hedges with numbers.
  - Nadia says "we".
  - Kasimir cites the rule, then the reason.
  - Rafe jokes at his own expense.
  - Every other cast member's voice note is in their file.
- **Banned:**
  - franchise names, catchphrases and league terms (the repository's name scan);
  - real-world slurs, nations and religions; the faiths are invented;
  - tutorial voice inside drama: tutorials belong to UI pop-ups;
  - the death, gore and cruelty words in `tone.ts`. The story tests pass `tone.ts` to the engine's tone lint.
- **Mechanics words** ("Expertise", "EP", "Calls") are used in-world exactly as the UI uses them.

---

## 8. Mechanics in lore

| Mechanic                                                           | Lore                                                              | Never implies                             |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- | ----------------------------------------- |
| Expertise, earned in real battle against what was faced            | The spark remembers what a Kindrel faced                          | Expertise from study, items or money      |
| EP from battle and exploration                                     | Lived experience gathers in the spark                             | A buyable or forced EP shortcut           |
| Voluntary evolution                                                | The Kindrel accepts the change                                    | The player forcing evolution              |
| Astra stone, dug up by excavation                                  | The star's flesh, a catalyst in the right hands                   | That Astra stone forces player evolutions |
| Capture by orb beam                                                | Resonance with the spark, by consent of a sort                    | —                                         |
| Legendaries met in the story, captured in endgame rare expeditions | Ancient Kindrels wake when their place is threatened              | Capture during the story                  |
| Hall eligibility, local Kindrels only                              | Each hall tests what that place taught you (Kasimir's rule seven) | —                                         |

---

## 9. Agreement with the design document

These points were checked against `design/GDD.md` v0.55 and the owner's answers of 7 December 2026 (to be recorded as v0.56). Where the two differ, the answers win.

1. **Rivals keep competing** (§6 v0.39; review D8). The draft had Nadia leave for the Front. Here she argues with the Front and keeps competing, and no rival quits. The cast test checks this.
2. **Faction distribution** (owner answer M3 d). This replaces the draft's option (a), under which the global factions were only foreshadowed. Each standard region now has one or two local factions and exactly one global faction, shown in part. Two local plots still have no villain (§7's "not every plot needs villains").
3. **The global championship is endgame** (§23 v0.45: after "resolution of the global storyline"). The storyline resolves at the Firstborn in chapter 8. Chapter 9's global championship is the first endgame event, and the epilogue follows it because it shows the final rankings. The format is the owner's 64-player one (M5 b), not the drafts' 32 invited.
4. **Legendaries** (owner answer M4 b). The draft offered an optional post-story capture of the tomb guardian. Now every story-linked ancient Kindrel is captured only in the endgame rare expeditions.
5. **Ashdown's post-game exhibition battle** (review D14) is dropped: §10 and §23 defer extra post-game battles. She never battles.
6. **Underground layer** (§4 v0.55; review D12). It is approved, so the draft's surface fallbacks are dropped. Climaxes use the catacombs, ice caves, tombs, mine, river caves, hollow core, metro and primordial caverns.
7. **Hall counts** (owner answer M4 a): 6 per standard region, and 5/7/5 in the advanced regions, 47 in total. Hall themes mix types and philosophies (§21 v0.41) and come from the world-regions sketches.
8. **League terms.** The design document's functional terms become "hall", "hall master", "High Council" and "championship" here.
9. **Clue ids** use the contracts' kebab-case ids (`starfall-mosaic`, not the draft's underscores).

No other contradiction was found.

---

## 10. Data, and who writes what next

| File           | Holds                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `arc.ts`       | the chapter ladder, the beat windows, and per region the premise, hall themes, clue and handoff |
| `factions.ts`  | the factions and each region's local and global factions                                        |
| `rivals.ts`    | the roster (five), rival slots, constraints (none), anchors and the warm-regard threshold       |
| `tone.ts`      | the tone lint's banned words                                                                    |
| `cast/<id>.ts` | one file per major character: speaker, voice note, three sample boxes, beats or epilogue boxes  |

Scene tracks write scenes against these ids:

- S3: hub chapters and debriefs;
- S4 and S5: standard regions;
- S6: advanced regions;
- S7: rival beats, flavour lines and championship lines.

A new speaker who is not a major character needs no cast file, only a voice note in the scene track's own folder.
