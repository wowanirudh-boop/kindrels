# Anti-grind and skill systems: what the genre did, and a recommendation for Kindrels

Track GENRE-RESEARCH, 2026-12-08. Companion to `genre-reference.md` (section 2 there holds the per-generation detail) and `SOURCES.md` (every source tag used below).

**How to read the labels.** Confidence: **[H]** high (documented in game data or several reputable sources agree), **[M]** medium (one good source, or reference-wiki data I could not cross-check), **[L]** low (my reading, or community consensus without a reputable source). Source tags such as `[S-RW1]` point into `SOURCES.md`. "Reference wiki" (RW) sources are used only for game content (formulas, levels, rules), never for judgements.

**Naming.** Per `CLAUDE.md`, the series is called "the genre's mainline series" (or "the series"), games are named by generation (Gen I to Gen IX), "remake" or "Legends title", and characters, creatures and items by their role. "Hall" and "hall master" are this repository's working terms for the series' badge buildings and their leaders.

**Limitation.** This environment's network policy blocks direct page fetches to the press and reference-wiki hosts (proxy refusal, HTTP 403). Facts were checked through the web-search tool's result summaries, not full-page reads. Where a figure rests on my prior knowledge of game data and the search did not confirm it, it is marked [M] or [L].

---

## 1. The mechanisms the series used

### 1.1 Experience formulas

| Era | Formula shape | Effect on grinding | Confidence |
|---|---|---|---|
| Gen I–IV, Gen VI ("flat") | XP = (trainer bonus 1.5 × species base yield × foe level) ÷ (7 × number of participants), times bonuses for traded creatures and a lucky held item. | XP depends only on the foe. A creature 20 levels above the area earns the same per kill as one at the area's level, so over-levelling is cheap and self-reinforcing. Splitting by participants punishes switching for XP. | [H] [S-RW1] |
| Gen V, Gen VII–IX ("scaled") | XP ≈ (base yield × foe level ÷ 5) × ((2·foe level + 10) ÷ (foe level + own level + 10))^2.5, plus 1, times bonuses. | A level-gap term: below the foe's level you earn more, above it less. Example: a level-20 foe gives a level-10 creature about 1.75× and a level-30 creature about 0.63× the equal-level amount. The curve self-corrects: lagging creatures catch up and leaders slow down. | [H] that the gap term exists; [M] on the exact exponent and which later generations keep the trainer bonus (reference-wiki revisions disagree) [S-RW1] |
| Gen VI onward | XP also awarded for catching. | Catching becomes an XP source, which removes the "fight to train, catch to collect" split; it also adds a second route to over-levelling. | [H] [S-RW1] |

**What Gen V shows.** The scaled formula did not make Gen V hard; it made levels converge. Combined with Gen V's absence of a party-wide sharing item, players arrived at leaders roughly at their level without effort and could not easily out-level them. [M] (design reading; Gen V's developer interviews do not discuss the formula [S-D1]).

### 1.2 The party experience-sharing item

| Era | Behaviour | Reception | Confidence |
|---|---|---|---|
| Gen II–V | A held item: the holder takes half of each battle's XP, the participants split the rest. One creature at a time; a real trade-off (the active fighters lose half). | Neutral; a tool for raising one weak creature. | [H] [S-RW2] |
| Gen VI–VII | A key item with an on/off toggle: every non-participating party member gets 50% of the participant's XP, on top of the participant's full share. | Reviewers singled it out as the reason the later half of Gen VI is "far too easy"; teams end 10+ levels above opponents without extra effort. Developers said it was made switchable so players who wanted the old pace could have it. | [H] effect; [M] magnitudes [S-P10] [S-D3] [S-D4] |
| Gen VIII | Always on, no toggle. | Main reason critics gave for low difficulty ("keeps your levels in check… far too easy"; "you have to work hard to not make the game too easy"). One major outlet judged it not disruptive. | [H] that the criticism was widespread; [M] on how universal [S-P1] [S-P2] [S-P3] |
| Gen IX | On by default; can be switched off from the bag (my recollection, not confirmed by search). | Over-levelling combined with fixed-level halls in an any-order world produced uneven difficulty: too easy if you over-level, sudden walls if you wander. | [M] [S-P6] [S-P7] [S-P8] |

**Lesson.** A sharing mechanism is harmless when it costs something (Gen II–V: the active fighter loses half) and corrosive when it is free (Gen VI–IX: everyone gains, nobody loses). Toggles help only the minority who know to use them; defaults decide the experience for most players. [M] (design reading, consistent with the reviews cited).

### 1.3 Obedience and badge caps

