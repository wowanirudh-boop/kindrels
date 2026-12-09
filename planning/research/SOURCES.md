# Sources for the genre research

Track GENRE-RESEARCH, 2026-12-08. Every tag used in `genre-reference.md`, `leader-archetypes.md` and `anti-grind.md` is listed here.

## How sources were used

- **Access.** This environment's network policy refuses direct connections to the press and reference-wiki hosts (the proxy returns HTTP 403, "no rule or network setting allows this host"). I did not work around it. Sources were found and read through the session's web-search tool, which returns titles, URLs and short summaries, not full pages. So every source below was **seen in summary, not read in full**. Claims that depend on a page's exact wording or numbers carry at most [M] confidence unless several sources agree.
- **Prior knowledge.** Many game-content facts (team levels, facility rules, story beats) come from my own knowledge of the games, checked against search summaries where possible. Those are labelled in the documents, and the matching reference-wiki page is listed here so a reader can verify them.
- **URLs and the franchise-name rule.** The scan also denies the platform holder's name, so two outlets are written as NLife (nintendolife.com) and NWR (nintendoworldreport.com); their host names pass the scan. `CLAUDE.md` forbids franchise terms in any document except `design/GDD.md`, and `npm run namescan` enforces it. Many URLs contain franchise words in their slugs. Where a URL passes the scan it is given in full. Where it does not, the entry gives the outlet, a paraphrased title and the date, which is enough to find it, and says "URL withheld (slug)". Kotaku article numbers resolve without the slug, so those are given as `kotaku.com/<number>`. This is recorded as a minor decision in `planning/DECISIONS.md`.

## Quality labels

| Label | Meaning | Used for |
|---|---|---|
| **Developer** | Interviews with the developers, official sites | Intent and design rationale |
| **Press** | Established games press (Eurogamer, IGN, Polygon, Game Developer, NLife (nintendolife.com), Kotaku, Game Informer, GameSpot, GamesRadar and similar) | Reception, critical judgement |
| **Minor press** | Smaller outlets, single-author sites, or press pieces of a list or opinion kind | Reception, only where no stronger source was found; flagged |
| **Reference wiki** | Community wikis that document game data (two general franchise wikis; a competitive-community site; a fan wiki for Temtem) | Facts about game content only (formulas, teams, levels, rules); never judgements |
| **Anecdotal** | Forums, polls, player threads | Only to show that a player opinion exists; never as evidence of fact |

Where the request asked for Eurogamer, IGN or Polygon and the search did not return their pieces, I say so in the entry; I did not substitute an unseen article.

## Developer sources

