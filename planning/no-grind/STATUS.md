# Track NO-GRIND: status

## The arrival checks on every difficulty (measurement only; base integ-w37 @ 129e9426)

Both models (natural, with two incidental wild battles before each trainer; content-only, with none) were run at casual, normal, hard and master. `naturalCampaign` and `contentOnlyCampaign` take the difficulty, and `tests/sim/no-grind` has two cases per difficulty: natural arrival between ace − 4 and the Solid limit, and content-only arrival at least ace − 4. **All eight cases pass; nothing is pinned.** On this base Sky Shelf's content-only pin is gone (LEADERS-SKY-SHELF added five route trainers before Updraft Hall).

| Difficulty | Natural: Masterful / Solid / Overpowered | Mean over the ace | Natural under the floor | Natural over the Solid limit | Content-only under the floor | Smallest content-only gap |
|---|---|---|---|---|---|---|
| casual | 42 / 5 / 0 | 6.5% | 0 | 0 | 0 | 0 |
| normal | 42 / 5 / 0 | 6.5% | 0 | 0 | 0 | 0 |
| hard | 42 / 5 / 0 | 6.4% | 0 | 0 | 0 | 0 |
| master | 42 / 5 / 0 | 6.4% | 0 | 0 | 0 | 0 |

**What changes between difficulties.** NPC levels do not scale with difficulty: `DIFFICULTY_LEVEL_FACTOR` is 1000‰ on all four. The only XP-relevant difference is the first-leg ease (k = 0, story position ≤ 200, casual and normal only), which takes NPC levels ×0.9 and caps teams (masters 3, route trainers 1–2). On hard and master the first leg fields its authored teams at full level. So casual equals normal and hard equals master, and 44 of 47 halls are identical on all four. The three that move (†) are all Tidewater (k = 0):

| Hall | Casual / Normal: ace, natural, content | Hard / Master: ace, natural, content |
|---|---|---|
| tidewater-hall-stiltmoor | 7, 10 (Masterful), 7 | 8, 10 (Masterful), 8 |
| tidewater-hall-upriver-mill | 15, 15 (Masterful), 12 | 15, 16 (Masterful), 12 |
| tidewater-hall-headwater | 25, 32 (Solid), 27 | 25, 33 (Solid), 27 |

On hard and master the first master's ace is one level higher (8, not 7) and the full-level route trainers pay a little more XP. AI tier, kit, Calls and held items change with difficulty but are not in an XP-flow model. Every placed trainer is assumed beaten once.

**Per hall** (normal; † marks the three halls that differ on hard and master, shown above):

