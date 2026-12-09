# Skill audit (track SKILL-AUDIT)

**Question:** is the game skill-based today? Good decisions should beat grinding and button-mashing, the fights should be varied, and they should not repeat.

**Answer, in one paragraph.**
- **Bosses:** at equal levels, decisions matter. A thinking player (AI tier 4) beats a hall leader 56% of the time; a masher wins 15%. Over-levelling by 5 to 10 levels does not let the masher catch up.
- **Everything else:** about 85–90% of the battles a player actually fights are route trainers, hall juniors and wild Kindrels, and the masher wins 90–100% of those.
- **Levels:** the game's XP rules put a player who never grinds 20 levels above the hall leaders by mid-region, and 26 to 80 levels above the champions. That removes most of the skill test the bosses would otherwise give.
- **Boss teams:** they barely use the tactical systems. Switching is almost never worth anything. Hard and Master play identically for every boss except hall leaders.

The full generated tables are in [`results.md`](results.md). The raw JSON is in [`data/`](data/). Everything here is measured; no game rule or content was changed.

## 0. Method, assumptions and limits

**How to rerun.**
- `node tools/skill-audit/run.mjs all` runs everything: about 75 minutes on one core, or about 25 minutes as four parallel queues of slices.
- `node tools/skill-audit/run.mjs render` rebuilds `results.md` from the JSON.
- `tests/sim/skill-audit/skill-audit.test.ts` pins the harness: the arms, par, determinism, the event measures and data coverage.
- Seed 20261208. Every battle is deterministic, and no battle threw in the committed data.

**Battles.** All are authored campaign data (`regionPacks`), with each region at its k as the balance curve plays it (k 0 tidewater … k 7 first-wilds).
- **Wild:** the heaviest slot of up to six walking habitats per region.
- **Route trainers:** 8 per region, spread evenly by story position.
- **Hall trainers (juniors):** each hall's first junior.
- **Bosses, all of them:** every hall leader (47), faction leader (6), High Council member (32) and champion (8).
- **Rivals:** each of the five rivals in "their" standard region's three slots, plus the two advanced-region story rivals (17).
- **Championship bracket:** all six rounds of the real draw, a fresh draw each run.
- **Endgame:**
  - every facility's first battle, on 24 late saves;
  - all 7 trials, on their fixed seed plus 23 other seeds;
  - the Crown Circuit's 4 rounds, on 24 saves, advancing as if each round were won.

**Player arms.** All arms use the same team, foe and seed, so the comparisons are paired.

| Arm | Plays as |
|---|---|
| **Masher** | The strongest affordable attack by power × accuracy (type ignored); Rest when none. Never switches by choice; no items, Calls or combos. |
| **First-move masher** | The first affordable attack in its list. |
| **Tier 2 / tier 4** | The game's Smart and Master AI, with the team's Calls, combos and one heal item. |

**Par.** The player's ace equals the foe's ace as built on Normal. "+5" and "+10" add levels to every player Kindrel. On other difficulties the player stays at the Normal par.

**Player team.** Six random families from the regions played so far (three in the eased first leg), built like a story trainer's at the foe's position.

**Sample sizes.** Per (opponent, arm, offset): 4 runs for wild, route, junior, bracket and council; 6 for hall leaders and rivals; 8 for faction leaders and champions.

**Confidence labels.**
- **High:** a large effect over many battles (95% interval about ±6 points at n ≈ 280).
- **Medium:** a moderate effect, or n under 100.
- **Low:** per-battle figures with n = 6 (interval about ±40 points). These are listed only to point at candidates.

**Limits** (read every number with these in mind):
1. **The tiers stand in for a human. Tier 4 is not an expert human.** A thinking human probably does better than tier 4. So the "wall" figures overstate difficulty, and the skill gap is a lower bound. *Confidence: medium.*
2. **The team is random, not counter-picked.** A real player builds and swaps a team against a hall's known type. This understates the smart player's edge more than the masher's, because a masher cannot exploit a counter-team's types. *Medium.*
3. **The natural-route walk:**
   - its party never evolves (forms stay as caught);
   - it uses no Calls;
   - a lost battle is retried up to twice, and the XP from the lost attempts is kept, as the game does on a whiteout.
   - The level figures do not depend on evolution. Its win and loss counts are pessimistic. *Medium.*
