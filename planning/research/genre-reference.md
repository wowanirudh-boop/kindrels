# Genre reference: leaders, anti-grind, facilities, villains, routes and pacing

Track GENRE-RESEARCH, 2026-12-08. Owner request: research every game of the genre's mainline series carefully, for reference. Readers: the LEADERS tracks (strategies, anti-grind) and the TOWNLIFE tracks (towns, routes, quests, villains).

Companion documents: `leader-archetypes.md` (strategy catalogue with counter-play), `anti-grind.md` (mechanisms, trade-offs, recommendation for Kindrels), `SOURCES.md` (all source tags, URLs and quality labels).

## Conventions

- **Naming.** Per `CLAUDE.md`, no franchise names. The series is "the mainline series"; games are "Gen I" to "Gen IX" originals, "remakes" and the two "Legends titles" (Gen VIII era, 2022; Gen IX era, 2025). Characters, creatures, items, places and facilities are described by their role. "Hall" and "leader" stand for the series' badge buildings and their leaders; "council" for the four-member stage before the champion.
- **Confidence.** **[H]** high: documented game data or several reputable sources agree. **[M]** medium: one good source, or reference-wiki data I recall but could not re-read. **[L]** low: my reading, or player consensus without a reputable source.
- **Sources.** Tags such as `[S-P24]` are in `SOURCES.md`. Reference wikis (RW) are used only for game content.
- **Access limitation.** Direct fetches to press and wiki hosts are blocked by this environment's network policy (HTTP 403 from the proxy); I did not work around it. Everything was checked through search-result summaries. Team levels and compositions are from my knowledge of the games and are approximate: verify against the reference-wiki pages listed under S-RW4 before using exact numbers.
- **Analysis, not a copy list.** Nothing here is meant to be reproduced. Kindrels' halls, villains and towns must be original (`CLAUDE.md`; GDD §26).

---

## 1. Leaders and halls

### 1.1 Structure across generations

| Generation | Structure | Trial and battle relationship | Format | Confidence |
|---|---|---|---|---|
| Gen I (and its remakes) | 8 halls in a mostly fixed order, single-type leaders, council of four plus champion (the rival). | Navigation puzzles (switch locks, teleport pads, invisible walls, a quiz) unrelated to battle; type-themed junior trainers. | Singles, 2–5 creatures per leader. | [H] |
| Gen II (and its remakes) | 8 halls, then the council, then 8 more halls in the previous region, then a hidden final opponent. | Same pattern; a few puzzles with light flavour (sliding ice, dark rooms). | Singles. | [H] |
| Gen III (and its remakes) | 8 halls; one is a double battle against twin leaders. | Puzzles (ice floors, spinning floors, trick rooms); one hall lets the player choose rooms by stat theme. | Singles plus one doubles hall. | [H] |
| Gen IV (and its remakes) | 8 halls; strongest champion of the series by reputation. | Puzzles (clock-hand rooms, lifts, snowball paths). | Singles; doubles post-game. | [H] structure; [M] reputation [S-P25] |
| Gen V and its sequels | Gen V: first hall's leader is one of three siblings chosen to counter the player's starter; 8 halls; story ends with the villain taking over the league. Sequels: different hall line-up, challenge mode, tournament of leaders and champions post-game. | Puzzles plus one fashion-runway and one roller-coaster hall; first hall forces a type lesson. | Singles; doubles and triples elsewhere. | [H] |
| Gen VI (and its remakes of Gen III) | 8 halls; leaders seen as easy. | Puzzles and quizzes. | Singles; doubles, triples and rotation battles elsewhere. | [M] (easy reputation: [S-P10]) |
| Gen VII | No halls: island trials (a task, then a boosted "totem" creature that summons allies), then an island leader's grand trial; the league is built during the story, and the player becomes its first champion. | Trials are partly the battle lesson (totem fights); some are scavenger hunts or memory quizzes. | Singles with summoned allies (2-on-1). | [H] [S-P26] |
| Gen VIII | 8 halls in a stadium sport framing with crowds; each leader's final creature uses a giant-form transformation; one leader fights in doubles; a post-league tournament. | Hall "missions" (herding, pinball-like courses, a quiz that changes the player's stats in the leader battle). | Singles; one doubles leader; giant forms. | [H] |
| Gen IX | Open world; 8 halls, 5 giant "titan" creatures and 5 villain bases taken in any order, three story paths; hall levels fixed whatever the order. Each leader's last creature changes type with a crystal-like transformation. | Hall tests are minigames (rolling, hide-and-seek, sliding, a quiz, a painting task, a market hunt) mostly unrelated to the battle. | Singles; titans two-phase; villain bases have a timed auto-battle phase. | [H] structure [S-P6]; [M] details [S-RW9] |
| Gen VIII-era Legends title | No halls. Boss fights against frenzied "noble" creatures (the player dodges and throws calming items, with occasional creature battles); powerful oversized "alpha" wild creatures roam. | Bosses are action sequences; critics called them the weakest part. | Turn-based with agile and strong move styles affecting turn order. | [H] [S-P27] |
| Gen IX-era Legends title (2025) | No halls. A city-wide ranked battle competition at night with rank-up promotion matches; rogue transformed creatures as arena bosses. | The rank ladder replaces halls. | Real-time battles with move cooldowns. | [M] (my knowledge; not searched) |

