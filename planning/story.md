# Story — planning draft

## 1. Scope

**Covers:** the global mystery and its chapter ladder; the five factions; the professor and the global university; the persistent rivals' personalities and arcs; each Region's local conflict; the cast; and the tone guide for dialogue and cutscenes. It also covers the story logic that decides which scene plays when: chapter resolution, rival scheduling, the objective line and story-flag integrity. All story content is data: scripts, cast and cutscene cards.

**Leaves to others:**
- **world-regions:** the script interpreter (`EventCmd`, triggers, quests), Area maps, the travel desk and expedition lock. Story writes scripts against that interpreter; it does not run them.
- **trainers-competition:** rival rosters, the career simulation, rankings, championship stages and story-battle Trainer teams. Story gives personalities, arc beats and lines.
- **creature-design:** the Firstborn and faction signature Kindrels. Story gives briefs only.
- **ui-ux:** the dialogue box, choice menu, cutscene player and objective display.
- **combat:** special battle formats such as boss or guard-an-ally.
- **architecture-tooling:** the save slices, registry glob, string tables and lint harness.
- **creatures-progression:** EP, Expertise and evolution rules. The lore must agree with them but never changes them.

## 2. Binding inputs

- §7 v0.44: three narrative layers. These are distinct regional stories; regional villain organisations with believable, independent motives; and a global mystery across all eight Regions that may connect factions, which may oppose one another. The first five stories work in any order; the last three are sequential and end in the global conflict.
- §3 v0.3: the advanced Regions advance the global story in a causal order. Narrative is the reason for the fixed order, not a level gate.
- §3 v0.7: core story, halls and the full championship are required before onward travel.
- §3 v0.4: story and villain battles accept Kindrels from any Region.
- §4 v0.54: the line-up and its hooks. Sky Shelf holds the Ascendancy's forced-evolution laboratories. Iron Capital is the Dominion's industrial capital, where Kindrels are conscripted. First Wilds is the primordial land where Kindrels began, and holds the finale and the global championship.
- §4 v0.42/v0.43: Regions are distinguished by culture, history and local stories, not by one dominant theme.
- §6 v0.39: rivals share the goal of world number one but have distinct philosophies. They travel independently and meet often at a global university, under an original professor. There is no shared headquarters.
- §6 v0.8/v0.9: rivals can exceed champions, and their final-stage presence varies with their own progress.
- §7 PROPOSAL, adopted with changes (see §3.2): faction working names and motives; regional plots need not have villains; the mystery covers evolution, Expertise, origins and manipulation.
- §23 v0.45: the global championship and legendary encounters belong to the endgame.
- R05, §12 v0.24/v0.51: evolution is voluntary and EP comes from battle and exploration only. The lore must agree.
- §20: Fair AI. Story bosses never cheat.
- §26 and CLAUDE.md: no franchise names. Original dialogue, world and names.
- §4 v0.54 underground layer (pending): story climaxes use it, with surface fallbacks (see Risks).

## 3. Design

### 3.1 The global mystery (recommended Option A, "Starfall"; see Q1)

**The question the player carries:** *Why are Kindrels the only living things that change themselves?* No other animal adapts within its own life (Expertise) or reshapes its body (evolution).

**The answer, revealed in layers:**
1. **Origins.** Long ago a star-stone fell where First Wilds now lies: the Starfall. Life that grew around it carries a trace of it, called the spark. Kindrels are those descendants. Astra Kindrels are the closest to the source, and Astra stone is the star's flesh. Sky Shelf's islands are fragments of it that never came down.
2. **Expertise.** The spark remembers what a Kindrel faces. This is why Expertise is earned only in real battle and only against what was faced.
3. **Evolution.** When enough experience gathers (EP), the spark can reshape the body, and the Kindrel must accept the change. This is the lore behind voluntary evolution and EP from battle and exploration.
4. **Manipulation.** Forcing the spark with Astra stone produces a change without the experience behind it. The result is strong, brittle and blank. This has happened before: the Canopy Ruins' builders tried it and their civilisation fell. Now the Ascendancy does it with the professor's old method, and the Dominion buys the results.
5. **The finale.** The Dominion tries to force the source itself at First Wilds, which would push every Kindrel in the world at once. The Firstborn, the first Kindrel, refuses. Its answer is the game's thesis: *change can be earned, never given.*