4. **"+N levels" means much less late in the game:** +10 is ×2.4 at level 7 but ×1.05 at level 200. Read the late-game offsets in §2 as small in relative terms.
5. **Forced wild battles** use the walking encounter rate (0.08 per grass step) and ignore the 3 grace steps after a battle, so they are an upper bound. A grass tile counts whether or not it lies in a habitat zone.

## 1. Skill gap by battle category (Normal)

| Category | Masher | Masher +5 | Masher +10 | First-move | Tier 2 | Tier 2 +10 | Tier 4 | Gap (T4 − masher) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Wild (48 battles) | 100% | 100% | 100% | 100% | 100% | 100% | 100% | **0** |
| Route trainer (64) | 90% | 93% | 95% | 93% | 99% | 100% | 100% | **10** |
| Hall trainer (46) | 95% | 98% | 99% | 97% | 99% | 100% | 99% | **4** |
| Hall leader (47) | 15% | 29% | 35% | 16% | 45% | 64% | 56% | **41** |
| Rival (17) | 17% | 29% | 38% | 19% | 34% | 67% | 37% | **21** |
| Faction leader (6) | 0% | 0% | 4% | 0% | 28% | 46% | 38% | **38** |
| Championship bracket (6 rounds × 8) | 8% | 13% | 17% | 9% | 28% | 49% | 39% | **30** |
| High Council (32) | 0% | 4% | 7% | 1% | 18% | 39% | 34% | **34** |
| Regional champion (8) | 16% | 19% | 28% | 16% | 41% | 52% | 52% | **36** |
| Endgame facility, first battle (8) | 27% | n/a | n/a | 23% | 44% | n/a | 56% | **29** |
| Grandmaster trial (7) | 14% | n/a | n/a | 21% | 78% | n/a | 83% | **69** |
| Crown Circuit round (4) | 27% | n/a | n/a | 21% | 64% | n/a | 69% | **42** |

**Where the design works** (high confidence).
- At par, the masher loses hall leaders (15%), the Council (0%), faction leaders (0%), the bracket (8%) and champions (16%).
- Tier 4 wins 34–56% of the same battles.
- The trials are the most skill-heavy content in the game: the masher wins 14%, tier 4 wins 83%.