### 1.2 Strategy archetypes by generation (analysis)

The full catalogue with counter-play is in `leader-archetypes.md`. This table shows where each archetype appeared and whether it worked.

| Archetype | Where it appeared | Worked? | Confidence |
|---|---|---|---|
| Speed plus one strong move, early | Gen I second leader | Yes; it is the first real wall for one of the three starters. | [M] |
| Status and poison | Gen I fifth leader; Gen V sequels' second leader (poison plus a move that doubles on poisoned foes) | The Gen V sequel leader is remembered as an early spike. | [M] |
| Escalating attacker plus healing | Gen II third leader | Most-cited hard leader; the escalation is hidden, which is the strategy and the criticism. | [H] [S-P24] |
| Few weaknesses | Gen II final leader's ace (weak only to its own type) | Remembered as hard; in Gen II the answering moves were rare. | [M] |
| High-stat ace with a drawback | Gen III fifth leader (very high attack, acts every other turn); Gen III fourth leader's sun-boosted fire ace (harder in the third version) | Remembered as hard, because the drawback must be exploited. | [M] |
| Doubles synergy | Gen III twin leaders; Gen VIII final leader (sandstorm plus a weather ace) | Rare in the campaign; players often name the Gen VIII doubles leader as that game's best fight (no reputable source found). | [L] |
| Set-up sweeper | Gen III sixth leader (dragon-dance flyer); several champions | Works when the AI sets up at the right time. | [M] |
| Revenge and punishment | Gen V second leader (move doubles after an ally faints; an intimidating lead) | Remembered as an early wall. | [M] |
| Speed and pivoting | Gen V fourth leader (fast electric creatures, one immune to ground) | Remembered as hard for players relying on one ground counter. | [M] |
| Weather-and-recovery | Gen III eighth leader (rain team with a recovering ace) | Moderate. | [M] |
| Rule change via the trial | Gen VIII fairy hall (quiz answers raise or lower the player's stats) | Memorable; small effect. | [M] |
| Summoned allies | Gen VII totems (2-on-1 with a stat boost); its sequels boosted all stats of some totems | Several totems are remembered as harder than any leader in that game. | [M] [S-P26] |
| Type change on the last creature | Gen IX all leaders | Usually turns into the hall's own type, so the surprise is small. | [M] |
| Balanced champion | Gen IV champion (most cited), Gen V and Gen VII champions | The benchmark: no shared weakness, strong lead. | [M] [S-P25] |
| Competitive-grade rematches | Gen IV remakes' rematches; Gen V sequels' tournament | Hardest optional fights in the series. | [M] |

### 1.3 What separates remembered hard leaders from forgettable ones

[M] overall; evidence per row in 1.2.

1. **A mechanic beyond type.** Remembered leaders had one: escalation, healing, a drawback to exploit, revenge, weather, doubles. Forgettable ones had six creatures of one type and higher levels.
2. **Placement against the player's options.** The Gen II third and final leaders were hard partly because the player had few answers at that point. A wall the player can solve with what they own is a skill test; one they cannot solve is a grind wall.
3. **Readability.** The most cited case was hard because it was opaque. Kindrels' fairness rule (GDD §20) argues for the same pressure with visible counters.
4. **Trial disconnection.** In most generations the hall's puzzle taught nothing about the leader's fight. Gen VII's totems and a Gen VIII quiz are the exceptions.
5. **Level gaps erase everything.** Once sharing was free (Gen VI–IX), the same archetypes stopped working because players arrived over-levelled ([S-P1], [S-P10]; `anti-grind.md`).

### 1.4 Gen IX titans and villain bases (structure only)

- **Titans.** Five oversized creatures in the open world. Phase one: a normal battle against the boosted creature. Phase two: after it eats a special ingredient it grows stronger and the player's starter partner gains a temporary power-up. Rewards unlock traversal abilities. [M] [S-RW9]
- **Villain bases.** Five bases of a student gang, one per type. Phase one: the player's first three creatures auto-battle (no player control of moves) against waves of base members' creatures under a 10-minute timer; the player must reach a defeat count. Phase two: the gang's boss fights from a large vehicle with a multi-phase health pool. [M] [S-RW9]
- **Assessment.** The auto-battle phase tests team breadth and lead order, not decisions; the vehicle boss is spectacle. Neither connects to a hall-style lesson. [L]

---

## 2. Anti-grind and skill systems

Full treatment, trade-offs and the Kindrels recommendation are in `anti-grind.md`. Summary:

| Topic | Key facts | Confidence |
|---|---|---|
| XP formulas | Flat (Gen I–IV, VI): XP depends on foe and is split by participants. Scaled (Gen V, VII–IX): a level-gap term ((2L+10)/(L+Lp+10))^2.5 raises XP for under-levelled winners and lowers it for over-levelled ones. Catch XP from Gen VI. | [H] shape, [M] details [S-RW1] |
| Sharing item | Gen II–V held, costly (holder takes half). Gen VI–VII free toggle (all non-participants get 50%). Gen VIII always on. Gen IX on by default. | [H] [S-RW2]; reception [S-P1] [S-P3] [S-P10] |
| Obedience | Traded creatures disobey above a badge-based level; own captures always obey, except in the Gen VIII-era Legends title, where research rank gates obedience. | [H]/[M] [S-RW3] |
| Level curve | First leader's ace about 12–15 (Gen VIII about 20), eighth about 45–50, council and champion about 55–65; steepest step is eighth hall to council. | [M] [S-RW4] |
| Facilities | Level normalised to 50 (Gen IV on; Gen III had a level-50 division), set style, no duplicate items or species, banned legendary list, no bag items. | [H] [S-RW5] |
| Explicit difficulty | Only the Gen V sequels' challenge mode (+1 to +5 levels, smarter AI, unlocked after the champion in one version). | [H] [S-RW7] [S-P11] |
| Where it fails | Free sharing; fixed levels in Gen IX's any-order world; no early difficulty options; AI that relies on levels. Reviewers called Gen VI and VIII too easy and Gen IX uneven. | [H] [S-P1] [S-P2] [S-P6] [S-P10] |

**Developer stance.** Developers describe a deliberately broad audience ("from the casual to the very hard-core") and added switchable sharing so players could keep the old pace [S-D3] [S-D4] [S-D5]. The Gen V developer interviews stress that every player should reach the end [S-D1]. [M]

---

## 3. Battle facilities

### 3.1 By generation

| Generation | Facility | Rule | Confidence |
|---|---|---|---|
| Gen II (third version) | Tower | 7 battles per round with 3 creatures, in level brackets of 10 (10 to 100). Items as rewards. | [M] [S-RW5] |
| Gen III originals | Tower | Level-50 and open-level divisions; 7-battle rounds; streak counter. | [H] |
| Gen III third version | Multi-facility complex (7 facilities, each with a boss who appears at set streaks for a silver and later a gold symbol) | **Tower:** singles, doubles, multi. **Dome:** single-elimination tournament; the opponent's team is shown beforehand; the player picks 2 of 3 per match. **Palace:** the player cannot choose moves; each creature acts by its nature-driven tendencies. **Arena:** 3-turn one-on-one; if both survive, judges score mind (aggression), skill (move success) and body (HP left); no switching. **Factory:** rental creatures; after each win, may swap one for a defeated foe's. **Pike:** choose one of three doors per room (hints given); rooms hold battles, wild creatures, status traps or heals. **Pyramid:** a dark dungeon floor by floor, with wild creatures and trainers; the player's own bag is replaced by a limited one. | [H] [S-RW6] |
| Gen IV originals | Tower | Singles, doubles, multi; set style; level 50. | [H] |
| Gen IV third version and Gen II remakes | Multi-facility complex (5) | **Tower**; **Factory** (rental, level 50 or open); **Arcade** (a roulette decides a random effect before each battle); **Castle** (points earned by winning buy heals, foe information and items, so the run is resource management); **Hall** (one creature fights a sequence of foes type by type, with rising rank). | [H] |
| Gen V and sequels | Subway | Train lines of 7 battles: singles, doubles, multi, and "super" lines with stronger trainers; bosses at set streaks. Sequels add a leaders-and-champions tournament with rental options. | [H] |
| Gen VI and its remakes | Maison | Singles, doubles, triples, rotation; normal and super; boss siblings at set streaks. | [H] |
| Gen VII and sequels | Tree | Singles, doubles, multi; super; returning famous trainers as bosses. Also the **Royal**: four-player free-for-all, ends when one trainer runs out of creatures, scored by knockouts and creatures left. Sequels add an **Agency** that lends creatures (rental). | [H] |
| Gen VIII | Tower (rank ladder, no classic streak); expansion adds one-type-team sparring and a co-op rental raid-dungeon. | [M] |
| Gen IX | No post-game facility in the base game (criticised by players; no reputable source found). The expansion adds a school league with stronger teams. | [M] |

### 3.2 Streak rewards

Points per win (more per round as the streak grows) spent on competitive held items, technique items, and stat-shaping items; symbols for beating facility bosses at set streaks (for example 21 and 42 wins at the Gen III rental facility). Records are kept per facility and format. [H] [S-RW6]

### 3.3 AI behaviour

- Facility trainers use stronger, purpose-built sets and a smarter AI tier than campaign trainers: they choose super-effective moves, use status and set-up, and switch more. [M] [S-RW5]
- Players widely believe facility AI reads the player's move choice (for example, switching to the right counter on the same turn). **No reputable source confirms this; it is player folklore.** [L]
- Kindrels' fairness rule (GDD §20) forbids input-reading. Kindrels' facility AI should be strong but visibly fair.

### 3.4 Why players find facilities skill-based

[M] (design reading; consistent with facility rules [S-RW5] [S-RW6])
1. **Level normalisation** and **no bag items** remove grind and item spam.
2. **Set style** removes free information after each faint.
3. **Streaks** turn a single loss into a large cost; consistency, not one lucky win, is measured.
4. **Rental** (Factory, Agency) removes preparation entirely and tests pure knowledge.
5. **Rule-change facilities** test adaptation, but those with randomness (roulette; the facility where creatures choose their own moves) are remembered as luck tests.

### 3.5 Community challenge rules and official adoption

- **Permadeath challenge** (2010 webcomic; [S-P12] [S-P13]): fainted creatures are released or boxed for good, only the first encounter per area may be caught, nicknames for attachment. Common add-ons: duplicate clause, set style, level caps.
- **Level caps**: never exceed the next leader's ace level; often with a no-items-in-battle rule.
- **Monotype runs**: a team of one type.
- **Official adoption by the series**: set style (always); challenge mode (Gen V sequels); one-type sparring (Gen VIII expansion); species clause in facilities. No permadeath or level-cap option. [M]
- **Adoption by other creature RPGs**: a built-in permadeath difficulty and a custom mode with per-area capture limits and healing limits (Coromon [S-P14]); level-scaling and AI-behaviour toggles (Cassette Beasts [S-P15]). [M]

---

## 4. Villain teams

For the TOWNLIFE tracks. Each entry: motive, structure, set pieces and where they happen, escalation, tie to the wider plot, reception. Places are described by type (town, route, dungeon). [H] for structure unless marked; reception sources per row.

| Generation | Motive and structure | Set pieces and locations | Escalation and global tie | Reception |
|---|---|---|---|---|
| Gen I (and remakes) | Crime syndicate for profit (stealing and selling creatures). Grunts, admins, a boss who is secretly the final leader. | Theft in an early town; a hideout under a casino in a city; a haunted tower where they kill a creature's mother; takeover of a company headquarters in the capital. | Town crime to corporate takeover; boss defeated three times, then appears as the last leader. No world-ending stakes. | Often ranked first in list articles for clarity and menace [S-P32] (minor press). [L] |
| Gen II (and remakes) | Remnant of the Gen I syndicate trying to recall its vanished boss. | Selling creature parts at a well on an early route; a signal that forces evolution at a lake; takeover of a city's radio tower. | Small-scale; ends with a broadcast plea to the boss. | Seen as a weaker echo. [L] |
| Gen III (and remakes) | Two opposing eco-extremist teams: one wants more land, one more sea; each wakes a legendary creature. Version decides which is the main foe; the third version uses both. | Museum raids, a mountain cable car and volcano summit, a weather institute, a submarine theft, a seafloor cavern; the awakened creature causes endless drought or rain over the whole region. | Region-wide climate disaster, resolved at a sky tower. The remakes deepened the leaders' motives. | Symmetry seen as simplistic; the climate crisis is a strong set piece. [L] |
| Gen IV (and remakes) | A cult-like group posing as an energy company; the boss wants to unmake and remake the universe without "spirit". | Wind-power plant hijack, a galactic HQ in a city, simultaneous raids on three lakes to capture three guardian creatures, a summit ritual; the third version adds a distorted other world. | From local thefts to the creation myth; the region's legend is the plot. | Ambitious; boss's nihilism memorable. [L] |
| Gen V and sequels | A liberation movement arguing that creatures should be freed from trainers; a sincere young king raised as a figurehead by a manipulative regent. | Public speeches in town squares; stealing at a museum; rising castle that engulfs the league building after the player reaches it; the regent revealed as the true villain. Sequels: splinter groups, a ship, a city frozen by a legendary. | Philosophy-driven; the villain wins the league before the player arrives; ties the region's founding legend to the plot. | Most respected plot in the series [S-P29]; essay arguing the player looks like the villain [S-P28]. [M] |
| Gen VI (and remakes of Gen III) | Fashion-coded group funded by a philanthropist who wants to destroy everyone except members with an ancient weapon. | Cafés, a power plant, a ruins site, a hidden lab in the capital; the weapon rises in the region's center. | Ancient war backstory; destruction threat. | Seen as shallow and abrupt. [L] |
| Gen VII and sequels | A comic street gang of outcasts, and a wellness foundation whose leader is obsessed with interdimensional creatures. | Gang occupies a rain-soaked ghost town; foundation's island lab; a portal to another world. Sequels add a second dimension group. | Family drama (leader is the mother of the player's companion); otherworldly threat. | Characters praised; gang written sympathetically. [L] |
| Gen VIII | A fan club that blocks routes to help the rival's sister, and the league's chairman, who triggers an energy crisis to "save the future". | Fan club obstructs roads and tunnels; the chairman's tower in the capital; the legendary crisis during the final tournament. | Corporate villain revealed late, little prior involvement. | Criticised as anticlimactic and toothless [S-P30] [S-P31]. [M] |
| Gen IX | A student gang of former bullying victims, run by a founder who is secretly a school authority figure; a separate professor/AI arc at the region's crater. | Five gang bases across the open world (timed auto-battles and vehicle bosses). The crater's descent ends the main plot. | The gang plot is a redemption story; the global stakes are the crater plot. | Gang arc reported as well received; no reputable source found [flag]. [L] |
| Gen VIII-era Legends title | No team. An ambiguous authority figure and a time-space disturbance; frenzied guardians. | Rift in the sky above the region. | Mythic, not criminal. | — |
| Gen IX-era Legends title (2025) | A city redevelopment plot; rogue transformed creatures; corporate and mythic layers. | City districts at night. | City-wide. | Not researched; [L]. |