Kindrels were never designed by anyone. The wonder is natural and the wrongdoing is human and recent. This keeps the "lifelong companions" pillar intact.

### 3.2 Factions

Every faction has a plausible concern, a questionable method and a leader the player meets.

| Faction | Concern | Method | Leader (working name) | Where met |
|---|---|---|---|---|
| **Ascendancy** | Civilisation stalls; stronger Kindrels can lift people out of hardship | Forced evolution with Astra stone; mining the islands' cores | Dr Severin Strand, the professor's former research partner | foreshadowed in Starwell as "the buyer S."; Sky Shelf; amends in First Wilds |
| **Liberation Front** | Kindrels that adapt are persons; ownership and competition are wrong | Releases and sabotage | Tamsin Hale, a former Fjord Isles champion who quit | Fjord Isles; uneasy ally in Iron Capital |
| **Dominion** | Eight Regions need one order and one defence | Conscripting Kindrels; buying forced-evolved stock; Project Rootstock | Marshal Idris Kael | survey teams glimpsed in the Canopy Ruins; Iron Capital; First Wilds boss |
| **Continuum** | Bodies fail; overcome ageing and illness | Extracting the spark from long-lived Kindrels to give it to humans | Halvard Ness, a gentle physician who is himself dying | Terrace Highlands; First Wilds |
| **Preservation Order** | Development destroys ecosystems | Sabotage; sealing places off | Steward Ysolde Brae; the Order secretly guards First Wilds | Tidewater Delta; First Wilds |

**Change from the §7 proposal:** in the standard Regions, three factions run local plots and two plots have no villain (Starwell, Canopy). The Ascendancy and the Dominion appear in the standard Regions only as foreshadowing, so that their reveals in Sky Shelf and Iron Capital land properly. This respects "not every regional plot requires villains."

### 3.3 The university and the professor

**Meridian University** (working name) is a neutral international university on an island hub Area (`hub/`). Every expedition starts and ends at its travel desk, which is world-regions' gate. It hosts the *Kindrel Atlas Project*, which the player and every rival join on day one. The global chapters play here.

**Professor Margo Ashdown** (working name) is a field ecologist, warm, dry-humoured and more often muddy than tidy. She never gives orders. She asks questions and lets students reach the answers. Her secret: twenty-five years ago she and Strand published the resonance method that showed Astra stone could accelerate change. She withdrew it. Strand did not. Her insistence that "a Kindrel decides when it changes" is her penance. She is a mentor, not a quest-giver: she never battles in the main story. Her one battle is an optional post-game exhibition (trainers-competition).

### 3.4 Global chapters, keyed to the expedition count

`expeditions` is the number of completed Regions. Each chapter plays once, the first time the player enters the hub with that count.

| Ch | Count | Interlude (human plot ladder) |
|---|---|---|
| 0 | 0 | Enrolment. The player meets Ashdown and the five rivals, joins the Atlas Project and chooses a first Region. A news board establishes faction unrest worldwide. |
| 1 | 1 | First symposium. The rivals compare notes. Theo asks about "the Ashdown–Strand paper" and Ashdown deflects. |
| 2 | 2 | The archive is broken into and the withdrawn paper stolen. Liberation Front pickets wait at the gate, and Nadia talks to them. |
| 3 | 3 | The first world rankings are posted (data from trainers-competition). A Front protest disrupts the ceremony and Nadia leaves with them. |
| 4 | 4 | Ashdown confesses the paper's history. Kasimir receives a conscription notice for his family's Kindrels. |
| 5 | 5 | Convergence. The five clues together locate Sky Shelf, a distress call arrives from the islands, and the university charters a crossing. |
| 6–8 | – | Sky Shelf, Iron Capital and First Wilds. Each ends with a short hub scene. |
| 9 | 8 | Global championship at the World Arena, then the epilogue. |

**Clue debriefs.** Separately, each standard Region yields one clue. The first time the player returns with a clue, Ashdown debriefs it at the Atlas board. Debriefs depend only on their own clue, so they never assume order. Ashdown's lines have three variants by how many clues are on the board (1, 2–4, 5). Chapter 5 is the only scene that combines clues, and by then all five exist.