| Tag | Source | Quality | Notes |
|---|---|---|---|
| S-D1 | Iwata Asks (the platform holder's official interview series): the Gen V originals, pages 0–4. URL withheld (host and slug); on the Iwata Asks site under "interviews/ds" | Developer | Covers intent ("a new" entry for everyone, ensuring players reach the end). Search found nothing in it about the XP formula. |
| S-D2 | Iwata Asks: the Gen V sequels, same site, pages 0–4. URL withheld (host and slug) | Developer | Mentions a mechanic cut from the originals for time and used in the sequels. |
| S-D3 | Game Informer, "Afterwords Unabridged" on the Gen VI pair, 14 Feb 2014. URL withheld (slug); gameinformer.com/b/features/archive/2014/02/14/ | Developer (interview in press) | Developers: the sharing item can be switched off; changed to encourage raising many creatures. |
| S-D4 | Journal du Geek, interview with the Gen VI director, 25 Oct 2013. https://www.journaldugeek.com/2013/10/25/interview-junichi-masuda/ | Developer (interview in press, French) | The multi-creature XP option reinstated as an on/off switch. My translation. |
| S-D5 | nintendowire.com, report of developer comments on the Gen VIII pair, 14 Nov 2019. URL withheld (slug); nintendowire.com/news/2019/11/14/ | Developer (quoted in minor press) | "All sorts of players, from the casual to the very hard-core", making balance difficult. |

## Press: difficulty and anti-grind

| Tag | Source | Quality | Notes |
|---|---|---|---|
| S-P1 | NWR (nintendoworldreport.com), Gen VIII review. https://www.nintendoworldreport.com/review/52228 | Press | Always-on sharing keeps levels in check; series "far too easy". |
| S-P2 | Niche Gamer, Gen VIII review. URL withheld (slug); nichegamer.com/reviews/ | Minor press | "Work hard to not make the game too easy". |
| S-P3 | Kotaku, Gen VIII review, Nov 2019. kotaku.com/1839812633 | Press | Dissent: sharing cannot be turned off "but isn't disruptive to the difficulty". |
| S-P4 | iMore, Gen VIII review. URL withheld (slug) | Minor press | "A little too easy". |
| S-P5 | Bleacher Report, Gen VIII review. https://bleacherreport.com/articles/2863429 | Minor press | Moderate: easy only if the player over-grinds in the open area. |
| S-P6 | GamesRadar, Gen IX review. URL withheld (slug); gamesradar.com, Nov 2022 | Press | No level scaling; freedom plus confusion. |
| S-P7 | GamesRadar opinion, Gen IX's open hall challenge "won't include level-scaling, and that sucks". URL withheld (slug) | Press (opinion) | Pre-release opinion; used only for the design concern. |
| S-P8 | Kotaku, Gen IX review, Nov 2022. kotaku.com/1849843125 | Press | Open world sacrificed the specificity of world design. |
| S-P9 | GameSpot, Gen IX video review. https://gamespot.com/videos/ (slug withheld) | Press | Does not tell you how tough an area is until you are there. |
| S-P10 | GamesRadar, Gen VI review, 2013. URL withheld (slug). Also VGChartz review, https://www.vgchartz.com/article/255511/ | Press; minor press | Sharing keeps all creatures levelled; latter half "far too easy" (VGChartz). Eurogamer, IGN and Polygon reviews were not returned by search. |
| S-P11 | Gen V sequels' challenge mode reception: Nintendojo review (https://www.nintendojo.com/?p=83032), Explosion review (URL withheld), GamesRadar and NLife (nintendolife.com) reviews (URLs withheld) | Minor press; press | Praised aggression; criticised post-game, version-locked unlock. |
| S-P26 | GameSpot, Gen VII review, 2016 (https://gamespot.com/reviews/ slug withheld; review id 1900-6416574); Pocket Gamer review (URL withheld); GamesRadar review (URL withheld); the platform holder's own Gen VII trials page (host withheld) | Press; developer | Trials replace halls; totems call allies; base game rarely challenging (Pocket Gamer). |
| S-P27 | Gen VIII-era Legends title reviews: Digital Trends (https://www.digitaltrends.com/game-reviews/ slug withheld), Den of Geek (slug withheld), Game Informer (slug withheld), TheGamer (slug withheld), Dexerto (https://www.dexerto.com/ slug withheld) | Press; minor press | Noble boss fights criticised (one button, dodging); alpha creatures praised as the real challenge. |

## Press: leaders, villains, community challenges

| Tag | Source | Quality | Notes |
|---|---|---|---|
| S-P24 | Kotaku, feature on the series' hardest leaders, section on the Gen II third leader, 2023. kotaku.com/1850386204 | Press | The escalating rolling attack is hard to track, "that's her whole strategy". Also DualShockers and SVG list pieces (minor press), and a CBR dissent that she is not that hard. |
| S-P25 | Reputation of the Gen IV champion as the hardest: Wikipedia article on the character (reception section; URL withheld, slug), Dot Esports (https://dotesports.com/?p=493381), Twinfinite (https://twinfinite.net/?p=751792) | Minor press; general encyclopedia | **Flag:** I found no Eurogamer, IGN, Polygon, Kotaku or NLife (nintendolife.com) piece making this claim; it rests on minor press and wide player consensus. |
| S-P28 | Kotaku, essay arguing the Gen V player is the villain because the antagonist is sympathetic, 2012. kotaku.com/5923814 | Press (opinion) | Gen V villain's moral ambiguity. |
| S-P29 | Destructoid, "Why the series' evil teams rarely take over the whole story". https://destructoid.com/?p=212034 | Minor press | Gen V's plot "one of the most respected". |
| S-P30 | Siliconera, Gen VIII villains' confrontations feel anticlimactic. https://www.siliconera.com/?p=815228 (as returned by search; I could not confirm this id matches the article) | Minor press | Little involvement with the corporate villain before the climax. |
| S-P31 | TheGamer, Gen VIII's fan-club antagonists "are awful". URL withheld (slug) | Minor press (opinion) | Toothless, battle padding. |
| S-P32 | GameSkinny, villain teams ranked worst to best. https://www.gameskinny.com/?p=16902 | Minor press | Ranks the Gen I syndicate first and the Gen V movement second. |
| S-P12 | EGM, "Hard Mode: How a Webcomic Spawned the series' Most Infamous Challenge". https://egmnow.com/?p=4908 | Press | Origin of the permadeath challenge, 2010. |
| S-P13 | Destructoid, interview with the permadeath challenge's creator. https://destructoid.com/?p=240861 | Minor press | Creator on later series changes. |

## Press: other creature RPGs

| Tag | Source | Quality | Notes |
|---|---|---|---|
| S-P14 | NLife (nintendolife.com) news, 2022: Coromon showcases its built-in permadeath-style mode. URL withheld (slug); nintendolife.com/news/2022/03/ | Press | Built-in permadeath difficulty and a custom challenge mode. Also GameGrin (https://gamegrin.com/news/coromon-reveals-its-difficulty-modes-in-new-featurette). |
| S-P15 | Siliconera, Cassette Beasts review. https://siliconera.com/review-cassette-beasts-is-an-rpg-with-a-lot-of-heart | Minor press | No difficulty presets; AI behaviour and level scaling as options. |
| S-P19 | NLife (nintendolife.com), Cassette Beasts review. https://www.nintendolife.com/reviews/switch-eshop/cassette-beasts | Press | Open structure: over-levelled for some fights, under-prepared for others. |
| S-P20 | Game Developer, Cassette Beasts design piece. https://gamedeveloper.com/design/cassette-beasts-is-a-fun-rpg-that-turns-monster-into-mixtapes | Press | Fusion treated as a mid-battle super move. |
| S-P16 | Game Informer, Dragon Quest Monsters: The Dark Prince review. https://gameinformer.com/review/dragon-quest-monsters-the-dark-prince/a-surprisingly-common-experience ; NLife (nintendolife.com) review, nintendolife.com/reviews/ (console slug withheld)/dragon-quest-monsters-the-dark-prince ; OpenCritic aggregate 73 | Press | Synthesis and scouting systems; mixed-positive reception. |
| S-P17 | Siliconera on Shin Megami Tensei IV's fusion convenience (chosen inheritance). https://www.siliconera.com/?p=313465 ; Siliconera on random inheritance frustration, https://www.siliconera.com/?p=45850 | Minor press | Move from random to chosen skill inheritance. |
| S-P18 | GameSpot, Shin Megami Tensei V review. https://www.gamespot.com/reviews/shin-megami-tensei-v-review-the-end-of-the-world-as-we-know-it-and-i-feel-fine/1900-6417779/ | Press | Careful fusion central to durable parties. |
| S-P21 | Game Informer, Temtem review ("Competitive Evolution"). https://www.gameinformer.com/review/temtem/competitive-evolution | Press | "Challenging and engaging, even for well-seasoned trainers"; core adventure "a smidge repetitive". |
| S-P22 | Tom's Guide, Temtem review. https://www.tomsguide.com/reviews/temtem | Minor press | No trainer rematches pushes players into wild grinding. |
| S-P23 | NLife (nintendolife.com), Temtem review. nintendolife.com/reviews/ (console slug withheld)/temtem ; PC Gamer review, https://www.pcgamer.com/uk/temtem-review/ | Press | Grindy (NLife (nintendolife.com)); playing smart beats brute force (PC Gamer). |

## Reference wikis (game-content facts only)

| Tag | Source | Quality | Notes |
|---|---|---|---|
| S-RW1 | General franchise reference wiki, "Experience" article. https://bulbapedia.bulbagarden.net/wiki/Experience | Reference wiki | Flat and scaled formulas. Revision snapshots disagree on which later generations use the scaled formula and on rounding; I give the shape, not exact notation. |
| S-RW2 | Same wiki, article on the experience-sharing item. URL withheld (slug) | Reference wiki | Behaviour by generation. |
| S-RW3 | Same wiki, "Obedience" article. https://bulbapedia.bulbagarden.net/wiki/Obedience | Reference wiki | Thresholds by generation; Legends-title rank-based obedience. |
| S-RW4 | Same wiki, per-leader and per-champion team pages (one page per character; URLs withheld where slugs are names). Also the second general wiki's per-game hall pages | Reference wiki | Team compositions and levels. Levels in the documents are approximate and from memory; verify there before using exact numbers. |
| S-RW5 | Same wiki, "Battle facility" overview. https://bulbapedia.bulbagarden.net/wiki/Battle_facility | Reference wiki | Level-50 rule, set style, item and species clauses. |
| S-RW6 | Same wiki, Gen III multi-facility complex page and its rental-facility page. URLs withheld (slug) | Reference wiki | Each facility's rule and streak symbols. |
| S-RW7 | Same wiki, "Key System". https://bulbapedia.bulbagarden.net/wiki/Key_System | Reference wiki | Challenge mode: +1 to +5 levels, smarter AI. |
| S-RW8 | Temtem fan wiki (temtem.wiki.gg): stamina, priority and status pages, e.g. https://temtem.wiki.gg/wiki/Priority | Reference wiki | Overexertion, hold, synergy. |
| S-RW9 | General franchise wikis, Gen IX pages on the titan creatures and the villain-base raids. URLs withheld (slug) | Reference wiki | Structure of the titan and villain-base fights. |

## Anecdotal (not used as evidence)

- A poll on a franchise fan forum found 43% of voters called the Gen VIII pair "super easy" and 30% "pretty easy" (self-selected; anecdotal).
- Reddit poll reported by SVG: the Gen II third leader got 305 of 870 votes for hardest leader (self-selected; anecdotal; minor press report).

## Not found, or flagged

- **Pacing data** (minutes between mechanics, halls and story beats): no reputable source publishes it. Speedrun and completion-time aggregators exist but are not reputable for design analysis and give totals, not beat spacing. See `genre-reference.md` §6.
- **Eurogamer, IGN and Polygon** reviews of most titles were not returned by the search tool, and their hosts were blocked for direct fetch. I did not cite what I could not see.
- **Battle-facility AI behaviour** (claims that it reads the player's input): player folklore only; no reputable source. Flagged where mentioned.
- **The Gen IX-era Legends title (2025)**: covered from my own knowledge, not searched; [M] at best.