- **Rule.** Creatures received in trade (and, in Gen I–VII, any creature whose original trainer is someone else) disobey above a level set by the number of halls cleared. The thresholds rise with progress, typically in steps of 10 up to a final "obeys at any level". Exact tables vary by generation. [H] that it exists; [M] on per-generation thresholds [S-RW3].
- **What it does not do.** It never caps the player's own caught creatures in Gen I–IX. It stops trade-imported power, not grinding. [H]
- **The exception: the Gen VIII-era Legends title** ties obedience of the player's own captures to the player's research rank: a caught creature above the rank's level may disobey. This is the series' only use of obedience as a brake on over-levelled captures. [M] [S-RW3]
- **Disobedience behaviour.** Loafing, napping, using another move, or hurting itself. It is random, which players find frustrating rather than skill-testing. [M]

### 1.4 Level curve versus hall levels

The series' leaders' aces climb from about level 12–15 at the first hall to about 45–50 at the eighth, then 55–65 at the four-member council and champion. Gen VII starts a little later (trial captains and island leaders around 15–20 at the first island), Gen VIII sits about 5 levels higher early (first hall around 19–20). Gen IX's halls have fixed levels (about 14–15 to about 47–48) whatever order the player takes them in. [M] (reference-wiki team pages [S-RW4]; I recall rather than re-read the individual pages).

Two observations follow:

1. **The council gap.** In most generations the step from the eighth hall to the council (about +8 to +15 levels) is the steepest in the game, and it is where players who did not over-level hit their only grind. The flat formula (Gen I–IV) made that grind painful; the scaled formula plus sharing (Gen VII–IX) erased it. [M]
2. **Natural XP supply.** In Gen V–VII a player who fights every route trainer arrives at each leader within a few levels of the ace with no deliberate grinding; in Gen VI and VIII the sharing item puts them above. No reliable published measurement of "player level on arrival" exists; this is a community observation. [L] — flagged: no reputable source.

### 1.5 Facility rules: set style, item bans and the level-50 rule