| Clue | Region | What it shows |
|---|---|---|
| `starfall_mosaic` | Tidewater | catacomb mosaics: a falling star, and Kindrels changing shape around it |
| `elder_resonance` | Terrace | an ancient Kindrel's long life is tied to Astra crystal in its body |
| `star_chart` | Starwell | the observatory's old charts: the Starfall's path, and pieces "that stayed in the sky" |
| `isolated_lineage` | Fjord | sea-cave Kindrels that evolved differently in isolation: evolution follows experience |
| `loom_engine` | Canopy | the ruin-builders' engine for forcing change, and an inscription naming First Wilds |

### 3.5 Any-order rules for the standard Regions

1. No standard Region's core story reads or sets another Region's flags. A lint enforces this.
2. Local characters have **reputation variants** at a few key moments, chosen by tier: tier = `newcomer` at count 0–1, `known` at 2–3, `renowned` at 4.
3. Rival appearances are filled by a **scheduler** keyed to expedition index, not to Region (§3.7).
4. Faction foreshadowing is written so it works without explanation. For example, "the buyer S." in Starwell makes sense whether or not Ashdown has confessed. If the player has already seen Chapter 4, one optional line acknowledges it.
5. Level-dependent content (NPC evolution stage, AI tier) comes from world-regions and trainers-competition scaling. Story places battles at relative story positions only (§10 v0.51).

### 3.6 Regional stories

Every standard Region uses the same five-beat spine: **Arrival → Problem → Escalation → Confrontation (boss battle) → Resolution**, with halls in between. The core story is done when the flag `story:<region>:done` is set.

**Tidewater Delta — "The Sluice" (Preservation Order).**
- The Lantern Market guild is building tidal sluice gates to stop the floods that wreck the stilt towns.
- An Order cell under lieutenant Bram Teague sabotages the gates, because the sluices would starve the mangroves and the reed-maze nurseries of silt. Both sides are right.
- **Escalation:** the Order floods the Stiltmoor catacombs, trapping workers and Kindrels, and the player leads the rescue.
- **Confrontation:** Teague, at the sluice on the spring tide.
- **Resolution:** the ancestors' catacomb sluices let silt pass, and a compromise design follows. Steward Brae appears once, at a distance, to retrieve Teague: "We'll speak again, somewhere older than this."
- **Clue:** the catacomb mosaic.

**Terrace Highlands — "The Patient One" (Continuum).**
- Mistcloister's monks keep the Elder, a Kindrel said to be four centuries old, which by tradition has never been asked to evolve.
- Halvard Ness comes in person to study it. His acolytes' extraction rig heats the ice caves while the Mirrormere glacier lake is already swelling.
- **Escalation:** the ice dam cracks, and the player helps Passgate evacuate Ropehang.
- **Confrontation:** Ness's lead acolyte, then Ness himself, who stops when he sees the cost but does not give up his goal.
- **Clue:** the Elder's resonance.

**Starwell Desert — "Stone Rush" (no villain).**
- Astra stone turns up in the meteor crater, and prospectors flood in. The digging cracks the tombs and the old wells that feed the salt lake.
- Observatory astronomers and prospector boss Dez Moreno clash, and the caravan town Duneward has to move.
- Every crate ships to a buyer who signs only "S."
- **Escalation:** the tomb guardian, an ancient Kindrel, wakes and rages.
- **Confrontation:** the guardian, a wild boss with an optional capture after the story (endgame legendary rules).
- **Resolution:** a stone charter, written with the player's help.
- **Clue:** the star chart.

**Fjord Isles — "Dark Beacon" (Liberation Front).**
- Tamsin Hale's Front frees Beaconholm's lighthouse Kindrels. A lighthouse goes dark and a ferry runs aground.
- The player also finds that a fishing cartel works Kindrels to exhaustion in the old copper mine. The Front is right about that.
- **Confrontation:** a Front lieutenant at the drowned church, then Hale on the beacon.
- **Resolution:** Hale escapes but gives the player her respect. The mine is shut, and keepers' Kindrels may now choose their shifts (a flavour system).
- **Clue:** the isolated lineage.

**Canopy Ruins — "The Loom" (no villain; Dominion foreshadowing).**
- A sinkhole collapse at Sinkward exposes the ruin-builders' Loom engine, which reactivates. Wild Kindrels nearby change too fast and wrongly, and the great canopy migration stalls.
- A university dig team, led by Ashdown's former student Dr Imani Achterberg, works the site. A polite "Ministry of Works" survey crew quietly maps it: the Dominion.
- **Confrontation:** the Loom's guardian, a sad, ancient forced-evolved Kindrel, under the step-pyramid.
- **Resolution:** the engine is shut down, and the migration resumes as a set-piece cutscene.
- **Clue:** the Loom engine.