**Where the masher wins anyway: 13 bosses at ≥ 50%** (each figure n = 6–8, low confidence).
- **Hall 1 in 7 of 8 regions:** tidewater-master-garrow, te-hall-stepvale-master, starwell-canyonmouth-master, fjord-hall-harrow-master (100%), canopy-hall-rootfall-master, sky-shelf-master-orla and first-wilds-imre.
- **Two more:** starwell-ember-master (hall 5) and the **tidewater champion, which the masher beats in 8 of 8 runs** (its ace, 37, sits below the Council's 38–40).
- **Every rival's first ("arrival") battle**, in 4 of the 5 standard regions.
- **Route trainers, juniors and wild battles are skill-free:** the masher wins 90–100%. Per region a player fights about 60 such trainers and about 90 wild Kindrels, against about 21 bosses. So **about 88% of all battles need no decisions.** *Confidence: high.*

**Walls: 49 bosses where tier 4 wins under a third at par** (`results.md` §1).

| Region and category | Tier 4 at par |
|---|---:|
| iron-capital (k 6), hall leaders | 27% (5 of its 7 halls under a third) |
| first-wilds (k 7), hall leaders | 40% |
| Rivals' mid and late slots | 0–33% (10 of 17) |
| High Council | 34% overall (18 of 32 under a third) |
| Champions at k 4–6 | 13% |
| Warden Ring (facility) | 8% |
| Crown Circuit final | 29% |
| The Grandmaster (trial) | 38% |

Given limits 1 and 2, some of these are walls only for an AI with a random team. But the **rivals stand out:** tier 4 does barely better than the masher (37% against 17%), and Smart +10 is needed to reach 67%. *Medium.*

**Mashing the first move or the strongest move makes no difference** (16% against 15% on hall leaders). This is because stamina already punishes spamming the strongest move: mashers rest 0.8–1.3 times a battle.

## 2. Grind as a substitute for skill

**Levels the masher needs** to win half (d50) and four in five (d80) of its battles. Swept 0, 2, 4, 6, 8, 10, 12, 15, 18, 21, 25, 30, 40.

| Category | Battles | Median d50 | Median d80 | d50 = 0 | d50 ≤ 5 | d50 ≤ 10 | No d80 by +40 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hall leader | 47 | 30 | > 40 | 8 | 13 | 15 | 24 |
| Rival | 17 | 21 | 30 | 4 | 5 | 7 | 6 |
| Faction leader | 6 | 40 | > 40 | 0 | 0 | 0 | 5 |
| Regional champion | 8 | > 40 | > 40 | 1 | 1 | 2 | 5 |

- **Within a fight:** grinding is a poor substitute for thinking. Most hall leaders need 30 or more extra levels before a masher wins half the time, and the champions from k 3 on are never mashed even at +40 (0–33%). *High.*
- **Across the campaign, the levels come anyway.** XP needs only 3 equal-level wins per level, and trainer battles give ×1.5. The natural walk below is every trainer plus two wild battles each, with **no grinding:**

| Region | Gap at halls 1 → last (levels) | Gap at Council 1 | Gap at champion |
|---|---|---:|---:|
| k 0 tidewater | +1, +1, +4.5, +8, +11, +14.5 | +20.5 | +26 |
| k 1 terrace | +8.5 … +30 | +30.5 | +38 |
| k 3 fjord | +7 … +42.5 | +49 | +61.5 |
| k 7 first-wilds | +8 … +43.5 | +66 | +81.5 |

- At the level this natural route delivers, the masher wins **22 of 47 hall leaders (47%)** at least half the time, and **17 (36%)** at least 80%. The median natural gap at a hall door is **+21 levels**. *Medium.*
- **The champions are the exception.** Their median gap is +61, but at k ≥ 3 that is only about +25–30% in relative terms. The masher still loses 5 of 8.
- **Players arrive over-levelled from the second hall on in every region**, and by 10–45 levels at the last hall. *High for the direction; medium for the size, because of limit 3.*
- **Wild battles are optional.** Every grass area but four can be crossed with zero grass steps. Forced wild battles per whole region, on the least-grass path:

| Region | Forced wild battles |
|---|---:|
| tidewater | 6.7 |
| sky-shelf | 1.8 |
| terrace | 1.0 |
| the other five | 0 |

So the over-levelling comes from trainers, not grass. *High.*

## 3. Decision density (tier 4 at par unless stated)

| Category | Turns | Obvious move | Switches / battle | Calls / battle | Combos | Status moves | Setup moves | One-hit KOs | Decided by turn 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Wild | 2.0 | 73% | 0.01 | 0.46 | 0.19 | 0.07 | 0.02 | 31% | 99% |
| Route trainer | 9.0 | 61% | 0.13 | 1.8 | 0.55 | 1.1 | 0.05 | 10% | 91% |
| Hall leader | 20.5 | 58% | 0.23 | 4.4 | 1.1 | 3.4 | 0.28 | 9% | 50% |
| Rival | 21.3 | 53% | 0.22 | 4.5 | 0.75 | 4.9 | 0.27 | 6% | 50% |
| High Council | 28.6 | 55% | 0.30 | 7.0 | 1.2 | 5.6 | 0.35 | 7% | 45% |
| Regional champion | 29.9 | 57% | 0.08 | 7.4 | 1.1 | 4.0 | 0.41 | 16% | 42% |

- **Obvious move:** the tier-4 choice equals the greedy best-damage action.
- **Decided by turn 2:** the winner led on remaining HP from the end of turn 2 onwards.

**Turns and obvious moves.**
- Boss fights last 20–30 turns.
- In about 55% of turns the best move is the obvious damage pick. That leaves roughly 9–13 real decisions per boss fight. *Medium: greedy agreement is a proxy for "one move dominates".*
- In route and junior battles, 91–96% are decided by the end of turn 2. *High.*

**What each tool is worth.** Tier 4 loses one tool at a time; paired seeds, bosses, 312 battles per ablation.

| Ablation | Hall leader | Rival | Faction leader | Champion | Results changed (lower bound) |
|---|---:|---:|---:|---:|---:|
| Full tier 4 | 56% | 34% | 46% | 53% | – |
| No Calls | −14 | −7 | −33 | −12 | 15% |
| No status moves | −6 | +3 | −12 | −6 | 10% |
| No combos | −6 | −3 | −8 | 0 | 6% |
| No items | −3 | −3 | −8 | −3 | 5% |
| No switches | −4 | −1 | 0 | 0 | **3%** |

- **Calls carry the most skill.** *High.*
- **Switching is nearly worthless as played:** 0.08–0.3 switches per boss battle, and removing them changes 3% of results. *High for the AI's play.* A human may get more from it, but the AI's search finds little value in switching.
- **Setup is almost unused:** 0.3–0.4 setup moves per battle on the player side, and 0.07–0.5 on the boss side.

## 4. Repetition

| Measure | Value |
|---|---:|
| Trainers (all roles, 8 regions) | 689 |
| Teams of 2+ with a near-identical team (family overlap ≥ 50%) in the same region | **232 (34%)** |
| … in another region | 125 (19%) |
| … with exactly the same families as another trainer | 95 (14%) |
| Mono-type teams | 179 (27%) |
| Most-fielded families | scrapmutt 34 trainers, logcub 32, lampip 31, hailcub 30 |
| Distinct families fielded / non-legendary families | 313 / 352 |
| Distinct AI plans (tier × profile) | 36 |
| Dialogue lines / distinct | 2019 / 1871 |
| Lines said by 2+ trainers | 14, mostly rival lines said by 15–16 trainers (each rival's lines repeat in every slot of every region) |
| Forced wild battles per region | 0–6.7 (§2) |

- **Repetition is moderate.** One trainer in three faces a near-copy of another team in the same region. Low-stage families recur across 20–34 trainers. *High.*
- **AI plans:** the 36 (tier, profile) pairs are spread fairly evenly (the largest is 45 trainers). Repetition of AI behaviour is low.

## 5. Variety of strategy (boss teams)

A plan tag counts when at least a third of the members carry it (at least two; stall needs half). Teams are built on Normal.

| Role | Teams | Distinct plans | Stall | Speed control | Setup | Weather | Status | Doubles | Hazards | Terrain | Plain offence |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hall leader | 47 | 19 | 23 | 9 | 7 | 7 | 6 | 9 | **0** | **0** | 3 |
| Rival (latest slot) | 27 | 8 | 12 | 6 | 6 | 1 | 5 | 0 | 0 | 0 | 3 |
| Faction leader | 6 | 4 | 4 | 1 | 2 | 0 | 1 | 0 | 0 | 0 | 0 |
| High Council | 32 | 14 | 14 | 6 | 3 | 7 | 3 | 0 | 0 | 0 | 4 |
| Champion | 8 | 3 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |

- **Most common plan:** "stall" alone, on 40 of 120 teams. That is mostly the common heal move carried by half the team, not a designed stall plan.
- **Champions have the least variety:** 3 distinct plans, 2 of them plain offence.
- **Real plans** (weather, setup + speed control, doubles synergy) appear on about a quarter of the teams.
- **No boss carries hazards or terrain**, although the move pool has both. *High.*
- **Bosses barely execute a plan.** Per battle they use 0.07–0.5 setup moves, 2.5–6.9 status moves (12–25% of their moves) and almost no switches. Their Calls (3.6–9 per battle) and combos (1.2–5) are their real tools.
- **"Just big numbers": about 60% of bosses** (stall-by-heal-kit, plain offence, or a single status tag). *Medium: the classification is by moves carried.*

## 6. Difficulty settings

The player stays at the Normal par; the foe is built on each difficulty.

| | Casual | Normal | Hard | Master |
|---|---:|---:|---:|---:|
| Hall leader: masher / T2 / T4 | 21 / 53 / 61% | 15 / 45 / 56% | 12 / 41 / 51% | 9 / 36 / 44% |
| Rival | 22 / 40 / 46% | 17 / 34 / 37% | 16 / 26 / 32% | **identical to Hard** |
| Faction leader | 0 / 44 / 50% | 0 / 28 / 38% | 0 / 35 / 46% | **identical to Hard** |
| Champion | 19 / 47 / 66% | 16 / 41 / 52% | 16 / 41 / 47% | **identical to Hard** |
| Foe AI tier (mean, bosses) | 1.9–3.0 | 2.9–3.7 | 3.6–4 | 4 |

- **Difficulty changes only the AI tier and the kit.** The level factor is 1000‰ on all four settings.
- **Hard and Master give the same battles for rivals, faction leaders and champions:** the AI tier is already clamped at 4 and the kit at its cap. *High.*
- **The whole spread is narrow:** tier-4 hall-leader wins go 61 → 44% from Casual to Master, and the masher's 21 → 9%.
- **Casual still lets a masher lose most bosses.** The masher wins 0–22% of bosses on Casual at par, so Casual relies on over-levelling to be easy.

## Top 10 problems for skill and fun (ranked by evidence)

**1. About 88% of battles need no decisions.**
- *Evidence:* the masher wins 100% of wild battles, 90% of route trainers and 95% of hall juniors. These are about 150 of the about 170 battles in a region. Tier 4 adds 0–10 points.
- *Fix options:*
  - (a) give route trainers a kit tier and AI tier one step higher from the second leg on;
  - (b) fewer, stronger route trainers, each with a team that shows its own trick (one plan tag each);
  - (c) double battles and objective battles (survive, guard) on routes;
  - (d) let the player skip trivial wild battles faster (an auto-resolve when 10+ levels ahead).

**2. Natural XP over-levels the player and erodes boss challenge.**
- *Evidence:* no grinding still gives +21 levels at the median hall door, and +26 to +81 at the champion. At that level the masher wins 47% of hall leaders at least half the time.
- *Fix options:*
  - (a) a steeper relative-XP falloff above the foe (exponent 2.4 → 4, or zero XP above +15%);
  - (b) halve `TRAINER_XP_FACTOR` (1.5 → 1.0);
  - (c) scale hall leaders to the party (a floor at party ace − 5, owner decision);
  - (d) more XP to the bench and less to the ace, so the ace does not run away.

**3. The first hall of almost every region, and the first rival meeting, can be mashed.**
- *Evidence:* the masher wins hall 1 in 7 of 8 regions (50–100%) and the arrival rival in 4 of 5 standard regions. The first-region champion is mashed 8/8 (its ace, 37, sits below the Council's 38–40).
- *Fix options:*
  - (a) give each hall 1 a signature mechanic the player must answer (e.g. a weather or speed-control lead);
  - (b) raise hall 1's AI to tier 2 outside the eased first leg;
  - (c) put the tidewater champion above its Council (relLevel).

**4. Hard and Master are the same game for most bosses, and the difficulty spread is narrow.**
- *Evidence:* rival, faction-leader and champion results are identical on Hard and Master. Tier-4 hall wins span only 61 → 44% across all four settings. The level factor is 1000 everywhere.
- *Fix options:*
  - (a) Master adds plan-level changes instead of tier: held items on every member, an extra Call per battle, the foe's best plan tag guaranteed;
  - (b) a Master level factor of 1050–1100‰;
  - (c) remove the clamp by giving Master bosses tier-4 search with a longer horizon.

**5. Boss teams have little strategic identity.**
- *Evidence:* about 60% of 120 boss teams are big numbers (heal kit, plain offence or one status tag). No boss uses hazards or terrain. Champions show 3 distinct plans among 8. Bosses use 0.07–0.5 setup moves a battle.
- *Fix options:*
  - (a) an authored "plan" field per boss (weather, hazards + phazing, setup + speed control, terrain, doubles synergy), with movesets pinned to it;
  - (b) let the AI's profile weight its plan moves (e.g. setup on turn 1 when safe);
  - (c) at least two hazard and two terrain bosses per region pair.

**6. Switching is worth almost nothing.**
- *Evidence:* tier 4 switches 0.08–0.3 times a boss battle. Removing switches changes 3% of results (−4 to 0 points).
- *Fix options:*
  - (a) make type matchups sharper on bosses' signature attacks;
  - (b) add answers that reward switching: hazards absent (see 5), predictable charge or wind-up moves, entry effects;
  - (c) check whether the switch limit or settling rules make switching too costly; measure with `noSwitch` again after a change.

**7. Rivals are hard for both arms, so they test the player's team more than their play.**
- *Evidence:* the gap is only 21 points (masher 17%, tier 4 37%). The mid and late slots are walls for tier 4 (0–33% in 10 of 17). Smart +10 reaches 67%.
- *Fix options:*
  - (a) give rivals a readable plan (problem 5) so the counter-play is knowable;
  - (b) move the mid and late slots down 50–100‰ in band position;
  - (c) foreshadow each rival's team in dialogue before the fight.

**8. The late campaign (iron-capital and first-wilds halls, the Council, and the champions at k 4–7) may be walls at par.**
- *Evidence:* tier 4 wins 27% of iron-capital halls, 34% of the Council and 13% of champions at k 4–6. The masher cannot win them even at +40 levels.
- *Caveats:* low to medium confidence, because of the random team and the AI player. The natural over-levelling in problem 2 probably hides this in play, which makes the difficulty curve inconsistent.
- *Fix options:* rerun with a counter-picked player team before tuning. If it holds, ease the k 6–7 halls and the k 4–7 champions by 50‰, or add one fewer Call for them.

**9. Repetitive opponents.**
- *Evidence:* 34% of multi-Kindrel trainers have a near-identical team in the same region and 14% an exact duplicate. The top four low-stage families appear on 30–34 trainers each. Each rival's three lines repeat in 15–16 battles.
- *Fix options:*
  - (a) a validator that rejects a route team overlapping another in its region by ≥ 50%;
  - (b) cap any family at about 12 trainers in the game;
  - (c) per-slot rival lines (5 rivals × 3 slots × 3 lines).

**10. Some endgame venues give little skill reward, or are walls.**
- *Evidence:*
  - Hourglass Keep: the masher wins 79%, tier 4 92%.
  - Colossus Court: the masher wins 54%.
  - Warden Ring: tier 4 wins 8%.
  - Crown Circuit final: 29% for tier 4.
  - The trials, by contrast, work: 14% for the masher, 83% for tier 4.
- *Fix options:*
  - (a) a harder survive objective (more turns or a stronger foe);
  - (b) the Colossus boss gets a plan that punishes mashing (e.g. a counter stance);
  - (c) recheck the Warden Ring's cover rule with a human-like guard play;
  - (d) more trial-style authored puzzles, the game's best skill content by this measure.

**Next step for the integrator.** Rerun `node tools/skill-audit/run.mjs all` after each fix and compare `results.md`. The most informative single rerun is §1 plus §2 after an XP change (problem 2), because it moves almost every boss row.