- **Level normalisation.** From Gen IV the facilities scale every creature above 50 down to 50 for the battle (Gen III's facility offered a level-50 and an open division). Levels earned in the campaign stop mattering; the team's composition, moves and play decide. [H] [S-RW5]
- **Set style.** Facilities force the "set" battle style: no free switch when the foe sends in its next creature. The player must commit before seeing the replacement. [H] [S-RW5]
- **Item and species clauses.** No two creatures may hold the same item; no duplicate species; a banned list of legendary creatures. No bag items during battle. [H] [S-RW5]
- **Rental teams.** The rental facility (Gen III and IV) gives the player random rented creatures and lets them swap one for a defeated opponent's after each win. The player's own levels, training and items are irrelevant; only knowledge and judgement count. [H] [S-RW6]

These are the series' strongest anti-grind tools, and they are confined to the post-game.

### 1.6 Explicit difficulty tools

- **Gen V sequel "challenge mode"** (unlocked by beating the champion, one version only): opposing levels +1 at the start rising to +5 late, more creatures for key trainers, smarter AI. Reviewers praised the aggression; the unlock (post-game, version-locked, shared by key between players) was criticised as backwards. [H] [S-RW7] [S-P11]
- **Gen I–IX "set style" option** in the main game. [H]
- **The Gen IV remakes' leader rematches** with competitive-grade teams are remembered as among the hardest fights in the series. [M] [S-RW4]
- No mainline game ships selectable difficulty at the start. [H]

### 1.7 Community rules and what the official games absorbed

- **The permadeath challenge** (started in 2010 by a webcomic artist: release fainted creatures, catch only the first encounter per area, nickname everything) and **level caps** (never exceed the next leader's ace) are the community's two main fixes for low difficulty. [H] origin [S-P12] [S-P13]
- **Absorbed officially by the series:** set style (always existed); challenge mode (Gen V sequel); a one-type-team challenge facility (Gen VIII expansion); "species clause" in facilities. The series never shipped permadeath or level caps. [M]
- **Absorbed by other creature RPGs:** one indie creature RPG ships a built-in permadeath difficulty and a custom mode with capture limits per area and healing limits [S-P14]; another lets players set level scaling and AI behaviour as options [S-P15]. [M]

### 1.8 Other creature RPGs, for contrast

| Game family | Anti-grind or skill mechanism | Lesson | Confidence |
|---|---|---|---|
| Dragon Quest Monsters | Synthesis: two monsters fuse into a new one that restarts at level 1 but inherits skills and gains growth ("plus" values) and a higher cap. | Power comes from recombination, not a single creature's levels; but it adds a different grind (re-levelling). | [M] [S-P16] |
| Shin Megami Tensei | Demon fusion is capped by the protagonist's level: you cannot create a demon above your own level. The press-turn system grants an extra action for hitting a weakness and costs actions for whiffs, for both sides. Later entries let you choose inherited skills; earlier ones randomised them, which frustrated players. | A hard power gate tied to one number the player cannot shortcut, plus a battle system where enemy weakness exploitation punishes careless teams. Randomised inheritance is a known pain point. | [M] [S-P17] [S-P18] |
| Cassette Beasts | Fusion mid-battle as a super-move; level scaling and AI behaviour are player options rather than a difficulty preset. Open structure left one reviewer over-levelled for some fights and under-prepared for others. | Open structures need scaling or clear signposting; leaving it to options moves the problem to the player. | [M] [S-P15] [S-P19] [S-P20] |
| Temtem | Stamina instead of per-move uses: a technique costing more stamina than the creature has causes "overexertion" damage proportional to the shortfall and a lost turn; stamina regenerates each turn and faster on rest. All battles are doubles; some techniques gain a "synergy" bonus from the partner's type. Defeated trainers never rematch, so the main XP source after a route is wild creatures. | Directly relevant to Kindrels (stamina, doubles). Reviewers called it challenging and engaging, and also grindy, and blamed the lack of rematches for pushing players into wild grinding. | [M] mechanics (fan wiki) [S-RW8]; [H] reception [S-P21] [S-P22] [S-P23] |

---

## 2. Where the series succeeds and fails at stopping over-levelling

**Succeeds:**

1. **Facilities normalise level** and force set style; skill is the only variable. [H]
2. **The scaled formula** (Gen V) slows leaders and speeds stragglers. [H]
3. **A few leaders punish brute force** with mechanics that outlast a level advantage: escalating damage the player does not track, healing that out-paces a weak team, set-up that snowballs if ignored (see `leader-archetypes.md`). [M]

**Fails:**

1. **Free sharing (Gen VI–IX)** cancels the scaled formula's brake: every party member earns, nobody pays. [H] [S-P1] [S-P10]
2. **Fixed levels in an any-order world (Gen IX)** make the same hall trivial or brutal depending on order; critics called the difficulty uneven. [H] [S-P6] [S-P7] [S-P8]
3. **No difficulty options until post-game (Gen V sequel)**; none at all in other generations. [H]
4. **Obedience controls trades, not grinding.** [H]
5. **AI quality.** Most route trainers pick moves with little lookahead; difficulty comes from levels, not decisions. Developers state they balance for a very wide audience, "from the casual to the very hard-core". [M] [S-D5]

---

## 3. Trade-offs of each mechanism

| Mechanism | Stops | Costs | Fit with Kindrels |
|---|---|---|---|
| Level-gap XP (scaled formula) | Over-levelling on easy content | Players who fall behind still need some XP source; the curve must not strand them | Already approved (GDD §9 v0.12), with a steeper illustrative curve (exponent 2.4, cap 2.5×). Good fit. |
| Costly sharing (active fighters give up part) | Effortless party-wide levelling | Raising a bench creature is slower | GDD §9 already gives the bench "a smaller share" and stored creatures none. Good fit. |
| Free sharing | Nothing | Erases the scaled formula | Avoid. |
| Obedience caps | Imported power | Random, unfun failures | Low value: Kindrels has no trading economy described in the GDD. Do not adopt. |
| Level normalisation in facilities | Level as a skill substitute | Players' grind feels wasted there | Already used (championship and Crown Circuit battle copies at fixed levels, `planning/DECISIONS.md` ENDGAME v2.1). Extend to selected hall trials. |
| Set style (no free switch after a faint) | Free information after every faint | Harder to learn | Kindrels gives a free switch offer on every difficulty (GDD §16 v0.64). Facilities could turn it off. |
| Item bans or limits | Item-spam carry | None worth noting | Already approved: at most 2 items per hall and championship battle (GDD §16 v0.56). |
| Rental teams | Every form of out-of-battle preparation | Teaches nothing about the player's own team | Strong post-game or hall-trial format; see recommendation 5. |
| Hard power gate on one number (fusion capped by player level) | Out-levelling | One more number to track | Kindrels' trainer rank is accomplishment-based (GDD §19); an analogous gate is possible but would be a core-rule change (owner). |
| Permadeath, capture limits | Over-preparation, casual risk | Punishing; small audience | Offer only as opt-in challenge flags, not a difficulty tier. |
| Smarter AI by tier | Brute force | AI work | Already approved (GDD §20): difficulty from AI, not stat inflation. |
| No rematches | Money and XP farming on trainers | Players grind wild creatures instead (Temtem's criticism) | Kindrels has the same structure (GDD §19 v0.56, §10). Risk to watch: see recommendation 3. |

---

## 4. Recommendation for Kindrels

Context from the GDD: formula-based region bands fixed at first entry (§10, v0.51); regions in any order; level-relative XP (§9); 19 types (§16); stamina instead of per-move uses (§16, v0.31); Calls (trainer commands, §18); combos (§15); doubles in scope (§17); four difficulties (§20); no trainer rematches in the campaign (§10); no wild-battle income (§19).

The recommendations below are tuning or content proposals unless marked **owner**, which means they would change a core rule (CLAUDE.md "major decisions") and need the owner's decision before anyone builds them.

1. **Keep the level-gap XP curve and keep it steeper than the series'.** The GDD's illustrative multiplier min(2.5, (foe ÷ own)^2.4) gives about 0.19× at half the foe's level versus about 0.39× under the series' scaled formula, and the same 2.5× ceiling. That is the right direction: over-levelling decays faster than in Gen V. Add a floor (suggest 0.05×) so that no win is worth zero, which players read as a bug. [M] (arithmetic checked; floor value is a tuning guess)
2. **Make sharing cost something, by difficulty.** Bench share as a fraction of the active share: Casual 50%, Normal 35%, Hard 25%, Master 15%. No toggle: the default is the design. This turns the bench share (GDD §9 "smaller share", exact value OPEN) into a difficulty lever without stat inflation, consistent with §20. Tuning proposal; check against the campaign simulation's arrival levels. [L] (values are a starting point, not derived)
3. **Budget XP per region so no grinding is needed, and verify it by simulation.** Because trainers do not rematch, a region's trainers plus a reasonable share of wild battles must bring a party of the size the halls expect to each hall's band position. Temtem shows the failure if they do not: players grind wild creatures and call the game grindy. Concretely: for each hall, the simulated "fight every trainer once, catch normally" player arrives with the active core at the hall ace's level −2 to +1 on Normal. Add this as a balance check (owner of the check: the BALANCE track). [M]
4. **Hall masters test strategy, not level.** Use the archetypes in `leader-archetypes.md` so that each hall's ace has a mechanic that a level advantage alone does not beat: escalating pressure, healing that out-paces chip damage, set-up that snowballs, a format change (doubles), or field control. Pair each with the counter-play its trial teaches. This is what the remembered hard leaders in the series had in common. [M]
5. **Use level normalisation and loaned teams selectively in halls.** For one hall per region at most, the trial (not the battle against the master) could lend the player a set team at the region's band, as the endgame's grandmaster trials already do (`planning/DECISIONS.md`, ENDGAME). This keeps the hall's lesson clean of the player's levels without overriding the local-capture rule for the hall battle itself. [L] (content proposal)
6. **Do not add obedience caps.** They control trading, which the GDD does not feature, and their randomness reads as unfair. [M]
7. **Offer opt-in challenge flags, not new difficulty tiers.** A "level guard" flag (creatures above the next hall ace's level earn no XP until it is beaten) and a "permadeath" flag (fainted Kindrels are released to the wild at the end of the battle), both visible on the save and in lifetime records (§23). These absorb the two main community rules the way other creature RPGs have. **Owner**: this adds player-facing options. [M]
8. **Facility rules for Hard and Master halls.** On Hard and Master, the switch offer after a faint stays on (it is approved on every difficulty) but the hall master's AI uses the same information the player has (§20 fair AI). In post-game facilities, the switch offer is off and levels are normalised. The facility half is a content proposal; the hall half is already approved. [M]
9. **Stamina replaces the series' attrition-by-uses.** The series' stall archetype wins by exhausting a foe's move uses; Kindrels has no uses to exhaust. Stall must instead win by draining stamina (Disrupt-style Calls, moves that raise the foe's stamina cost, as Temtem's "exhausted" status does) or by out-healing. Temtem's overexertion rule (spend more than you have: take damage, lose a turn) is the clearest precedent for making stamina mismanagement a skill error rather than a hard block. [M]
10. **Signpost any-order difficulty.** Gen IX's fixed levels in an any-order world produced its most-cited difficulty complaint. Kindrels' formula-based bands set on entry already solve the cross-region case. Within a region, show each hall's band position (for example "Hall 4 of 6, recommended level 58–62") on the map and in the hall's lobby. [H] (problem), [M] (fix)

---

## 5. Open questions for other tracks

- **BALANCE:** arrival-level check (recommendation 3) and bench-share values (recommendation 2).
- **LEADERS:** pick archetypes and counter-play trials per hall from `leader-archetypes.md`; respect the GDD §21 rule that no region has a single dominant philosophy.
- **Owner:** recommendation 7 (challenge flags) is a player-facing scope change.