**Sky Shelf — "The Lift" (advanced 1; Ascendancy).**
- **Cause:** the five clues locate the Shelf, and the islanders' distress call arrives.
- **Problem:** the islands are sinking. The Ascendancy's Halo Spire academy sells forced evolution as progress, so workers' Kindrels in Lattice are forced to evolve while the islands' Astra cores are mined.
- Theo joins Strand's lab, tempted by the science.
- **Escalation:** the player infiltrates the labs and the hollow core.
- **Confrontation:** Strand. He reveals that every forced-evolved Kindrel ships to the Dominion's Ministry of Supply, and that Marshal Kael holds the Shelf's lift engines hostage.
- **Resolution:** Theo returns with the shipping ledger, which names Project Rootstock, a Dominion plan to reach the source in First Wilds. Mining stops and the Shelf stabilises.
- **Effect on Iron Capital:** the ledger is the evidence that makes Iron Capital the next step, and freeing the lifts opens the air route there.

**Iron Capital — "Conscription" (advanced 2; Dominion).**
- **Cause:** the ledger.
- **Problem:** a lottery takes household Kindrels into service. Kasimir's father is a depot officer. The Front (Hale and Nadia) hides in the metro and plans a mass release that would stampede the districts.
- **Escalation:** the player brokers a third way with Kasimir and gets the ledger to the clock-tower broadcast. Nadia breaks with Hale over the stampede plan and rejoins the rivals.
- **Confrontation:** depot battles, Kael's adjutant, then Kael at the Citadel, a boss Kael is willing to lose.
- **Resolution:** the Assembly censures Kael. He leaves with the Iron Fleet, forced-evolved conscripts and Strand's method for First Wilds.
- **Effect on First Wilds:** the fleet's charts, which Kasimir hands over, are the only route there, and Kael's flight is the reason to go.

**First Wilds — "Firstborn" (advanced 3; finale).**
- **Cause:** Kael's flight and the charts.
- **Arrival:** the Preservation Order turns out to be the Wilds' long-standing guardian, and Brae distrusts everyone. Ness arrives, still hoping. Strand comes to make amends.
- **Escalation:** the rivals, Hale, Brae and Strand form an alliance of necessity. The Dominion digs at the origin tree.
- **Confrontation:** Kael's fleet commanders, then Kael at the first nest. He is a recurring "willing-to-lose" boss.
- **Climax:** the Firstborn wakes. It is a story battle that cannot be captured; capturing it is an endgame legendary encounter. It shows that the spark answers lived experience, not force.
- **Resolution:** Kael surrenders. Ness accepts that the spark cannot be given to humans and finds peace. The Order opens the Wilds to the university as a shared reserve.
- **Then:** the regional championship, followed by the global championship at the World Arena as the competitive finale. The epilogue shows each rival's chosen future and the final world rankings.

### 3.7 Rivals and the scheduler

There are five rivals (working names; classes are candidates from §18). All of them want to be world number one.

| # | Rival | Personality | Philosophy | Arc |
|---|---|---|---|---|
| 1 | **Cassia Reyne** | prodigy | "Winning proves everything." | Unbeaten at first; loses to the player for the first time at her second appearance; then overtrains, and the Sky Shelf labs show her where that leads. She learns to train rather than prove. Anchor for the global championship final. |
| 2 | **Theo Brandt** | researcher | "Understand first." | Ashdown's assistant; tempted by Strand in Sky Shelf; returns with the ledger. |
| 3 | **Nadia Solis** | idealist | "Kindrels should choose." | Sympathises with the Front; leaves at Chapter 3; returns in Iron Capital after rejecting the stampede. |
| 4 | **Kasimir Volk** | pragmatist | "Rules keep people safe." | An Iron Capital native; the conscription notice at Chapter 4; in Iron Capital he chooses truth over loyalty. |
| 5 | **Rafe Mallory** | underdog | "Every day a bit better." | A late scholarship student; loses often early; holds the First Wilds camp together. Anchor for the global top 3. |

**Explorer and perfectionist** are absorbed into Theo's and Cassia's personalities.