| k | Hall | Ace | Natural arrival (grade) | Gap to floor | Content-only arrival | Gap to floor |
|---|---|---|---|---|---|---|
| 0 | tidewater-hall-stiltmoor † | 7 | 10 (Masterful) | 7 | 7 | 4 |
| 0 | tidewater-hall-upriver-mill † | 15 | 15 (Masterful) | 4 | 12 | 1 |
| 0 | tidewater-hall-lantern-market | 18 | 21 (Masterful) | 7 | 18 | 4 |
| 0 | tidewater-hall-saltreach | 22 | 27 (Solid) | 9 | 23 | 5 |
| 0 | tidewater-hall-headwater † | 25 | 32 (Solid) | 11 | 27 | 6 |
| 0 | tidewater-hall-cinderfen | 30 | 37 (Solid) | 11 | 31 | 5 |
| 1 | terrace-stepvale | 38 | 40 (Masterful) | 6 | 38 | 4 |
| 1 | terrace-mistcloister | 43 | 47 (Masterful) | 8 | 44 | 5 |
| 1 | terrace-icefall | 48 | 53 (Solid) | 9 | 49 | 5 |
| 1 | terrace-ropehang | 51 | 55 (Masterful) | 8 | 51 | 4 |
| 1 | terrace-cinder | 55 | 61 (Masterful) | 10 | 57 | 6 |
| 1 | terrace-saltstair | 60 | 72 (Solid) | 16 | 66 | 10 |
| 2 | starwell-canyonmouth | 75 | 76 (Masterful) | 5 | 74 | 3 |
| 2 | starwell-grassreach | 82 | 86 (Masterful) | 8 | 82 | 4 |
| 2 | starwell-nightwatch | 87 | 92 (Masterful) | 9 | 87 | 4 |
| 2 | starwell-fogwharf | 91 | 97 (Masterful) | 10 | 93 | 6 |
| 2 | starwell-ember | 96 | 105 (Masterful) | 13 | 101 | 9 |
| 2 | starwell-starwell | 100 | 110 (Masterful) | 14 | 105 | 9 |
| 3 | harrow-hall | 111 | 109 (Masterful) | 2 | 109 | 2 |
| 3 | pinecrest-hall | 118 | 117 (Masterful) | 3 | 116 | 2 |
| 3 | windroost-hall | 125 | 128 (Masterful) | 7 | 123 | 2 |
| 3 | beaconholm-hall | 131 | 135 (Masterful) | 8 | 129 | 2 |
| 3 | steamholt-hall | 142 | 150 (Masterful) | 12 | 144 | 6 |
| 3 | northsound-hall | 147 | 155 (Masterful) | 12 | 151 | 8 |
| 4 | canopy-rootfall | 153 | 154 (Masterful) | 5 | 151 | 2 |
| 4 | canopy-pyramid | 160 | 163 (Masterful) | 7 | 157 | 1 |
| 4 | canopy-highbough | 165 | 167 (Masterful) | 6 | 162 | 1 |
| 4 | canopy-reefmouth | 170 | 175 (Masterful) | 9 | 168 | 2 |
| 4 | canopy-sinkward | 178 | 185 (Masterful) | 11 | 179 | 5 |
| 4 | canopy-caldera | 190 | 196 (Masterful) | 10 | 191 | 5 |
| 5 | starstone-hall | 206 | 203 (Masterful) | 1 | 202 | 0 |
| 5 | updraft-hall | 216 | 219 (Masterful) | 7 | 214 | 2 |
| 5 | mindforge-hall | 228 | 230 (Masterful) | 6 | 224 | 0 |
| 5 | twinstep-hall | 239 | 248 (Masterful) | 13 | 238 | 3 |
| 5 | wyrmrest-hall | 249 | 260 (Masterful) | 15 | 248 | 3 |
| 6 | iron-capital-metal | 270 | 270 (Masterful) | 4 | 267 | 1 |
| 6 | iron-capital-electric | 275 | 281 (Masterful) | 10 | 274 | 3 |
| 6 | iron-capital-poison | 282 | 289 (Masterful) | 11 | 281 | 3 |
| 6 | iron-capital-fighting | 286 | 296 (Masterful) | 14 | 286 | 4 |
| 6 | iron-capital-dark | 292 | 302 (Masterful) | 14 | 293 | 5 |
| 6 | iron-capital-doubles | 298 | 308 (Masterful) | 14 | 300 | 6 |
| 6 | iron-capital-fire | 304 | 313 (Masterful) | 13 | 304 | 4 |
| 7 | first-wilds-emberroot | 326 | 331 (Masterful) | 9 | 330 | 8 |
| 7 | first-wilds-stonecircle | 335 | 342 (Masterful) | 11 | 337 | 6 |
| 7 | first-wilds-mirror-lake | 344 | 357 (Masterful) | 17 | 348 | 8 |
| 7 | first-wilds-reedmouth | 353 | 368 (Masterful) | 19 | 357 | 8 |
| 7 | first-wilds-rootgather | 363 | 380 (Masterful) | 21 | 367 | 8 |

### What the grade and floor rules assume, by difficulty

1. **The ace is this save's built team** (`SliceGame.trainerTeamTop`, difficulty included). If difficulty ever scaled NPC levels, the grade would follow automatically. Today it scales nothing past the first leg, so the grade's yardstick is the same on all four difficulties.
2. **Levels are difficulty-neutral** (GDD §20 v0.2: difficulty comes from smarter AI, not stat inflation). The floor (ace − 4) and the Solid limit (ace + 4 steps) are therefore the same level targets on master as on casual.
3. **Every trainer is beaten once and XP comes from wins.** A lost battle pays XP only for foes that fainted. The arrival models assume no losses, so on hard and master, where the player loses more, real XP before a hall is somewhat lower: the content-only floor is optimistic there.
4. **The first-leg XP exemption** (active share 1 until the first crest) applies on every difficulty, but the first-leg *ease* applies only on casual and normal. On hard and master a first-time player meets full-level first-leg trainers with the same XP rules.

### Do the rules make sense on master?