**Patterns for TOWNLIFE.** [M]
1. **Villains appear where daily life is**: theft in towns, takeovers of institutions (radio, power, museums, company towers), then remote dungeons for the climax.
2. **Escalation**: local nuisance → public institution → legendary or region-wide disaster.
3. **Strongest arcs** give the villain a belief players can half-agree with (Gen V), or a clear criminal identity (Gen I). **Weakest** appear only at the end (Gen VIII chairman) or are pure obstruction (Gen VIII fan club).
4. **Tie to the region's legend** is near-universal from Gen III on.
5. **Remakes** improved motives (Gen III remakes) rather than plot structure.

---

## 5. Routes and towns: gaps not covered by the earlier pass

The earlier research pass the brief mentions is not in the repository: I could not find it under `planning/` or in the branch history. This section covers only the gaps named in the brief. [M] unless marked.

- **Trainer density.** Classic routes (Gen I–V) hold roughly 5–15 trainers, triggered by line of sight, so most are unavoidable on the main path; Gen VIII–IX open areas hold fewer, optional trainers, and Gen IX trainers only fight when spoken to. Denser, forced trainers supply XP without grinding but cost time. [L] (my counts from play; no reputable published counts)
- **Rival placement.** Rivals appear at chokepoints: town exits, bridges, before or after halls, and at the final cave before the council. Gen V and VI used several friendly rivals, which diluted each one; critics preferred a single strong rival (Gen II, Gen V's two friends were better received than Gen VI's group). [L]
- **Roadblocks.** Sleeping or stubborn creatures on the road (need an item), trees and boulders (need a field move and a badge), guards who want a drink or a pass, a villain occupying a building, water and waterfalls (need a field move). From Gen VII, field-move roadblocks were replaced by summoned helpers. Gen IX gates areas only by creature levels, which reviewers found confusing ([S-P6] [S-P9]). [H] that these exist; [M] reception.
- **Kindrels note.** Riding is not allowed yet (CLAUDE.md, GDD §26); do not use mount-based roadblocks.

---

## 6. Pacing data

**No reputable source publishes timing between new mechanics, halls and story beats.** Developer interviews describe intent ("reach the end", "for all players") but not timings [S-D1]. Completion-time aggregators give only totals and are anecdotal. Flagged: [L] for everything below.

Structural counts, from game structure rather than timings:
- **Halls:** 8 per mainline game except Gen VII (about 7 captain trials and 4 island leaders' grand trials). Gen I–VI typically put one hall every 1–2 towns.
- **New mechanics:** the series introduces most of its mechanics in the first two halls' stretch (capture, healing, items, type matchups), then one new system per generation's gimmick mid-game (for example, the giant form at the first hall in Gen VIII, the type-change transformation from the first hall in Gen IX).
- **Story beats:** villain encounters typically sit between halls 2–3, 4–5 and 6–7, with a climax before or after the eighth hall; rival battles average 5–8 per game.

**Recommendation.** Measure pacing in Kindrels' own playtests (time and battles between halls, new mechanics and story beats) rather than rely on unsourced genre figures. The playtest track's logs are the right place.