**Scheduler.** Each standard Region has three rival slots: arrival, mid-story and pre-championship. At expedition index *i* (1–5), the rivals present are {*i*, *i*+1, *i*+2}, wrapping mod 5. Each rival therefore appears in exactly three standard Regions. Their arc advances by their own appearance number, so it is the same in any Region order.

| Rival | Present at index | Arc beats |
|---|---|---|
| Cassia | 1, 4, 5 | 1: dismissive · 2: first loss · 3: overtraining |
| Theo | 1, 2, 5 | 1–3 |
| Nadia | 1, 2, 3 | her last standard appearance comes before Chapter 3, when she leaves |
| Kasimir | 2, 3, 4 | 1–3 |
| Rafe | 3, 4, 5 | 1–3 |

**Worked example:** the order Fjord, Canopy, Tidewater, Starwell, Terrace.
- Fjord (index 1): Cassia, Theo and Nadia.
- Canopy (2): Theo, Nadia and Kasimir.
- Tidewater (3): Nadia (beat 3), Kasimir and Rafe.
- Starwell (4): Kasimir, Rafe and Cassia. This is Cassia's beat 2, her first loss, so it happens in Starwell.
- Terrace (5): Rafe, Cassia and Theo.

**Content per rival:** beat scripts are Region-neutral. Each rival also has one flavour line per standard Region (25 lines), for example "Theo is timing the observatory's clock against the sun", which ties a beat to the place.

**Championship lines.** trainers-competition decides who reaches the final stage (§5 v0.9). Story supplies pre- and post-battle lines keyed to (rival, beat reached), plus a generic fallback. **Anchors** are soft requests that the career simulation weights so a rival usually reaches a scripted stage. Every anchored scene still has a fallback.

### 3.8 Tone guide

- **Voice:** warm, curious and wry, with honest weight at a few moments. The register is a good field-trip story told by people who like each other, never grimdark and never twee.
- **Villains** argue their case in one clear sentence that a ten-year-old can follow. No cackling. Each leader gets at least one scene where they are right about something.
- **Violence:** no one dies on screen. Harm to Kindrels is shown through exhaustion, fear and blank forced-evolved eyes, never gore. Loss is shown through absence and memory.
- **Dialogue boxes:** 1–3 lines, at most 90 characters a line (the MVP rule, which a lint enforces). At most 6 boxes before the player acts again, except in cutscenes.
- **Cutscenes:** at most 8 cards, skippable, with a one-card recap shown when skipped. Use them for big turns only: about 2 per standard Region, 4 per advanced Region and 10 for the finale.
- **The player character** is mostly quiet, with occasional 2–3 option tone choices (earnest, wry, firm). Choices change only the next line and a rival-regard flavour counter. There are no branching plots.
- **Character speech:**
  - Ashdown asks questions.
  - Cassia speaks in short declaratives.
  - Theo hedges with numbers.
  - Nadia says "we".
  - Kasimir cites rules, then their reasons.
  - Rafe jokes at his own expense.