- **The upper side (grade, Solid limit), yes as a measure, with one caveat.** It measures over-levelling, not skill, so it is the same yardstick on every difficulty. On master a player who grinds to make up for the smarter AI will see Solid or Overpowered and lose the 10% bonus. That is consistent with "grinding must not substitute for good decisions", but it makes master the difficulty where the grade bites hardest. The owner may want to know that before ruling.
- **The lower side (content-only arrival ≥ ace − 4), as a level check, yes; as a promise that the hall is winnable, no.** At ace − 4 against Master-tier AI with full kits, whether the hall can be won is a win-rate question the XP models cannot answer (SKILL-AUDIT's difficulty section measures it). With losses removing XP (point 3), master is also where the content-only arrival is most likely to be optimistic.
- Owner targets unchanged; nothing tuned.


## Owner decision v0.75: content, not wild battles, brings the player to level

Content-only run (`contentOnlyCampaign` in `tools/balance/xpflow.ts`): the XP-flow model with no optional wild battles. Trainers, story and faction trainers, hall trainers and masters are kept, and so are the catches (each walking habitat's first catch joins the hall team; a catch is not a grind battle). XP rules as built: 50% floor, factor 1.25, active share 0.6 after the first leg, hall-master cap 6. Nothing was changed to close a gap.

**Check** (`tests/sim/no-grind`, one case per region): every hall's content-only arrival is at least ace − 4. Seven regions pass. **Sky Shelf fails** and is pinned with `it.fails`; remove the pin once its content lands. The upper side stays the natural check (with incidental wild battles, at most the Solid limit).

**Share of the region's XP from wild battles in the current model** (two incidental wild battles before each placed trainer; whole hall team, up to the last hall's door): Tidewater 34.0%, Terrace 30.2%, Starwell 29.5%, Fjord 29.4%, Canopy 25.7%, Sky Shelf 28.8%, Iron Capital 25.7%, First Wilds 28.4%.

### Content brief for the region tracks

| Region (k) | Before which hall | Content-only arrival | Floor | Missing | Content needed (rough) |
|---|---|---|---|---|---|
| Sky Shelf (5) | Updraft Hall (hall 2) | 208 | 212 | 4 levels (≈ 4,200 XP for the top Kindrel) | about 5 more trainer battles of 3 Kindrels at about level 212 (band position ≈ 240‰), between Starstone Hall and Updraft Hall; or fewer, larger ones (story or faction set pieces). |

Rough estimate: each extra battle is valued at the active share (0.6), trainer factor 1.25, yield 1, with the top Kindrel active. It is cumulative from the region's start, so extra content before Starstone Hall counts too.

**On the floor exactly (gap 0; any later XP loss before them tips them):** Fjord's Pinecrest Hall (114 vs 114), Sky Shelf's Starstone Hall (202 vs 202) and Mindforge Hall (224 vs 224). Close (gap 1): Tidewater Upriver Mill, Fjord Beaconholm, Canopy Pyramid and Highbough, Iron Capital Metal. These regions would gain safety from one or two more trainers before those halls.

### Every hall (seed 2026-12-09)

| k | Hall | Content-only arrival | Master's ace | Floor (ace − 4) | Gap to floor | With incidental wilds (current model) |
|---|---|---|---|---|---|---|
| 0 | tidewater-hall-stiltmoor | 7 | 7 | 3 | 4 | 10 |
| 0 | tidewater-hall-upriver-mill | 12 | 15 | 11 | 1 | 15 |
| 0 | tidewater-hall-lantern-market | 18 | 18 | 14 | 4 | 21 |
| 0 | tidewater-hall-saltreach | 23 | 22 | 18 | 5 | 27 |
| 0 | tidewater-hall-headwater | 27 | 25 | 21 | 6 | 32 |
| 0 | tidewater-hall-cinderfen | 31 | 30 | 26 | 5 | 37 |
| 1 | terrace-stepvale | 38 | 38 | 34 | 4 | 40 |
| 1 | terrace-mistcloister | 44 | 43 | 39 | 5 | 47 |
| 1 | terrace-icefall | 49 | 48 | 44 | 5 | 53 |
| 1 | terrace-ropehang | 51 | 51 | 47 | 4 | 55 |
| 1 | terrace-cinder | 57 | 55 | 51 | 6 | 61 |
| 1 | terrace-saltstair | 66 | 60 | 56 | 10 | 72 |
| 2 | starwell-canyonmouth | 74 | 75 | 71 | 3 | 76 |
| 2 | starwell-grassreach | 82 | 82 | 78 | 4 | 86 |
| 2 | starwell-nightwatch | 87 | 87 | 83 | 4 | 92 |
| 2 | starwell-fogwharf | 93 | 91 | 87 | 6 | 97 |
| 2 | starwell-ember | 101 | 96 | 92 | 9 | 105 |
| 2 | starwell-starwell | 105 | 100 | 96 | 9 | 110 |
| 3 | harrow-hall | 109 | 111 | 107 | 2 | 109 |
| 3 | pinecrest-hall | 114 | 118 | 114 | **0** | 116 |
| 3 | windroost-hall | 123 | 125 | 121 | 2 | 127 |
| 3 | beaconholm-hall | 128 | 131 | 127 | 1 | 134 |
| 3 | steamholt-hall | 144 | 142 | 138 | 6 | 149 |
| 3 | northsound-hall | 150 | 147 | 143 | 7 | 155 |
| 4 | canopy-rootfall | 151 | 153 | 149 | 2 | 154 |
| 4 | canopy-pyramid | 157 | 160 | 156 | 1 | 163 |
| 4 | canopy-highbough | 162 | 165 | 161 | 1 | 167 |
| 4 | canopy-reefmouth | 168 | 170 | 166 | 2 | 175 |
| 4 | canopy-sinkward | 179 | 178 | 174 | 5 | 185 |
| 4 | canopy-caldera | 191 | 190 | 186 | 5 | 196 |
| 5 | starstone-hall | 202 | 206 | 202 | **0** | 203 |
| 5 | updraft-hall | 208 | 216 | 212 | **-4** | 213 |
| 5 | mindforge-hall | 224 | 228 | 224 | **0** | 225 |
| 5 | twinstep-hall | 238 | 239 | 235 | 3 | 244 |
| 5 | wyrmrest-hall | 248 | 249 | 245 | 3 | 257 |
| 6 | iron-capital-metal | 267 | 270 | 266 | 1 | 270 |
| 6 | iron-capital-electric | 274 | 275 | 271 | 3 | 281 |
| 6 | iron-capital-poison | 281 | 282 | 278 | 3 | 289 |
| 6 | iron-capital-fighting | 286 | 286 | 282 | 4 | 296 |
| 6 | iron-capital-dark | 293 | 292 | 288 | 5 | 302 |
| 6 | iron-capital-doubles | 300 | 298 | 294 | 6 | 308 |
| 6 | iron-capital-fire | 304 | 304 | 300 | 4 | 313 |
| 7 | first-wilds-emberroot | 330 | 326 | 322 | 8 | 331 |
| 7 | first-wilds-stonecircle | 337 | 335 | 331 | 6 | 342 |
| 7 | first-wilds-mirror-lake | 348 | 344 | 340 | 8 | 357 |
| 7 | first-wilds-reedmouth | 357 | 353 | 349 | 8 | 368 |
| 7 | first-wilds-rootgather | 367 | 363 | 359 | 8 | 380 |


## v0.72 regression (integ-w37): hall-master XP paid as if at most six

With v0.72's hall-master sizes (3, 3, 6, 6, 8, 8 in each region), the arrival check fell to 41 Masterful of 47 (needs 42): Ember Hall's eight-member team pushed the Starwell Dome's arrival to 111 against an ace of 100 (Masterful up to 110). Fix, general and not Starwell-only: a hall master's battle pays XP as if the master fielded at most six (`HALL_MASTER_XP_MEMBERS` = 6 in `src/engine/progression/xp/xp.ts`, applied in `applyBattle` for `kind: 'hall'` and in the XP-flow model). No owner rule changed: the 50% floor, the grades and the hall ladder are untouched, and no master's levels, size or forms.

| Hall-master XP cap | Masterful | Overpowered | Mean over the ace | Arrival window |
|---|---|---|---|---|
| none (8) | 41 | 0 | 6.3% | holds |
| **6 (built)** | **42** | 0 | 6.2% | holds |
| 5 | 42 | 0 | 6.2% | holds |
| 4 | 42 | 0 | 6.1% | holds |
| 3 | 42 | 0 | 5.9% | holds |

**v0.74 (advanced regions field eight at every hall):** on integ-w37 at b589d2f3 the advanced masters are not yet eight (Sky Shelf 3,3,6,6,8; Iron Capital 4,4,6,6,8,8,8; First Wilds 3,3,6,6,8), so the sim pads every advanced master to eight with copies of its own members (`setFlowPadAdvancedMasters`; a no-op once they land). With the cap at 6: 42 Masterful, 0 Overpowered, the window holds, all 17 advanced halls Masterful with at least 15 levels to the limit. Without the cap: 41. Caps 5 and 4: also 42. A test in `tests/sim/no-grind` keeps this checked.

Solid at 6: Tidewater's Saltreach, Headwater, Cinderfen; Terrace's Icefall, Saltstair. **Watch:** the Starwell Dome (110 vs 100), Terrace's Mistcloister and Cinder sit exactly on the Masterful limit at every cap from 6 down, so a later region change that adds XP before them can tip them; a smaller cap does not help those three, because their margin comes from route trainers, not masters.


## Built now (integrator ruling, 05:40 IST): owner's 50% floor, factor 1.25, active share 0.6 after the first leg

`src/engine/progression/xp/xp.ts`: `OVERLEVEL_XP_FLOOR` 0.5 (owner), `TRAINER_XP_FACTOR` 1.25, `ACTIVE_XP_SHARE` 0.6, `FIRST_LEG_ACTIVE_XP_SHARE` 1 (k = 0 until the region's first crest; `SliceGame.inFirstLeg()` → `applyBattle(..., { firstLeg })`), `BENCH_XP_SHARE` 0.3. The arrival-level check uses the integrator's window: from 4 levels under the master's ace to the Solid limit over it (an integrator ruling on the owner's "near the hall ace's level"; written today, it replaces this track's own stricter "never under the ace").

`npm run check` passes: curve1 (including `starwell-first-hall`), champion8, the economy and all other tests. e2e for the hall (record line, grade, player card) passes on all three projects.

**Arrival-level check** (natural play, 47 halls): mean 6.2% over the master's ace (v0.12: 20.1%); lowest −4 (Fjord's Harrow and Pinecrest, Sky Shelf's Starstone, Updraft and Mindforge arrive 1–4 under); highest inside the Solid limit. Grades 42 Masterful / 5 Solid / 0 Overpowered (v0.12: 17 / 14 / 16). Solid: Tidewater's Saltreach, Headwater and Cinderfen, Terrace's Icefall and Saltstair.

**curve1's naive first-time player** (first halls, within two tries; route losses): tidewater 98.3% (2.83), terrace 100% (3.85), starwell 100% (3.72), fjord 98.3% (3.37), canopy 100% (1.08). Main: 98.3 / 100 / 93.3 / 98.3 / 98.3%.

**Grinding far-weaker foes** (wild battles, 40 s each; reward at the floor):

| | At-level | Far below (floor) | v0.12, first region, 20 / 40 over |
|---|---|---|---|
| After the first leg (active 0.6) | 5 wins a level (3.3 min) | 10 wins (6.7 min, 0.11 h) | 18.8 wins (12.5 min, 0.21 h) / ≈ 55 wins (36 min, 0.61 h) |
| Inside the first leg (active 1) | 3 wins (2 min) | 6 wins (4 min, 0.07 h) | same |

Two hours on the first region's early routes from level 8–12 reaches 22–26 after the first leg and **32–36 inside it** (v0.12: 13–17). A first-leg grinder can therefore out-level the first hall heavily (ace about 7); the hall grade marks that win Overpowered and pays no bonus. The owner chose the 50% floor knowingly; reported, not asked.

The sections below are this track's history (25% floor, lever search, first ruling).


## Latest: integrator ruling (05:30 IST) tried — no setting passes the existing tests; build stays at 25%

Ruling: build the owner's 50% floor with trainer factor 1.25 and active share 0.6 (bench 0.3); the arrival-level check's window becomes "from 4 levels under the master's ace to the Solid limit over it" (an integrator ruling on the owner's "near the hall ace's level"); if curve1 fails at 0.6, try 0.7 or 0.65; if nothing passes, keep 25% and report.

With floor 0.5 and factor 1.25, measured on the game's own rules:

| Active share | Arrival window (−4 … Solid limit) | Mean over ace | Masterful | curve1 naive player: first hall within 2 tries (route losses) |
|---|---|---|---|---|
| 0.6 | **passes** (worst under: −4) | 5.1% | 43 | tidewater 95.0% (3.63), terrace 100% (4.87), **starwell 81.7% (4.72)**, fjord 86.7% (4.30), canopy 90.0% (1.40) |
| 0.65 | fails: Terrace Saltstair 74 vs ace 60 | 6.5% | 40 | tidewater 98.3%, terrace 100%, **starwell 86.7% (4.58)**, fjord 86.7%, canopy 95.0% |
| 0.7 | fails: Tidewater Headwater 34/25, Cinderfen 39/30, Terrace Saltstair 76/60 | 8.1% | 38 | tidewater 96.7%, terrace 100%, starwell 91.7% but **route losses 4.32** (limit 4), fjord 88.3%, canopy 95.0% |

`tests/sim/balance/starwell-first-hall.test.ts` requires ≥ 87% within two tries and ≤ 4 route losses a run: it fails at every setting. The arrival window needs an active share of 0.6 or less, curve1 needs 0.7 or more (and 0.7 still breaks the route-loss limit). The cause is the same as before: lowering the active share cuts the XP an under-levelled first-time player needs as much as the XP that over-levels a focused one.

So the build keeps the 25% floor, factor 1.5 and active share 1. The arrival check keeps its "never under the ace" window, which the 25% build meets; the ruled −4 window is noted for when the 50% floor is built. Options not tried (outside the ruling): ease Starwell's first leg again (the content ease from commit 28078fd: rope hand 130–160, mason 140–170, which took Starwell from 86.7% to 93.3% and route losses to 3.55 under the earlier rule) together with active share 0.6; or exempt the first region's first leg from the active-share cut.


## Latest: the 50% floor with other levers — no combination passes; build stays at 25%

The integrator asked to build the owner's 50% floor and meet the arrival-level check with other levers: (a) `TRAINER_XP_FACTOR` 1.5 → 1.25 or 1.0, (b) a smaller stall step, (c) a lower bench share, (d) less to the ace, more to the bench. Searched with the floor at 0.5 (`setFlowParams` in `tools/balance/xpflow.ts`; 78 combinations): trainer factor 1.5 / 1.35 / 1.25 / 1.1 / 1.0; step max(2, L/20), max(1, L/30), max(1, L/40); active share 1 / 0.95 / 0.9 / 0.85 / 0.8 / 0.75 / 0.7 / 0.65 / 0.6; bench share 0.2 / 0.3 / 0.5.

**None passes the arrival-level check as built** (every hall at or over the ace, at most four level steps over, mean under 10%, never over v0.12's arrival). The two failure modes pull opposite ways:
- *Far over* (> 4 steps): late halls of the early regions (Tidewater Headwater and Cinderfen, Terrace Saltstair), where many trainers sit far below the player and the 50% floor pays for all of them.
- *Under the ace*: the first halls of the regions entered at k = 3 and 5 (Fjord's Harrow and Pinecrest, Sky Shelf's Starstone, Updraft and Mindforge), where a fresh team catches up on XP from stronger foes. The trainer factor and the active share cut that catch-up as much as the over-levelling.
- (b) makes it worse: with the floor at 50% the stall only acts between the grace and the floor, so a smaller step just reaches the floor sooner and shrinks the grade margins. (c) does not move the ace at all.

| Floor 50%, with… | Mean over ace | Masterful | Far over | Under the ace |
|---|---|---|---|---|
| nothing else (factor 1.5, active 1) | 20.7% | 27 | 13 halls | 0 |
| factor 1.25 | 16.8% | 30 | 11 | 0 |
| factor 1.5, active 0.9 | 17.2% | 29 | 11 | 0 |
| factor 1.5, active 0.85 | 15.2% | 31 | 8 | 1 (Harrow 110/111) |
| factor 1.0, active 0.7 | 5.7% | 41 | 0 | 5 (by 1–3 levels) |
| **best: factor 1.25, active 0.6** (any bench share) | **5.1%** | **43** | **0** | **5: Harrow 109/111, Pinecrest 116/118, Starstone 203/206, Updraft 212/216, Mindforge 225/228** |
| floor 25% (built) | 9.1% | 38 | 0 | 0 |

The best combination misses only "at or over the ace", by 1–4 levels at five halls. curve1, champion8 and the economy were not run for it, since it fails the check anyway; a 0.6 active share would also slow the curve1 naive player, who is under-levelled. Possible ways through, for the owner/integrator (not done): let the check allow arrival a few levels under the ace (the research's own window was −2 to +1); or a lever outside the list, such as the floor applying only to wild battles, or a smaller trainer factor only against weaker trainers.

**Grinding far-weaker foes, time per level** (wild battles; trainer factor and bench share do not apply; 40 s a battle; at-level 3 wins = 2 min):

| | k0: 20 over (own 37 vs 17) | k0: 40 over (own 57 vs 17) | k7: 40 over (own 382 vs 342) |
|---|---|---|---|
| v0.12 | 18.8 wins, 12.5 min | ≈ 55 wins, 36 min | 3.9 wins, 2.6 min |
| floor 25% (built) | 12 wins, 8 min | 12 wins, 8 min | 12 wins, 8 min |
| floor 50% | 6 wins, 4 min | 6 wins, 4 min | 6 wins, 4 min |
| floor 50%, active 0.6 | 10 wins, 6.7 min | 10 wins, 6.7 min | 10 wins, 6.7 min |

So at 50% grinding far-weaker foes costs at most 2× the at-level time (0.07 h a level), against v0.12's 0.2–0.6 h a level in the first region; at high levels v0.12 was already near the at-level rate (k7, 40 over: 0.04 h).


## Latest: the owner's 50% floor fails the arrival-level check — held, not built

Owner decision (relayed 2026-12-09, about 05:10 IST): XP floor 50% of the equal-level reward. Set `OVERLEVEL_XP_FLOOR = 0.5` and re-ran the sims. As instructed, no test was loosened. Six tests fail, so the code stays at 25% (the last state that passes `npm run check`), and the decision is recorded in GDD v0.70 as owner-decided but not built.

Failing at 50%:
- **Arrival-level check:** `brings the hall team to every hall at or over the ace, within four level steps` (Lantern Market: 11 over against a limit of 8) and `pulls the over-levelled arrivals of v0.12 back toward the band` (mean 20.7%, limit 10%).
- **Over-levelled grinding:** `is never cheaper than at-level, and never costs more than 4× the at-level wins` fails its k0 check (at +5 the cost is 6 wins a level, the test wants more than twice v0.12's 5.6).
- **Two-hour grind:** reaches 32–36 against the ≤ 25 bound.
- **XP unit tests:** two pin the 25% values (rewards at the floor; 12 wins a level). These would be rewritten for the new value, not loosened; that was not done while the targets above fail.

| Natural play (XP-flow model, 47 halls) | v0.12 | floor 25% (built) | floor 50% |
|---|---|---|---|
| Mean arrival over the master's ace | 20.1% | 9.1% | 20.7% |
| Worst | +53% | +29% (2 levels) | +96% (Headwater: 49 vs 25) |
| Masterful / Solid / Overpowered | 17 / 14 / 16 | 38 / 9 / 0 | 27 / 7 / 13 |

At 50%, Overpowered under natural play: all of Tidewater after hall 2, all of Terrace after hall 1, Starwell halls 4–6, Fjord's last hall. Later regions (k ≥ 4) stay Masterful or Solid: there the 5% grace covers most route foes.

Grinding far-weaker foes against v0.12 (the "known conflict"):

| | v0.12 | floor 25% | floor 50% |
|---|---|---|---|
| 2 h early routes (k0), from level 8–12, reaches | 13–17 | 20–24 | 32–36 |
| Wins per level far over the wilds (at-level 3) | grows with the gap (k0 +20: 18.8) | ≤ 12 | ≤ 6 |

At 50% over-levelled grinding costs at most twice the at-level rate at any gap, and far-weaker foes pay up to three times what v0.12 paid. What would restore the arrival target at 50% is the integrator's call: e.g. the hall-grade margins, or XP-budget changes in the early regions' content. Nothing was changed.


Branch `claude/no-grind`, from main 9e8795e. Owner decision 2026-12-09 ("1+2"), plus the owner's answers to the genre research (relayed by the integrator the same day). Recorded as **v0.70** in `design/GDD.md` (§9, §21, §28).

## Ruling needed (could not reach the integrator: cross-session messages from this session are refused)

**The 25% XP floor (the integrator's provisional value after the owner's answer 3 rejected 5%) conflicts with the brief's "grinding 2 hours on early routes gives far fewer levels than before".** v0.12's own curve already paid less than 25% against foes below about 56% of the recipient's level, so with the floor, grinding *far* weaker foes is faster than before:

| 2 h on the first region's early routes (180 wild battles), from level 8 / 10 / 12 | reaches |
|---|---|
| v0.12 | 13–17 |
| stall, no floor (this track's first version, commit 28078fd) | 11–13 |
| stall + 25% floor (built now) | 20–24 |

That brief test is therefore **not** in the suite; it is replaced by "over-levelled grinding is never cheaper than at-level and never costs more than 4× the at-level wins", and the two-hour numbers are printed. Options:
- **A (built):** floor 25% (provisional). Grinding at any gap costs at most 4× the at-level wins (12 instead of 3 per level, ~8 min a level at 40 s a battle).
- **B:** M = min(v0.12, max(25%, stall)): over-levelling is never cheaper than in v0.12. Below 25% for foes under ~56% of your level, so it needs the owner. One line in `relativeXpMicro`.
- **C:** the floor only within some gap (e.g. four steps), v0.12 beyond. Also below 25% there.

## What was built

**(a) XP** (`src/engine/progression/xp/xp.ts`): M = max(F, min(2.5, r^2.4) × G).
- level step s = max(2, round(own level / 20)), about 5%;
- stall G = 1 while the foe is at most one step below, then ×1/4 per further step: G = 4^−(d − s)/s;
- floor F = 25% of the equal-level reward (`OVERLEVEL_XP_FLOOR`; the integrator's provisional value after the owner rejected 5% as too low; changing it is the owner's call);
- foes at or above the recipient's level unaffected; cap 2.5×; bench share 0.3 unchanged and still computed per member.

Wins per level grinding a region's wilds (band position 400; yield 1; at-level = 3):

| k (wilds) | +5: v0.12 → now | +10 | +20 |
|---|---|---|---|
| 0 (17) | 5.6 → 12.0 | 9.3 → 11.7 | 18.8 → 11.8 |
| 1 (48) | 3.8 → 9.7 | 4.7 → 12.0 | 6.9 → 12.0 |
| 3 (124) | 3.3 → 3.3 | 3.6 → 6.5 | 4.3 → 12.0 |
| 5–7 (223–342) | 3.1–3.2, unchanged | 3.2–3.3, unchanged | 3.4–3.7 → 4.0–9.3 |

At high levels +5 and +10 are inside the 5% grace: the rule bites on large relative gaps only.

**(b) Hall grade** (`hallGrade` in `src/engine/halls`; `src/game/campaign/hallGrade.ts`, `play.ts`, `slice/menu.ts`). By the hall team's top level at the battle's start against the master's ace as this save fields it (difficulty included), in level steps of the ace:

| Grade | Team top level | Reward |
|---|---|---|
| Masterful (3) | ≤ ace + 2 steps (≈ +10%; +4 levels at first halls) | +10% of the master's prize |
| Solid (2) | ≤ ace + 4 steps | none |
| Overpowered (1) | beyond | none |

Over-levelled entry is allowed. Stored as flag `hall-<id>-grade`. Shown: before the challenge, the recommended level ("Hall record: the master leads with a level 7 Kindrel. Win with your strongest at level 11 or under for a Masterful crest."); after the crest, the grade with both levels (+ bonus toast); on the pause menu's player card, "Crest grades: 1 Masterful · …" (older crests "ungraded"). e2e `tests/e2e/campaign/nogrind.spec.ts` passes on desktop, phone-portrait and phone-landscape; screenshots reviewed (`NOGRIND_SHOTS=1` writes them to planning/no-grind/shots, not committed).

**Not built:** the recommended level on the **Map** (answer 5): the map model (`src/game/ui/screens/map/model.ts`) has no access to built trainer teams; it needs a hall-level field passed in from the game. Left for the integrator to place.

## Simulations

### Arrival-level check (answer 4): natural route XP, before → after

`tools/balance/xpflow.ts`, `tests/sim/no-grind/no-grind.test.ts`. XP-flow model (no battles played): each region at its k; hall team = regional starter (level 5) + one catch per walking habitat (≤ 8); every placed trainer in story order with two wild battles before each; every battle won; no grinding; the top member fights every battle (a second joins against teams of two+), the rest take the bench share. A focused single-ace player; a rotating player arrives lower.

| | v0.12 | v0.70 |
|---|---|---|
| Mean over the master's ace | 20.1% | 9.1% |
| Worst | +53% (Saltstair 92 vs 60) | +29% (Stiltmoor 9 vs 7: 2 levels); +20% (Saltstair 72 vs 60) |
| Below the ace | never | never |
| Masterful / Solid / Overpowered | 17 / 14 / 16 | 38 / 9 / 0 |

Per hall, team top level before → after (master's ace):

| k | Region | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 0 | tidewater | 9→9 (7) | 17→16 (14) | 25→21 (18) | 31→27 (22) | 38→32 (26) | 43→35 (29) | |
| 1 | terrace | 45→42 (38) | 57→48 (43) | 66→54 (48) | 70→57 (51) | 79→62 (55) | 91→72 (60) | |
| 2 | starwell | 83→80 (75) | 99→88 (82) | 109→94 (87) | 119→99 (91) | 132→107 (95) | 141→112 (101) | |
| 3 | fjord | 111→111 (111) | 122→122 (118) | 140→133 (125) | 152→139 (131) | 181→154 (142) | 190→159 (147) | |
| 4 | canopy | 158→158 (153) | 174→169 (159) | 181→174 (165) | 194→180 (170) | 213→189 (178) | 232→201 (190) | |
| 5 | sky-shelf | 207→207 (206) | 223→223 (216) | 243→240 (228) | 272→258 (240) | 291→269 (249) | | |
| 6 | iron-capital | 281→280 (269) | 297→292 (275) | 308→298 (282) | 319→304 (286) | 330→309 (292) | 345→316 (297) | 352→320 (304) |
| 7 | first-wilds | 333→333 (326) | 353→352 (335) | 378→369 (345) | 399→381 (352) | 418→391 (363) | | |

(The sim test prints the same table at its own seed; values differ by ±1 in places.) The research's target window (−2 to +1 of the ace) is stricter than this: reaching it would need a smaller grace or XP-budget changes in Tidewater, Terrace and Starwell content — proposed to BALANCE.

### curve1's naive first-time player (first halls, k = 0; 60 runs per region, seed 2026)

| Region | Within 2 tries: main → branch | Level at hall | Route losses |
|---|---|---|---|
| tidewater | 98.3% → 98.3% | 7.75 → 7.75 | 2.78 → 2.78 |
| terrace | 100% → 100% | 9.03 → 8.95 | 3.90 → 3.92 |
| starwell | 93.3% → 90.0% | 9.08 → 9.08 | 3.87 → 3.77 |
| fjord | 98.3% → 98.3% | 6.78 → 6.80 | 3.25 → 3.25 |
| canopy | 98.3% → 98.3% | 6.63 → 6.67 | 1.10 → 1.10 |

All within curve1's 87–100% (`starwell-first-hall.test.ts` passes, no test changed). History: without the floor, Starwell fell to 81.7% (fixed then by min step 3 plus easing two Canyonmouth route trainers, commit 28078fd); with the floor neither change is needed, and both are reverted.

### Campaign curve, champion pins, economy

- **Hall curves** (`tools/balance/difficulty.ts`) put the player's ace at the hall's own position and apply no XP, so the expert persona's 87–100% hall rates cannot move with this change; the full curve run (~30 min) was **not** re-run. The champion pins (`champion8.test.ts`) pass in `npm run check`.
- **Income curve** with the Masterful bonus at every hall (upper bound), kit share of pre-championship earnings k0–k7, main → branch: 0.48→0.46, 0.61→0.59, 0.80→0.77, 0.80→0.76, 0.74→0.71, 0.89→0.86, 0.80→0.76, 0.90→0.87 (target 0.40–1.00). All economy tests pass.

### Bench share by difficulty (research rec. 2; proposal for the owner)

The bench share does not move the ace (the top level is always active), only the rest of the team. Mean gap between the hall team's mean and its top, over 47 halls:

| Bench share | 50% | 35% | 30% (now) | 25% | 15% |
|---|---|---|---|---|---|
| Team mean behind the ace | 12.2% | 14.8% | 15.9% | 17.2% | 20.5% |

Proposal: keep 30% on Normal. The research's Casual 50% / Normal 35% / Hard 25% / Master 15% would spread the team by about ±4 points around today's value — a modest lever; it does not touch over-levelling of the ace, which is what the halls grade.

## Genre research (`planning/research/anti-grind.md`)

Used: rec. 1 (steeper-than-series level-gap curve, with the integrator's provisional 25% floor in place of the 5% the owner rejected); rec. 3 (arrival-level check, built); rec. 10 (recommended level, built in the hall; Map left open). Not built (owner answers): level guard, permadeath, loaned hall teams. Facilities (set style, one rental battle) go to FRONTIER. Rec. 2 measured above.

## SKILL-AUDIT

Its report has not landed (branch `claude/skill-audit` at e692b21 holds interim tools only). Its "levels of over-levelling a button-masher needs" sweep sets the player's level directly (no XP) and covers hall masters, rivals, faction leaders and champions, none of which this track changes, so the measure should not move; to be re-run when the report lands. Its natural-route section uses `applyBattle` and will move; it is an independent check of the arrival table above.

## Known limits

- The arrival model is an XP-flow model; it does not play battles, catches or losses.
- Wild-battle time (40 s) is an assumption.
- With the floor, grinding is uncapped (by design of answer 3): a determined grinder can still reach an Overpowered grade, which then pays no bonus.

## Checks

`npm run check` on the final tree: typecheck, lint, layers, purity, namescan, 299 test files (4,440 tests) all pass. e2e `tests/e2e/campaign/nogrind.spec.ts` (hall record line, grade, player card): passes on desktop, phone-portrait and phone-landscape.