- **Banned:** franchise names, catchphrases or league terms; real-world slurs; real nations or religions (the monasteries' faith is invented and treated with respect); tutorial voice inside drama scenes (tutorials belong to ui-ux pop-ups).
- **Mechanics in lore:** words like "Expertise", "EP" and "Calls" are used in-world exactly as the UI uses them.

## 4. Contracts

**This area provides:**

```ts
// src/story/types.ts
export type RivalId = 'cassia'|'theo'|'nadia'|'kasimir'|'rafe';
export type FactionId = 'ascendancy'|'liberation'|'dominion'|'continuum'|'preservation';
export type ClueId = 'starfall_mosaic'|'elder_resonance'|'star_chart'|'isolated_lineage'|'loom_engine';
export type GlobalChapter = 0|1|2|3|4|5|6|7|8|9;
export type RepTier = 'newcomer'|'known'|'renowned';
export type RivalSlot = 'arrival'|'mid'|'preChampionship';

export interface SpeakerDef { id: string; name: string; faction?: FactionId; portrait: string; voiceNote: string }
export interface StoryScene {            // a script plus its gating
  id: string; region: RegionId | 'hub';
  when: string;                          // flag expression (world-regions' language)
  script: EventCmd[];                    // world-regions' command type
  sets: string[];                        // flags this scene sets (for the lint)
}
export interface RivalBeat { rival: RivalId; beat: 1|2|3; scene: string; champLines: { pre: string[]; post: string[] } }
export interface ChapterDef { ch: GlobalChapter; atCount?: number; scenes: string[] }

export function expeditionCount(rs: RegionStateMap): number;
export function pendingGlobalChapter(s: StoryState, rs: RegionStateMap): GlobalChapter | null;
export function rivalsAt(index: 1|2|3|4|5): RivalId[];                // the rotation rule
export function rivalBeatAt(r: RivalId, index: number): 1|2|3|null;
export function repTier(count: number): RepTier;
export function nextObjective(s: StoryState, rs: RegionStateMap): { text: string; at: AreaId } | null;
export function isCoreStoryDone(r: RegionId, flags: Flags): boolean;  // read by the travel gate
export const STORY_ANCHORS: { rival: RivalId; region: RegionId | 'global'; stage: 'final'|'top3' }[];
```

**This area needs:**
- **world-regions:** `EventCmd`, the `EventRuntime` interpreter, the flag-expression evaluator, `AreaId`/`RegionId`, triggers, and the hub Area with the travel desk calling `pendingGlobalChapter`.
- **trainers-competition:** `TrainerId` for story bosses, `onChampionshipComplete`, the ranking snapshot for Chapter 3 and the epilogue, `finalStageRivals(region)`, and anchor weighting.
- **ui-ux:** `showDialogue`, `showChoice`, `playCutscene(CutsceneDef)` with skip and recap.
- **combat:** battle formats `boss` and `guardAlly`, and a non-capturable story wild battle.
- **creature-design:** briefs delivered for the Firstborn, the Elder, the tomb guardian, the Loom guardian, and one signature family per faction leader.
- **architecture-tooling:** a `StoryState` save slice `{ flags, clues: ClueId[], chaptersSeen: number[], rivalRegard: Record<RivalId, number> }`, the string-table loader and the lint runner.

## 5. Code ownership

```
src/story/            types.ts, chapters.ts, rivals.ts (scheduler), objectives.ts, reputation.ts, anchors.ts
src/story/lint/       flag integrity, cross-Region isolation, tone lint (line length, banned words), speaker check
content/story/cast/   speakers, factions, rivals (personality, voice notes)
content/story/hub/    chapters 0–9, clue debriefs
content/story/<regionId>/   scenes, cutscenes, rival flavour lines (one track per Region)
content/story/bible.md      canon facts every track must respect (the only prose file)
tests/story/          permutation and playthrough tests
```

Region tracks own `content/regions/<id>/`. Story scenes attach to their triggers by id, so neither area edits the other's files. **Needs agreement with world-regions**, which wrote "story owns the scripts" while also placing `scripts/**` under each Region folder.

## 6. Build tracks

| Track | Goal and owned files | Depends on | Acceptance | Model |
|---|---|---|---|---|
| **S1 Story logic** | `src/story/**`, `tests/story/` | EventCmd and flag-expression types (fakes allowed) | All 120 standard orders: every rival hits beats 1–3 exactly once and Nadia's beat 3 comes before Chapter 3. A stub playthrough (every battle won) reaches the epilogue in all 120 orders with no stuck objective. Every flag read is set somewhere. No standard Region reads another's flags. | Opus |
| **S2 Bible and cast** | `content/story/bible.md`, `cast/` | none | Every speaker in any scene exists. The tone lint passes (≤ 90 characters, ≤ 3 lines, no banned words). The owner approves the bible. | Opus |
| **S3 Hub and chapters** | `content/story/hub/` | S1 types, S2 | Chapters 0–9 and 5 debriefs × 3 variants; the integration test plays each chapter at its count. | Opus |
| **S4 Pilot Region (Tidewater)** | `content/story/tidewater/` | S1, S2, world-regions Area ids | The full five-beat spine plays at counts 0 and 4. It sets `story:tidewater:done`, gives its clue and fills all 3 rival slots from the scheduler. | Opus |
| **S5a–d Other standard Regions** | one folder each | the S4 conventions | Same as S4, run in parallel. | Sonnet, plus an Opus review pass |
| **S6 Advanced Regions** | `skyshelf/`, `ironcapital/`, `firstwilds/` | S2 bible (fixes causal facts) | Each consumes the previous Region's handoff flag (`ledger`, `fleet_charts`) and the finale reaches the global championship hook. | Opus |
| **S7 Rival content** | `content/story/cast/rivals/`, flavour lines | S1 scheduler | 5 × 3 beat scenes, 25 flavour lines, championship lines and fallbacks. | Opus |

S1, S2 and S7 can start at once. S4 waits for world-regions' pilot Area ids, using placeholder ids validated later. S5 follows S4. S6 can be written in parallel once the bible is approved.

## 7. Decisions (minor)

- D1. Story content is data in TypeScript, auto-registered with a glob, the pattern proven in the MVP. Type-checked and diffable.
- D2. The MVP's objective table pattern ("Next:" with a flag test) is adopted, because it stopped stuck objectives in the MVP.
- D3. Chapters fire on the next hub entry at a new count. The hub is the travel desk all expeditions pass through, so no extra gating is needed.
- D4. Two kinds of hub scene, clue debriefs keyed to the clue and interludes keyed to the count, so no scene depends on Region order.
- D5. The rival rotation is keyed to expedition index. This gives every order the same arc length with 15 slots and no gaps.
- D6. The Firstborn cannot be captured in the story; capture is an endgame legendary encounter (§23 v0.45). This avoids trivialising the finale.
- D7. Cast, place and faction names are working names; place names follow world-regions §9, and the faction names keep §7's.
- D8. Story bosses use Fair AI and the standard eligibility rules (§3 v0.4, §20); there are no forced-loss battles.

## 8. Questions for the owner

**Q1. Global arc (story direction).**
- **(A) Starfall.** Natural origin, human manipulation (as above). Hopeful, and it keeps the companion pillar. Every mechanic (Expertise, EP, voluntary evolution) becomes lore. Moderate twist.
- **(B) The Shapers.** Kindrels were engineered by an ancient people as living tools, and the Continuum is their heir trying to restart the work. Bigger twist and darker. It risks making companions feel like artefacts, and the "manipulation" answer swallows the "origins" one.
- **(C) The Ledger.** The manipulation is institutional: the world ranking network quietly feeds battle data and top Kindrels to the Dominion, so the championship itself is suspect. Grounded and topical, but it sours the rivals' dream and the championship pillar, and says little about origins.

**Recommend A.** Optionally borrow C's idea that the Dominion scouts using championship records, as an Iron Capital sub-thread.

**Q2. Number of persistent rivals.**
- (a) 3: deeper arcs, fewer scenes.
- (b) 5: covers five philosophies, and the rotation fits exactly.
- (c) 7: every personality listed in §6, but thinner arcs and about 40% more rival content.

**Recommend (b).**

**Q3. Endings.**
- (a) One ending with flavour choices.
- (b) Two or three endings decided by choices with factions.

**Recommend (a).** Endings multiply finale content and testing. Choice weight comes instead from the rivals and from faction leaders' epilogue lines.

**Q4. Faction distribution in the standard Regions.**
- (a) As proposed: three factions run local plots, two plots have no villain, and the Ascendancy and Dominion are foreshadowed.
- (b) Each of the five standard Regions has its own faction.

**Recommend (a).** It honours "not every plot needs villains" and protects the advanced Regions' reveals.

## 9. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| An any-order story feels generic because Regions cannot reference each other | Medium | Reputation tiers, scheduler flavour lines and clue debriefs give continuity; the permutation test checks coherence |
| The underground layer is rejected and climaxes lose their venues (catacombs, tombs, hollow core, metro) | Low–Medium | Each climax has a named surface fallback in the bible (sluice tower, crater rim, lab spire, depot yard) |
| The career simulation keeps anchored rivals out of their scripted stages | Medium | Soft anchors plus a fallback line for every anchored scene |
| Dialogue written by parallel tracks drifts in voice | High | One bible, voice notes per speaker, the tone lint, and an Opus review pass on the S5 tracks |
| The lore contradicts mechanics (for example, forced evolution implying a buyable EP shortcut) | Low | The bible's mechanics-lore table is reviewed by creatures-progression; forced evolution exists only for NPCs and is never a player mechanic |
| Story beats echo franchise plots (a professor's starter, an evil team per Region) | Medium | No starter-from-professor scene (the Atlas Project gives field kits); faction plots vary (two have no villain); originality review gate |
| Sensitive themes (conscription, illness, sacred sites) are handled poorly | Low–Medium | Invented faiths and states; illness is shown with dignity; the tone guide's "right about something" rule |

**Confidence:** high in the structure (chapter ladder, scheduler, any-order rules); medium in the plot specifics, which depend on the owner's answer to Q1.
