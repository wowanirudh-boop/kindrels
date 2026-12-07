# Creature name clearance (N1): preliminary search

**Date:** 2026-12-07. **Scope:** every family and form display name in `content/families/*/data.ts` on `main` at `3533f3e`, with the 37 T23b renames (branches `claude/T23b-a` to `-d`) substituted for the names they replace: 874 names, 392 family (stage-1) names and 482 other forms.

> **This is a preliminary search, not legal clearance.** It finds obvious collisions and unfortunate meanings. It is not a trademark opinion. Before launch, a trademark professional should run a full search of the final names in the target markets and classes (9, 28, 41 at least).

## Summary

| Class | All names | Family names | Other forms |
|---|---|---|---|
| clear | 716 | 304 | 412 |
| watch | 126 | 71 | 55 |
| conflict | 32 | 17 | 15 |
| **total** | 874 | 392 | 482 |

The 32 conflicts are in two tiers: **A** (19), where a rename is recommended, and **B** (13), which are borderline and the owner's call. See [Conflicts and proposed replacements](#conflicts-and-proposed-replacements).

## Method

1. **Name extraction.** The display name of every form was taken from `content/families/*/data.ts` (874 names, 392 families). `brief.ts` is not complete on its own, because `impkin` builds its names with a helper. The T23b renames were read from the diffs of `claude/T23b-a` to `claude/T23b-d` against `main` and substituted. The earlier results for the 22 old names they replace are kept in [Superseded names](#superseded-names).
2. **Web search.** Each name was searched once, as an exact phrase in quotes, with a server-side web search. A second search was run only to confirm a likely hit. The aim was to find creatures, characters, items, products or titles in games, anime, toys, cards or entertainment.
3. **Trademark spot-check.** This was run for every family name, mostly in batches of 3 names per query, against `trademarks.justia.com` (a mirror of USPTO records) and `uspto.gov`. Forms were spot-checked only when step 2 found something.
4. **Meaning check.** Each name was checked for slurs, sexual or obscene readings, and unfortunate words in English (including slang), Spanish, Hindi, Japanese (romanised), Portuguese, French and German. This relied on the searching agent's own language knowledge, confirmed by a search when in doubt. Flags that come only from language knowledge are marked "language knowledge (no URL)".
5. **Classification.** **clear** means nothing relevant was found. **watch** means a similar but different mark, the same name in an unrelated class, a low-presence fan or indie use, or a mild meaning. **conflict** means the same or a confusingly similar name for a creature, character, item or product in games, toys or entertainment, or an offensive meaning. Exact-name hits in major titles were weighted above one-letter matches with obscure things, as the integrator asked.
   The Family column gives the family id on `main`. The T23b branches rename some family ids, for example `guardkit` to `grizzpark`; the form names are what matter.
6. **Replacements.** Each conflict has 3 proposed replacements, made under §3.6 of `planning/creature-design.md`:
   - each starts with the current name's first letter, which is in its batch's reserved letters (`planning/production/P*.md`);
   - each keeps the family's shared morpheme where that morpheme is not itself the problem.

   A script checks every replacement:
   - 5 to 11 ASCII letters;
   - not a hash match in the franchise denylist (`tools/namescan/denylist.json`);
   - edit distance of at least 3 to every catalog name;
   - no 5-letter prefix shared with another family, or with a replacement proposed for another family.

   Each replacement was then screened the same way as the catalog names: one exact search, a batched trademark search and a meaning check. Not checked by script: "no two families in one region share a first syllable". `npm run family:rename` and the catalog checks should catch that.

### Sources and reliability

| Source | Use | Reliability |
|---|---|---|
| Server-side web search (US results) | all names | Discovery only. Hit quality depends on the engine, and a missing hit is not proof of absence. |
| Justia Trademarks (mirror of USPTO records) | trademark spot-checks | **Official data, secondary host.** US only. Search snippets can miss marks, and batched OR queries can dilute results. |
| uspto.gov pages (TTAB, office actions, Official Gazette) found by search | trademark spot-checks | **Official.** Found by search, not by querying the register. |
| USPTO Trademark Search (tmsearch.uspto.gov), WIPO Global Brand Database, TMview/EUIPO | — | **Not reachable.** This environment's network proxy refuses the connection (HTTP 403 on CONNECT), so they were not queried. Non-US marks (EU, Japan, India and others) were therefore not checked. |
| Publisher and official game pages | evidence | official |
| Fan and community wikis (Fandom, wiki.gg, Bulbapedia, consolegameswiki and others) | evidence | wiki: usually accurate on in-game names, but not authoritative |
| Forums, stores, itch.io, social media, blogs | evidence | anecdotal |

Each evidence link in the tables carries its tag (`official`, `wiki` or `anecdotal`).

### Limitations

- **One query per name.** Names that only appear in non-English titles, or on pages the search engine ranks poorly, can be missed.
- **No non-US trademark registers**, and no full USPTO register search (see the table above).
- **Search budget.** Web search is capped at 200 queries per turn across all agents, so the work ran in 7 waves. This is why searches are mostly one per name.
- **Meaning checks are not native-speaker reviews.** Hindi, Japanese and Portuguese coverage in particular is best-effort.
- **Classing is judgement.** Borderline cases are marked as such. The owner may move B-tier items to watch.
- **Some search results contained injected instructions.** The agents ignored them.
- **Franchise names are withheld.** `npm run namescan` scans `planning/`, so any denylisted franchise term in an agent's note is replaced with `[franchise term]`, and franchise-site URLs with a placeholder. The underlying hit is described in words.

## Conflicts and proposed replacements

Replacements are listed in order of preference. Each one passed the script checks. Its screening class is given in brackets. Use a `clear` option first.

### Tier A: rename recommended

| Name | Family | Kind | Why | Evidence | Replacements (screening) |
|---|---|---|---|---|---|
| **Bladewing** | bladedart | form | Used as creature names in World of Warcraft, an item in Diablo Immortal, an indie game title (and a well-known card-game dragon); heavily used in games. | [wiki](https://wowpedia.fandom.com/wiki/Adherent_Bladewing) [wiki](https://warcraft.wiki.gg/wiki/Time-Lost_Bladewing) [anecdotal](https://game8.co/games/Diablo-Immortal/archives/378699) [anecdotal](https://lyl-games.itch.io/bladewings) | Bladehawker (clear), Bladevane (clear), Bladeglint (clear) |
| **Candlecap** | candlecap | family | Exact name of a magic item in the published Pathfinder 2e game; also a generic descriptive term, so owner may judge it a weak conflict. | [official](https://2e.aonprd.com/Equipment.aspx?ID=4864) [official](https://2e.aonprd.com/Equipment.aspx?ID=2332) [anecdotal](https://www.eden.co.uk/church-supplies/candle-accessories/candle-caps/candle-cap-7-cm) | Chandlewisp (clear), Candlepipe (watch), Cindercap (watch) |
| **Cosmolamp** | cosmolamp | family | Exact same name as an item in a major MMO (Final Fantasy XIV). | [wiki](https://consolegameswiki.com/wiki/Cosmolamp) | Cometfly (clear), Cosmoflare (clear), Clusterglow (clear) |
| **Forgemaul** | forgling | form | Same name as 'Forge Maul', a weapon base item in Path of Exile 2. | [wiki](https://poe2db.tw/us/Forge_Maul) [wiki](https://www.poe2wiki.net/wiki/Advanced_Forge_Maul) | Forgewyrm (clear), Forgecasque (clear), Forgehelm (clear) |
| **Frostmantle** | frostbur | form | Identical name used for a named creature in the published MMO Lord of the Rings Online (minor mob, but same name, same category). | [wiki](https://lotro-wiki.com/wiki/Frostmantle) [wiki](https://thegameswiki.com/crimson-desert/wiki/frost-mantle) | Frostshawl (clear), Frostdrape (clear), Frostcowl (watch) |
| **Galvantis** | galvantis | family | Shares the distinctive 'Galvant-' stem with a well-known franchise creature ([franchise term]) and is one letter from the music act/mark Galantis. | anecdotal: status.penumbra.zone (URL withheld for namescan) [official](https://trademarks.justia.com/owners/galantis-inc-2022588/) | Gaunstrike (clear), Gaunthorn (clear), Gyremantis (watch) |
| **Geypup** | geypup | family | Reads aloud as 'gay pup', a term from the pup-play sexual subculture; no web/TM hits for the name itself (flag from language knowledge, not verified by search because budget was exhausted). | language knowledge (no URL) | Gusherpup (clear), Geysercalf (clear), Geyserpup (watch) |
| **Gizzchick** | gizzchick | family | 'Gizz' is a recognised variant spelling of the sexual slang 'jizz', and 'Gizz'+'chick' reads as a crude sexual phrase; no game/TM hits (flag from language knowledge, not verified by search because budget was exhausted). | language knowledge (no URL) | Gulletchick (clear), Gnawchick (clear), Gorgechick (watch) |
| **Gravewing** | gravebat | form | Exact name of a creature/mount type in World of Warcraft. | [wiki](https://warcraft.wiki.gg:443/wiki/Gravewing) [anecdotal](https://warcraftmounts.com/mounts/mastercraftgravewing.php) | Graveshroud (clear), Gravewrap (clear), Gravelinen (watch) |
| **Grizzvolt** | guardkit | form | One letter (v/b) from Palworld's Electric bear Pal Grizzbolt, with near-identical sound and the same concept. | [wiki](https://palworld.wiki.gg/wiki/Grizzbolt) [wiki](https://www.palworld.tools/pals/grizzbolt) | Gristshade (clear), Glimcanopy (clear), Grisolar (watch) |
| **Moxling** | moxling | family | Borderline: one sound off 'Moshling', a registered mark for collectible creatures in a known kids' creature-collecting franchise. | [wiki](https://moshimonsters.fandom.com/wiki/File:Moshlings_P_1.jpg) [official](https://trademarks.justia.com/776/14/moshlings-77614926.html) [anecdotal](https://modrinth.com/mod/mosslings) | Moxidart (clear), Moxiscale (clear), Moxikin (watch) |
| **Prickstat** | prickstat | family | Borderline: opens with 'prick', English vulgar slang for penis and a common insult, which readers will notice. | language knowledge (no URL) | Prongstat (clear), Pinstat (clear), Pelstat (watch) |
| **Prickstorm** | prickstat | form | Borderline: opens with 'prick', English vulgar slang for penis and a common insult, which readers will notice. | language knowledge (no URL) | Prongstorm (clear), Pinstorm (watch), Pelstorm (clear) |
| **Shagling** | shagling | family | Opens with 'shag', common British/Commonwealth slang for sex; reads as 'shagging' to UK/AU players. | [official](https://greensdictofslang.com/entry/57mm5ca) [official](https://dictionary.com/browse/shagging) | Slateling (clear), Scarpcalf (clear), Stepyak (clear) |
| **Starwinder** | sandsift | form | Exact title of a published 1996 PlayStation game and a current Steam game; titles, not creatures, but same name in games. | [wiki](https://en.wikipedia.org/wiki/Starwinder) [official](https://store.steampowered.com/app/5470000) | Starcoil (clear), Starserpent (watch), Starhelix (watch) |
| **Swirlink** | sheenink | form | Borderline: about two letters off [franchise term], a creature in the major franchise, with the same 'Swirl-' stem and similar sound. | wiki: bulbapedia.bulbagarden.net (URL withheld for namescan) | Sheencoil (clear), Swashink (clear), Sheenwhorl (clear) |
| **Twinkgeck** | twinkcap | family | Leading syllable 'Twink' reads as sexual/gay slang (also a derogatory term); no product conflict found. | [wiki](https://Www.wikipedia.org/wiki/Twink_(gay_slang)) [official](https://www.dictionary.com/browse/twink) | Thatchcap (clear), Tinsoot (clear), Tilecap (watch) |
| **Voidwarden** | voidhatch | form | Exact name of a character class in the major board game Gloomhaven (Jaws of the Lion). | [anecdotal](https://gameslikefinder.com/article/gloomhaven-voidwarden-guide/) | Voidlidder (clear), Voidtrapper (watch), Voidbulwark (watch) |
| **Wobfin** | wobfin | family | One letter off Gobfin, a water creature in Palworld (a major creature-collecting title); same -fin water-creature concept. | [wiki](https://palworld.wiki.gg/wiki/Gobfin) [anecdotal](https://op.gg/ro/palworld/pals/gobfin) | Woblobe (clear), Wobpaddle (clear), Wobwaddle (watch) |

### Tier B: borderline, owner's call

| Name | Family | Kind | Why | Evidence | Replacements (screening) |
|---|---|---|---|---|---|
| **Cobblehulk** | cobblecalf | form | Two letters from 'Rubblehulk', a published trading-card creature; borderline, rhymes and same -hulk structure. | [anecdotal](https://tappedout.net/mtg-card/rubblehulk/combos/) | Cobblebrute (clear), Cobbleback (clear), Cobblehide (watch) |
| **Dropod** | dropod | family | Pronounced the same as 'drop pod', a generic sci-fi term used as an item/vehicle in many games (Deep Rock Galactic, Farworld Pioneers, Destiny); weak as a mark and hard to own. | [wiki](https://farworldpioneers.wiki.gg/wiki/Drop_Pod) [anecdotal](https://sassy-0m.itch.io/droppod-drg) [wiki](https://Tvtropes.org/pmwiki/pmwiki.php/Main/DropPod) [official](https://trademarks.justia.com/880/89/dropods-88089939.html) | Dripseed (clear), Drupling (watch), Dangleroot (watch) |
| **Furlin** | furlin | family | Nearly homophonous with Furlings, a current Funrise interactive plush toy line (and a Stargate alien race); borderline, owner should review. | [official](https://prnewswire.com/news-releases/funrise-announces-launch-of-furlings-new-curiously-cute-interactive-plush-302223530.html) [anecdotal](https://www.mumzworld.com/sa-en/brands/furlings) [wiki](https://en.wikipedia.org/wiki/Furling) [official](https://trademarks.justia.com/792/06/furlion-79206488.html) | Furlcoil (clear), Furlsnail (clear), Furlwhorl (clear) |
| **Hailbrute** | hailcub | form | Differs by about 2 letters and sounds close to Helbrute, a well-known Warhammer 40,000 unit (borderline; owner may judge it watch). | [wiki](https://www.40k.app/995/factions/world-eaters/units/helbrute) [wiki](https://gamewith.ai/warhammer-survivors/ru/enemies/helbrute) | Hailbrawn (clear), Hailpelt (clear), Hailmauler (clear) |
| **Impyre** | impkin | form | Sounds the same as, and is one letter from, the published game 'Impire' (Paradox, 2013); no trademark record for it was found. | [wiki](https://www.Wikipedia.org/wiki/Impire) [wiki](https://bafybeiemxf5abjwjbikoz4mc3a3dla6ual3jsgpdr4cjr3oz3evfyavhwq.ipfs.dweb.link/wiki/Impyre_Concord.html) | Impcinder (clear), Impember (clear), Impflare (watch) |
| **Jadebloom** | jadebud | form | Borderline: 'Jade Bloom' is a cosmetic mount in Trove, a descriptive phrase for a minor item; trademark step not run because the search budget ran out. | [wiki](https://trovesaurus.com/collections/mount/blastflower_spring?lang=en) [anecdotal](https://jadebloom.com/ingredients) | Jadecorolla (clear), Jadelily (clear), Jademoon (watch) |
| **Jadespine** | jadebud | form | Exact word 'Jadespine' is the name prefix of a creature in a major MMO (Jadespine Basilisk). | [wiki](https://warcraft.wiki.gg/wiki/Jadespine_Basilisk) [wiki](https://wowclassicdb.com/tbc/npc/4863) | Jadethorn (clear), Jadequill (clear), Jadeareole (clear) |
| **Kragtusk** | kragtusk | family | Borderline: rhymes with and is 2 letters from Thragtusk, a well-known Magic: The Gathering Beast creature card. | [official](https://scryfall.com/card/sld/238/thragtusk) | Kragtitan (clear), Kragknuckle (clear), Kragwalrus (clear) |
| **Lithrune** | lithgaze | form | Borderline: reads as 'Lith rune', an item (the Lith Rune of Ritual) in Diablo IV, a major title. | [anecdotal](https://www.vhpg.com/?p=79139) [wiki](https://diablo4.life/database/runewords/LithTun) | Lithglyph (clear), Lithsigil (clear), Lithcarve (clear) |
| **Maulpaw** | maulpaw | family | Borderline: one letter off and pronounced almost the same as Mawpaw, a creature in Rayman 3 (major series, minor creature). | [wiki](https://raymanpc.com/wiki/en/Mawpaw) [official](https://trademarks.justia.com/874/98/maypaw-87498583.html) | Maulbruin (clear), Maulmoon (clear), Maulcrest (clear) |
| **Shockfin** | shockprawn | family | Exact name of an electric fish item in the well-known game Enshrouded; borderline since it is a generic compound and an item, not a headline creature. | [wiki](https://shrouded.tools/en/wiki/items/2176589336/) | Shockbarb (clear), Shockbeard (clear), Shockflare (watch) |
| **Undertusk** | undertusk | family | Differs by two letters from 'Thundertusk', a Games Workshop Age of Sigmar monster sold as a miniature (borderline: 'under' vs 'thunder' read differently). Trademark search NOT run (budget exhausted). | [wiki](https://ageofsigmar.lexicanum.com/wiki/Thundertusk) | Upheaver (clear), Uprootusk (clear), Upthrust (watch) |
| **Zenibound** | zenibound | family | Borderline: one inserted letter from ZEN BOUND, a registered class-9 mark for a published puzzle game (a game title, not a creature, and modest presence). | [official](https://trademarks.justia.com/777/89/zen-bound-77789210.html) [wiki](https://en.wikipedia.org/wiki/Zen_Bound) | Zenorbit (clear), Zenithop (watch), Zenileap (watch) |

### Linked renames

When a family root is the problem, its sibling forms must follow the root, even though they are only on watch themselves.

| Name | Family | Why | Replacements (screening) |
|---|---|---|---|
| **Grizzpark** | guardkit | Name itself not found, but Grizz- plus electric spark motif sits close to Palworld's electric bear Grizzbolt. | Gristkit (clear), Glimtail (watch), Grisol (watch) |
| **Geyspout** | geypup | Mild: 'Gey' prefix without 'ser' can read as 'gay spout'; no web hits for the name. | Gushspout (clear), Geyserspout (clear), Geyserjet (watch) |
| **Gizzcondor** | gizzchick | Same 'Gizz' prefix as Gizzchick (arguable 'jizz' reading), milder without 'chick'; no web hits. | Gulletking (clear), Gnawcondor (clear), Gorgecondor (clear) |

The replacement sets are matched by position across forms of the same family:
- Gristkit/Gristshade, Glimtail/Glimcanopy, Grisol/Grisolar for the Grizzpark/Grizzvolt family. The integrator decided to rename this whole family, and these avoid the grizz, volt, bolt and spark stems;
- Gusherpup/Gushspout, Geysercalf/Geyserspout, Geyserpup/Geyserjet for Geypup/Geyspout;
- Gulletchick/Gulletking, Gnawchick/Gnawcondor, Gorgechick/Gorgecondor for Gizzchick/Gizzcondor;
- Prongstat/Prongstorm, Pinstat/Pinstorm, Pelstat/Pelstorm for Prickstat/Prickstorm.

### Watch items worth a second look

These are not conflicts. They sit close to the creature-collecting franchise's naming, or carry a mild meaning:

- **Rockpika**: Borderline: 'rock pika' is a real animal name (descriptive), but the 'pika' syllable strongly evokes the franchise mascot and search links it to Rock Pikmin.
- **Pangyron**: Borderline: visually close to a franchise panda creature's name (shared 'Pang' start and 'ro' sound), but differs by about 3 letters.
- **Phosmander**: Borderline: '-mander' ending echoes the franchise's fire-lizard starter (from 'salamander'); no exact hit found.
- **Squallow**: No exact hit; squall+swallow blend sits near the major franchise's swallow-line bird creature name (2-3 letters off); borderline, owner may want a less similar bird name.
- **Sereclaw**: No exact hit; visually close to the French name of a creature in the major franchise and to a Heretic enemy; borderline, differs by 2+ letters.
- **Pondrakon**: Borderline: shares 'Pondra-' with a French-localised creature name in the major series, but differs by several letters.
- **Whorlip**: Borderline: shares 'wh_rlip' with the franchise creature [franchise term], and its form Venowhorl mirrors that line's [franchise term]; consider a rename if the creature is also a curled bug. *N1 note: the Whorlip family is a sea snail, not a curled bug, so a rename is optional.*
- **Venowhorl**: Borderline: name itself unused, but the veno+whorl family pairing echoes the franchise's [franchise term]/[franchise term] line. *N1 note: the Whorlip family is a sea snail, not a curled bug, so a rename is optional.*
- **Onyxwhorl**: searched-step1-only; no hits. Mild meaning flag: the visible syllable 'whor' could be read as 'whore' by some readers (whorl itself is innocent).
- **Hoarscythe**: 'Hoar' (frost) is a homophone of 'whore' when spoken aloud; arguable unfortunate reading.
- **Hoarsprig**: 'Hoar' (frost) is a homophone of 'whore' when spoken aloud; arguable unfortunate reading.
- **Usnigrove**: Borderline meaning check: the 'nig' sequence in Us-ni-grove could be noticed by some readers; no external hits found.
- **Knotnymph**: Mild arguable reading: 'knot' sounds like 'naughty' and 'nymph' has a sexual slang sense ('nympho'), so it can be heard as 'naughty nymph'; borderline.
- **Nutgrub**: Same name used as a deer-feed brand (unrelated class); 'nut' also carries mild sexual slang.
- **Hazepod**: Mild connotation: 'haze' + 'pod' can read as cannabis/vape-pod slang; also near Blazepod.
- **Rubbun**: Mild: can read as 'rub bun(s)' innuendo in English; similar-but-different toy brand Rubbabu.
- **Leerpine**: Mild meaning: 'leer' is an English word for a sly or lascivious look; no name collisions found.
- **Leersable**: Mild meaning: begins with English 'leer' (sly or lascivious look); no name collisions found.
- **Twigjab**: Similar to 'Twigjack', a tabletop RPG creature (Pathfinder); reads as a different word but consider. Trademark search NOT run (budget exhausted).
- **Bitternight**: Exact first name of a secondary character (Bitternight Darknibs) in the Dimension 20 actual-play show; owner may prefer to rename.

## All names

Evidence is given for watch and conflict only.

| Name | Family | Kind | Class | Note | Evidence |
|---|---|---|---|---|---|
| Aerofuzz | aerofuzz | family | clear | | |
| Aerolumen | aerofuzz | form | clear | | |
| Aerosilk | aerofuzz | form | clear | | |
| Algiloth | algiloth | family | clear | | |
| Ammorbit | ammorbit | family | clear | | |
| Arcfledge | arcfledge | family | watch | No exact hits; near-identical ARCLEDGE mark exists but in an unrelated class. | [official](https://trademarks.justia.com/986/64/arcledge-98664746.html) |
| Arcstilt | arcfledge | form | clear | | |
| Asterfist | asterfist | family | clear | | |
| Aurapuff | aurapuff | family | clear | | |
| Axobrawl | axomere | form | clear | | |
| Axodelve | axomere | form | clear | | |
| Axofen | axomere | form | clear | | |
| Axoglow | axomere | form | clear | | |
| Axomere | axomere | family | watch | Similar names exist: a low-presence fan-made creature (Axomite) and an abandoned pharma mark (AXOMERA). | [wiki](https://omnis-region.fandom.com/wiki/Axomite?oldid=7350) [official](https://ttabvue.uspto.gov/ttabvue/v?eno=1&mode=frame&pno=79258352&pty=EXT) |
| Axotarn | axomere | form | clear | | |
| Axowraith | axomere | form | clear | | |
| Bannerwig | bindlebug | form | clear | | |
| Barbwig | bindlebug | form | clear | | |
| Bathyseer | bathyseer | family | clear | | |
| Beaconbill | puffwick | form | clear | | |
| Beamspire | beamwhelk | form | clear | | |
| Beamwhelk | beamwhelk | family | clear | | |
| Bellowbeak | bellowpip | form | clear | | |
| Bellowmaw | bellowpip | form | clear | | |
| Bellowpip | bellowpip | family | clear | | |
| Bilgewig | bindlebug | family | clear | | |
| Bitternight | bitternook | form | watch | Exact first name of a secondary character (Bitternight Darknibs) in the Dimension 20 actual-play show; owner may prefer to rename. | [wiki](https://dimension20.fandom.com/wiki/Bitternight_Darknibs) |
| Bitternook | bitternook | family | clear | | |
| Bladedart | bladedart | family | clear | | |
| Bladewing | bladedart | form | conflict | Used as creature names in World of Warcraft, an item in Diablo Immortal, an indie game title (and a well-known card-game dragon); heavily used in games. | [wiki](https://wowpedia.fandom.com/wiki/Adherent_Bladewing) [wiki](https://warcraft.wiki.gg/wiki/Time-Lost_Bladewing) [anecdotal](https://game8.co/games/Diablo-Immortal/archives/378699) [anecdotal](https://lyl-games.itch.io/bladewings) |
| Blarecalf | blarecalf | family | clear | | |
| Blarehorn | blarecalf | form | clear | | |
| Bloomjelly | bloomote | form | clear | | |
| Bloomote | bloomote | family | clear | | |
| Bobspin | bobspin | family | clear | | |
| Bobwhirl | bobspin | form | clear | | |
| Bogdragoon | bogwhelp | form | watch | Close to the generic 'Bog Dragon' used as a creature name in several games (Dragon Mania Legends, Pathfinder, DragonVale); descriptive term, different spelling. | [wiki](https://dragon-mania-legends.wiki/wiki/Bog_Dragon) [official](https://2e.aonprd.com/MonsterFamilies.aspx?ID=635) [anecdotal](https://www.dndbeyond.com/monsters/1559477-adult-bog-dragon) |
| Bogwhelp | bogwhelp | family | clear | | |
| Boilcalf | boilcalf | family | clear | | |
| Boilhorn | boilcalf | form | clear | | |
| Bolidray | bolidray | family | clear | | |
| Bonflare | bonfox | form | clear | | |
| Bonfox | bonfox | family | clear | | |
| Boughkin | boughkin | family | clear | | |
| Boughnose | boughkin | form | clear | | |
| Boughsage | boughkin | form | clear | | |
| Bowreaper | bowreed | form | clear | | |
| Bowreed | bowreed | family | clear | | |
| Bowscythe | bowreed | form | clear | | |
| Brackhaven | brackhaven | family | clear | | |
| Brawlhammer | brawlkin | form | clear | | |
| Brawlkin | brawlkin | family | clear | | |
| Brawlprawn | brawlkin | form | watch | Reversed form of 'Prawn Brawl', a small indie itch.io game; low presence. | [anecdotal](https://mappofu.itch.io/prawn-brawl) |
| Brazflit | brazflit | family | clear | | |
| Brazlantern | brazflit | form | clear | | |
| Brazmoth | brazflit | form | clear | | |
| Brewdash | brewdash | family | watch | Same name is a US trademark of a beverage-delivery company; unrelated class. | [official](https://trademark.justia.com/owners/brewdash-inc-5304218) |
| Brewstrider | brewdash | form | clear | | |
| Brimboil | brimbub | form | clear | | |
| Brimbub | brimbub | family | clear | | |
| Bristlepig | bristlepig | family | clear | | |
| Bristletusk | bristlepig | form | clear | | |
| Brontegale | brontegale | family | clear | | |
| Brookskip | brookskip | family | clear | | |
| Brookweaver | brookskip | form | clear | | |
| Bubomire | bubomire | family | clear | | |
| Bullarcher | bullfry | form | clear | | |
| Bullfry | bullfry | family | clear | | |
| Bullspout | bullfry | form | clear | | |
| Cablebarb | cablefry | form | clear | | |
| Cablecrag | cablefry | form | clear | | |
| Cablefry | cablefry | family | clear | | |
| Cablemaw | cablefry | form | clear | | |
| Candlecap | candlecap | family | conflict | Exact name of a magic item in the published Pathfinder 2e game; also a generic descriptive term, so owner may judge it a weak conflict. | [official](https://2e.aonprd.com/Equipment.aspx?ID=4864) [official](https://2e.aonprd.com/Equipment.aspx?ID=2332) [anecdotal](https://www.eden.co.uk/church-supplies/candle-accessories/candle-caps/candle-cap-7-cm) |
| Charlug | charlug | family | clear | | |
| Charsnout | charlug | form | clear | | |
| Chartusk | charlug | form | clear | | |
| Chasmole | chasmole | family | clear | | |
| Chasmseer | chasmole | form | clear | | |
| Chasmspade | chasmole | form | clear | | |
| Chillcurl | chillcurl | family | watch | Same words used as a hair-care product line name; unrelated class. | [anecdotal](https://www.ulta.com/p/chill-curl-heatless-styling-set-pimprod2056952) [official](https://gimmebeauty.com/products/heatless-curling-set-for-thick-hair-4-ct) |
| Chillipede | chillcurl | form | clear | | |
| Choirwing | echolet | form | clear | | |
| Cindrime | cindrime | family | clear | | |
| Cirrip | cirrip | family | clear | | |
| Cirrogust | cirrip | form | clear | | |
| Cirrotern | cirrip | form | clear | | |
| Clackfist | clackpip | form | clear | | |
| Clacknova | clackpip | form | clear | | |
| Clackpip | clackpip | family | clear | | |
| Clackstar | clackpip | form | watch | One letter from Clockstar, a small educational electronics kit; different product type. | [official](https://circuitmess.com/products/clockstar) |
| Cloakit | cloakit | family | watch | Same name used by an ad-cloaking software service and a messaging app; unrelated class, no trademark record found. | [anecdotal](https://app.cyberyozh.com/blog/Cloakit/) [anecdotal](https://www.producthunt.com/products/cloak-it-secret-messages/alternatives) |
| Cloakwade | cloakit | form | clear | | |
| Cloakwraith | cloakit | form | clear | | |
| Clodcrater | clodskip | form | clear | | |
| Clodfin | clodskip | form | clear | | |
| Clodskip | clodskip | family | clear | | |
| Clodwyrm | clodskip | form | clear | | |
| Cobblebloom | cobblecalf | form | clear | | |
| Cobblecalf | cobblecalf | family | clear | | |
| Cobblehulk | cobblecalf | form | conflict | Two letters from 'Rubblehulk', a published trading-card creature; borderline, rhymes and same -hulk structure. | [anecdotal](https://tappedout.net/mtg-card/rubblehulk/combos/) |
| Cogchamber | cogwhorl | form | clear | | |
| Cogsage | cogwhorl | form | clear | | |
| Cogwhorl | cogwhorl | family | clear | | |
| Conduray | conduray | family | clear | | |
| Coronarch | coronip | form | clear | | |
| Coronip | coronip | family | clear | | |
| Cosmolamp | cosmolamp | family | conflict | Exact same name as an item in a major MMO (Final Fantasy XIV). | [wiki](https://consolegameswiki.com/wiki/Cosmolamp) |
| Cowlfang | cowlspin | form | clear | | |
| Cowlspin | cowlspin | family | clear | | |
| Cragmantle | cragpup | form | clear | | |
| Cragpup | cragpup | family | clear | | |
| Crestwyrm | crestwyrm | family | clear | | |
| Croakbrawl | croakbrawl | family | clear | | |
| Croptusk | charlug | form | clear | | |
| Crysflit | crysflit | family | watch | No exact hits; CROSSFIT is the nearest mark (different class, 2-3 letters apart) and its owner is known for enforcing it. | [official](https://trademarks.justia.com/777/18/crossfit-77718844.html) |
| Crystatic | crysflit | form | clear | | |
| Curlguard | curlguard | family | watch | Same word filed as a US trademark for plastic packaging film, an unrelated class. | [official](https://trademarks.justia.com/browse-by-serial-number/99/75/74/) |
| Cuspecter | cuspecter | family | clear | | |
| Cymbastorm | cymbolt | form | clear | | |
| Cymbolt | cymbolt | family | watch | Exact name of a commercially sold drum accessory with a US trademark filing for percussion goods; an unrelated class, but a prominent product, so consider renaming. | [official](https://zildjian.com/products/zildjian-cymbolt-quick-release-stacker) [official](https://trademarks.justia.com/owners/percussion-dynamics-llc-6730008) |
| Dalafleece | dalafleece | family | clear | | |
| Dartchrome | dartmite | form | clear | | |
| Dartlunge | dartmite | form | clear | | |
| Dartmite | dartmite | family | clear | | |
| Dashbrawler | dashember | form | watch | Same words as an obscure game-jam title 'Dash Brawler'. | [anecdotal](https://glitchman.itch.io/ld42-game) |
| Dashember | dashember | family | clear | | |
| Dauntcrest | dauntfang | form | clear | | |
| Dauntfang | dauntfang | family | clear | | |
| Dawnsprig | dawnsprig | family | clear | | |
| Dawnstilt | dawnsprig | form | clear | | |
| Dazfume | dazfume | family | clear | | |
| Dazscorch | dazfume | form | clear | | |
| Delfbuck | delfkid | form | clear | | |
| Delfcrag | delfkid | form | clear | | |
| Delfkid | delfkid | family | clear | | |
| Dendricle | denrime | form | clear | | |
| Denrime | denrime | family | clear | | |
| Dewmantle | dewmantle | family | clear | | |
| Dimnook | dimnook | family | clear | | |
| Dimvault | dimnook | form | clear | | |
| Dinbellow | dingwhelk | form | clear | | |
| Dingthrum | dingwhelk | form | clear | | |
| Dingwhelk | dingwhelk | family | clear | | |
| Dipmoraine | dipotter | form | clear | | |
| Dipotter | dipotter | family | clear | | |
| Diptarn | dipotter | form | clear | | |
| Dirgewind | dirgewind | family | clear | | |
| Dockpinch | dockpinch | family | clear | | |
| Dockrivet | dockpinch | form | clear | | |
| Dolmenhide | dolmenhide | family | clear | | |
| Draftkite | draftkite | family | clear | | |
| Draftwyrm | draftkite | form | clear | | |
| Dreylift | dreylift | family | clear | | |
| Dreysail | dreylift | form | clear | | |
| Driftloft | lofthop | form | clear | | |
| Drimelash | drippoda | form | clear | | |
| Drippoda | drippoda | family | clear | | |
| Driprime | drippoda | form | clear | | |
| Dropod | dropod | family | conflict | Pronounced the same as 'drop pod', a generic sci-fi term used as an item/vehicle in many games (Deep Rock Galactic, Farworld Pioneers, Destiny); weak as a mark and hard to own. | [wiki](https://farworldpioneers.wiki.gg/wiki/Drop_Pod) [anecdotal](https://sassy-0m.itch.io/droppod-drg) [wiki](https://Tvtropes.org/pmwiki/pmwiki.php/Main/DropPod) [official](https://trademarks.justia.com/880/89/dropods-88089939.html) |
| Drossfount | drossfount | family | clear | | |
| Drumspade | dormorel | family | clear | | |
| Drumsward | dormorel | form | clear | | |
| Dukehop | dukehop | family | clear | | |
| Dukejab | dukehop | form | clear | | |
| Dukevolt | dukehop | form | clear | | |
| Dunbloat | digbun | form | clear | | |
| Duneloop | sandsift | form | watch | One letter from 'Dunloop', an obscure game-jam game. | [anecdotal](https://soyabird.itch.io/dunloop/comments) |
| Dunlurk | digbun | family | clear | | |
| Dynaflit | dynaflit | family | watch | One letter from Dynafit, a well-known outdoor sports brand (unrelated class); also close to the defunct Dyna-Flites toy line. | [anecdotal](https://www.campsaver.com/dynafit-flask.html) [wiki](https://en.wikipedia.org/wiki/Dyna-Flytes) |
| Dynamoth | dynaflit | form | clear | | |
| Dynastorm | dynaflit | form | watch | One letter from DynoStorm, a small indie game studio. | [anecdotal](https://dynostorm.itch.io) |
| Eavehang | eavehang | family | watch | Resembles Everhang, a hardware brand in an unrelated class. | [anecdotal](https://www.bunnings.com.au/everhang-4mm-zinc-plated-screw-eye-hook-25-pack_p0046421) |
| Ebbcleaver | ebbpinch | form | clear | | |
| Ebbpinch | ebbpinch | family | clear | | |
| Echolet | echolet | family | watch | Near-homophone of Echolette (vintage audio brand, small record label); unrelated classes. | [anecdotal](https://www.radiomuseum.org/m/echolette_d_fr_noindex_1~tube.html) [anecdotal](https://echoeecholette.bandcamp.com/music) |
| Eeriefoal | eeriefoal | family | clear | | |
| Eeriesteed | eeriefoal | form | clear | | |
| Eiderglide | eiderpuff | form | clear | | |
| Eiderpuff | eiderpuff | family | watch | Contains EIDER, a registered mark that reportedly covers toys; 'eider' is also a common bird name, so risk is low. | [official](https://trademarks.justia.com/792/97/eider-79297507.html) |
| Elmbarrow | elmsprig | form | clear | | |
| Elmbastion | elmsprig | form | clear | | |
| Elmsprig | elmsprig | family | clear | | |
| Eoncomet | eonfern | form | clear | | |
| Eonfern | eonfern | family | clear | | |
| Eonsprint | eonfern | form | clear | | |
| Eonterran | eonfern | form | clear | | |
| Exogust | exojab | form | clear | | |
| Exohook | exojab | form | watch | Resembles Petzl's EXO AP HOOK safety product; unrelated class. | [official](https://www.petzl.com/us/en/professional/products/personal-escape-systems/exo-ap-hook/EXO-AP-HOOK_PRO_a2m5I000000TNJrQAO.html) |
| Exojab | exojab | family | watch | One-letter-different 'ExoJob' is an Xfce software class; not entertainment. | [official](https://developer.xfce.org/exo/ExoJob.html) |
| Exopummel | exojab | form | clear | | |
| Fanemoth | fanemoth | family | clear | | |
| Fellstride | fellstride | family | clear | | |
| Fengale | fenstilt | form | clear | | |
| Fenstilt | fenstilt | family | clear | | |
| Fenstrider | fenstilt | form | watch | One letter from 'Felstrider', part of a minor World of Warcraft mob name. | [wiki](https://warcraft.wiki.gg/wiki/Felstrider_Enforcer) |
| Fernokap | fernokap | family | clear | | |
| Fernspire | fernokap | form | watch | Similar to 'Fernspur', an obscure EverQuest spell; pronounced differently. | [wiki](https://everquest.allakhazam.com/db/spell.html?spell=11766) |
| Ferrumble | ferrumble | family | clear | | |
| Fieldbore | fieldbore | family | clear | | |
| Fieldtusk | fieldbore | form | clear | | |
| Fifecada | fifecada | family | clear | | |
| Firnfinch | firnfinch | family | clear | | |
| Firnhawk | firnfinch | form | clear | | |
| Firnlammer | firnfinch | form | clear | | |
| Firnseer | firnfinch | form | clear | | |
| Fissurefang | fissurefang | family | clear | | |
| Flitbeam | flitglow | form | clear | | |
| Flitglow | flitglow | family | watch | One letter from FITGLOW, a registered mark for cosmetics (unrelated class). | [official](https://trademarks.justia.com/859/32/fitglow-85932056.html) |
| Flitsolar | flitglow | form | clear | | |
| Fodderbuck | fodderpip | form | clear | | |
| Fodderpip | fodderpip | family | clear | | |
| Folighast | folihop | form | watch | Sounds close to 'Follgast', a minor NPC in Baldur's Gate 3. | [wiki](https://bg3.wiki/wiki/Follgast) |
| Folihop | folihop | family | clear | | |
| Foliscythe | folihop | form | clear | | |
| Forgemaul | forgling | form | conflict | Same name as 'Forge Maul', a weapon base item in Path of Exile 2. | [wiki](https://poe2db.tw/us/Forge_Maul) [wiki](https://www.poe2wiki.net/wiki/Advanced_Forge_Maul) |
| Forgestrut | forgling | form | clear | | |
| Forgling | forgling | family | clear | | |
| Fossiclast | fossipinch | form | clear | | |
| Fossipinch | fossipinch | family | clear | | |
| Frostbruin | frostbur | form | clear | | |
| Frostbur | frostbur | family | watch | Close to the place name Frostburgh (LEGO Universe world) and the town Frostburg; no trademark for Frostbur found. | [wiki](https://legouniverse.fandom.com/wiki/File:Frostburgh_Vertigo-Loop-racetrack_space-blizzard.png) |
| Frostmantle | frostbur | form | conflict | Identical name used for a named creature in the published MMO Lord of the Rings Online (minor mob, but same name, same category). | [wiki](https://lotro-wiki.com/wiki/Frostmantle) [wiki](https://thegameswiki.com/crimson-desert/wiki/frost-mantle) |
| Fumarax | fumarax | family | watch | One letter from the pharmaceutical brand Fumarox (unrelated class); no game/toy use found. | [official](https://edaegypt.gov.eg/media/5dibtnxi/par-of-fumarox.pdf) [official](https://trademarks.justia.com/861/52/fumairx-86152336.html) |
| Furlfrond | furlin | form | clear | | |
| Furlin | furlin | family | conflict | Nearly homophonous with Furlings, a current Funrise interactive plush toy line (and a Stargate alien race); borderline, owner should review. | [official](https://prnewswire.com/news-releases/funrise-announces-launch-of-furlings-new-curiously-cute-interactive-plush-302223530.html) [anecdotal](https://www.mumzworld.com/sa-en/brands/furlings) [wiki](https://en.wikipedia.org/wiki/Furling) [official](https://trademarks.justia.com/792/06/furlion-79206488.html) |
| Furlshell | furlin | form | clear | | |
| Furlspring | furlin | form | clear | | |
| Gaitling | gaitling | family | watch | Pronounced like 'Gatling' (gun), and an obscure Scots variant meaning brat/young child; no game/toy conflict found. | [official](https://trademarks.justia.com/857/42/gatling-85742292.html) [official](https://dsl.ac.uk/entry/snd/getling) |
| Gaitstomp | gaitling | form | clear | | |
| Gaitstride | gaitling | form | clear | | |
| Galacomet | galafin | form | clear | | |
| Galafin | galafin | family | clear | | |
| Galvantis | galvantis | family | conflict | Shares the distinctive 'Galvant-' stem with a well-known franchise creature ([franchise term]) and is one letter from the music act/mark Galantis. | anecdotal: status.penumbra.zone (URL withheld for namescan) [official](https://trademarks.justia.com/owners/galantis-inc-2022588/) |
| Gazfescue | gazkin | form | clear | | |
| Gazkin | gazkin | family | clear | | |
| Gazveldra | gazkin | form | clear | | |
| Gelivolt | gelmoth | form | clear | | |
| Gelmoth | gelmoth | family | watch | One letter from 'Gelmogg', a minor World of Warcraft NPC. | [wiki](https://wowpedia.fandom.com/wiki/Gelmogg) |
| Gemcinder | gemcinder | family | clear | | |
| Geypup | geypup | family | conflict | Reads aloud as 'gay pup', a term from the pup-play sexual subculture; no web/TM hits for the name itself (flag from language knowledge, not verified by search because budget was exhausted). | language knowledge (no URL) |
| Geyserbull | geypup | form | clear | | |
| Geyspout | geypup | form | watch | Mild: 'Gey' prefix without 'ser' can read as 'gay spout'; no web hits for the name. | language knowledge (no URL) |
| Gillfern | gillsprig | form | clear | | |
| Gillgrove | gillsprig | form | watch | Near-identical UK company name (Gilgrove) in an unrelated trade. | [official](https://find-and-update.company-information.service.gov.uk/company/04490865) |
| Gillsprig | gillsprig | family | clear | | |
| Giracanth | giracanth | family | clear | | |
| Gizzchick | gizzchick | family | conflict | 'Gizz' is a recognised variant spelling of the sexual slang 'jizz', and 'Gizz'+'chick' reads as a crude sexual phrase; no game/TM hits (flag from language knowledge, not verified by search because budget was exhausted). | language knowledge (no URL) |
| Gizzcondor | gizzchick | form | watch | Same 'Gizz' prefix as Gizzchick (arguable 'jizz' reading), milder without 'chick'; no web hits. | language knowledge (no URL) |
| Glaciclaw | glacinip | form | clear | | |
| Glacinip | glacinip | family | clear | | |
| Glaciwyrm | glacinip | form | clear | | |
| Glaredown | glaredown | family | clear | | |
| Glarestride | glaredown | form | clear | | |
| Glasstorm | zapsand | form | watch | Same name used by a Scottish glass studio (unrelated class); FFXIV has a 'Glass Storms' weather effect. | [anecdotal](https://cgs.org.uk/artists/glasstorm-contemporary-glass-studio) [wiki](https://ffxiv.consolegameswiki.com/wiki/Glass_storms) |
| Glimbush | glimbush | family | clear | | |
| Glimseer | glimbush | form | clear | | |
| Glintclaw | glintnip | form | watch | Similar to a minor World of Warcraft item name (Glimclaws), different object type. | [wiki](https://warcraft.wiki.gg/wiki/Shimmering_Glimclaws) |
| Glintkeep | glintnip | form | clear | | |
| Glintnip | glintnip | family | clear | | |
| Gloamray | gloamray | family | clear | | |
| Gloamtide | gloamray | form | clear | | |
| Gluedrip | gluedrip | family | clear | | |
| Gluelance | gluedrip | form | clear | | |
| Gnashfang | gnashnip | form | watch | Two letters from 'Gnawfang', a minor named NPC in EverQuest. | [wiki](https://wiki.project1999.com/Gnawfang) |
| Gnashnip | gnashnip | family | clear | | |
| Gnomarch | gnomarch | family | watch | Near-identical name of a Linux distribution (Gnomarchy), unrelated class. | [anecdotal](https://www.linuxlinks.com/gnomarchy-arch-based-linux-distribution/) |
| Gorgipede | gorgipede | family | clear | | |
| Gourdpalm | gourdsprout | form | clear | | |
| Gourdsprout | gourdsprout | family | clear | | |
| Gourdwell | gourdsprout | form | clear | | |
| Gravebat | gravebat | family | watch | Exact name exists only as a fan-made fusion entry on a fan site; no official use found. | [wiki](https://fusiondex.org/75.42) |
| Gravewing | gravebat | form | conflict | Exact name of a creature/mount type in World of Warcraft. | [wiki](https://warcraft.wiki.gg:443/wiki/Gravewing) [anecdotal](https://warcraftmounts.com/mounts/mastercraftgravewing.php) |
| Gritfluff | gleamole | family | clear | | |
| Gritgrouse | gleamole | form | clear | | |
| Grizzpark | guardkit | family | watch | Name itself not found, but Grizz- plus electric spark motif sits close to Palworld's electric bear Grizzbolt. | [wiki](https://palworld.wiki.gg/wiki/Grizzbolt) [official](https://trademarks.justia.com/784/09/grizz-78409826.html) |
| Grizzvolt | guardkit | form | conflict | One letter (v/b) from Palworld's Electric bear Pal Grizzbolt, with near-identical sound and the same concept. | [wiki](https://palworld.wiki.gg/wiki/Grizzbolt) [wiki](https://www.palworld.tools/pals/grizzbolt) |
| Grovescarab | nutgrub | form | watch | One letter from 'grave scarab', a generic-word D&D Ravenloft monster (fan wiki). | [wiki](https://fraternityofshadows.com/wiki/Grave_scarab) |
| Gulcrater | gulpuff | form | clear | | |
| Gulpuff | gulpuff | family | watch | Same name used for a fan-made fusion creature with little presence; also near GOPUFF mark outside games. | [wiki](https://www.fusiondex.org/535.492) [official](https://trademarks.justia.com/861/28/gopuff-86128389.html) |
| Gulvapor | gulpuff | form | clear | | |
| Hailbrute | hailcub | form | conflict | Differs by about 2 letters and sounds close to Helbrute, a well-known Warhammer 40,000 unit (borderline; owner may judge it watch). | [wiki](https://www.40k.app/995/factions/world-eaters/units/helbrute) [wiki](https://gamewith.ai/warhammer-survivors/ru/enemies/helbrute) |
| Hailcrater | hailcub | form | clear | | |
| Hailcub | hailcub | family | clear | | |
| Halkeep | halnip | form | clear | | |
| Halnip | halnip | family | clear | | |
| Hauntcandle | hauntmite | form | clear | | |
| Hauntlamp | hauntmite | form | clear | | |
| Hauntmite | hauntmite | family | clear | | |
| Hauntumbra | hauntmite | form | clear | | |
| Hazemantle | hazepod | form | clear | | |
| Hazepod | hazepod | family | watch | Mild connotation: 'haze' + 'pod' can read as cannabis/vape-pod slang; also near Blazepod. | [anecdotal](https://vaping360.com/vape-brands/haiz/) [anecdotal](https://www.producthunt.com/products/blazepod/launches) |
| Hazereach | hazepod | form | clear | | |
| Hearthorn | hearthorn | family | clear | | |
| Heedkit | heedkit | family | watch | Sounds close to Heathkit, a registered electronics-kit brand outside games. | [official](https://trademarks.justia.com/723/49/heathkit-72349352.html) |
| Heedmeer | heedkit | form | clear | | |
| Heedwatch | heedkit | form | clear | | |
| Hexdrake | hexember | form | watch | Similar to Hextech Drake (League of Legends), often shortened by players; not identical. | [wiki](https://wiki.leagueoflegends.com/en-us/Hextech_Drake?veaction=edit) |
| Hexember | hexember | family | watch | Same word used as an obscure tabletop RPG blog series title. | [anecdotal](https://onezerogames.blogspot.com/2024/12) |
| Hexfrost | hexember | form | clear | | |
| Hexglow | hexember | form | clear | | |
| Hexhorn | hexember | form | clear | | |
| Hexlace | hexember | form | clear | | |
| Hexvolt | hexember | form | clear | | |
| Hoarscythe | hoarsprig | form | watch | 'Hoar' (frost) is a homophone of 'whore' when spoken aloud; arguable unfortunate reading. | language knowledge (no URL) |
| Hoarsprig | hoarsprig | family | watch | 'Hoar' (frost) is a homophone of 'whore' when spoken aloud; arguable unfortunate reading. | language knowledge (no URL) |
| Hoopcoil | hoopcoil | family | clear | | |
| Hoopflare | hoopcoil | form | clear | | |
| Hoopmarch | hoopcoil | form | clear | | |
| Hopleaf | hopleaf | family | watch | Same name as a registered Chicago beer bar mark, unrelated class; also a beer/hops association. | [official](https://trademarks.justia.com/752/88/michael-louise-s-hopleaf-bar-75288689.html) |
| Hourshell | hourshell | family | clear | | |
| Humdrom | humdrom | family | clear | | |
| Humseer | humdrom | form | clear | | |
| Humspire | humdrom | form | clear | | |
| Hurlbramble | hurlbur | form | clear | | |
| Hurlbur | hurlbur | family | clear | | |
| Hushfang | echolet | form | clear | | |
| Icenettle | icequill | form | clear | | |
| Icequill | icequill | family | clear | | |
| Ignaugur | ignitad | form | clear | | |
| Ignilorn | ignitad | form | clear | | |
| Ignisage | ignitad | form | clear | | |
| Ignitad | ignitad | family | watch | Same spelling used by a 2011 ad-tech company outside games; no trademark record found. | [anecdotal](https://techcrunch.com/2011/01/26/ignitad-raises-2-million-debuts-self-service-ad-optimization-solution/amp/) |
| Illumipede | illumite | form | clear | | |
| Illumite | illumite | family | watch | Used as part of a weapon name in a fan mod; similar marks only in unrelated classes. | [wiki](https://thoriummod.wiki.gg/wiki/Illumite_Blaster) [official](https://trademarks.justia.com/870/60/illumisite-87060871.html) |
| Impkin | impkin | family | clear | | |
| Impolith | impkin | form | clear | | |
| Imprime | impkin | form | clear | | |
| Impshade | impkin | form | clear | | |
| Impugil | impkin | form | clear | | |
| Impulsite | impkin | form | clear | | |
| Impyre | impkin | form | conflict | Sounds the same as, and is one letter from, the published game 'Impire' (Paradox, 2013); no trademark record for it was found. | [wiki](https://www.Wikipedia.org/wiki/Impire) [wiki](https://bafybeiemxf5abjwjbikoz4mc3a3dla6ual3jsgpdr4cjr3oz3evfyavhwq.ipfs.dweb.link/wiki/Impyre_Concord.html) |
| Inkwisp | inkwisp | family | clear | | |
| Inkwraith | inkwisp | form | watch | The two-word 'ink wraith' is a creature in an obscure indie RPG bestiary. | [anecdotal](https://outof.games/realms/sidequest/bestiary/ink-wraith/) |
| Irnscute | irnscute | family | clear | | |
| Itchpounce | itchspin | form | clear | | |
| Itchspin | itchspin | family | clear | | |
| Itchweaver | itchspin | form | clear | | |
| Jadebloom | jadebud | form | conflict | Borderline: 'Jade Bloom' is a cosmetic mount in Trove, a descriptive phrase for a minor item; trademark step not run because the search budget ran out. | [wiki](https://trovesaurus.com/collections/mount/blastflower_spring?lang=en) [anecdotal](https://jadebloom.com/ingredients) |
| Jadebud | jadebud | family | clear | | |
| Jadespine | jadebud | form | conflict | Exact word 'Jadespine' is the name prefix of a creature in a major MMO (Jadespine Basilisk). | [wiki](https://warcraft.wiki.gg/wiki/Jadespine_Basilisk) [wiki](https://wowclassicdb.com/tbc/npc/4863) |
| Jadewraith | jadebud | form | clear | | |
| Jagbastion | jagscale | form | clear | | |
| Jagscale | jagscale | family | watch | Near a descriptive game material name 'Jaggi Scale' (two letters off) and unrelated jScale products; low confusion risk as a creature name. | [wiki](https://www.grindosaur.com/en/games/monster-hunter-rise/items/jaggi-scale-plus) [anecdotal](https://sourceforge.net/projects/j-scale/) |
| Jagsurge | jagscale | form | clear | | |
| Jamgnaw | jutpup | form | clear | | |
| Jamkit | jutpup | family | clear | | |
| Jamlodge | jutpup | form | clear | | |
| Jaspermaw | jaspling | form | clear | | |
| Jaspernight | jaspling | form | clear | | |
| Jaspling | jaspling | family | clear | | |
| Jawdash | jawdash | family | clear | | |
| Jemscope | jemscope | family | watch | Homophone of the generic word 'gemscope', which is also a minor item name in an MMO; consider if homophone risk matters. | [anecdotal](https://www.25karats.com/education/glossary/Gemscope) [wiki](https://www.bg-wiki.com/ffxi/Gemscope) |
| Jetcyclone | jetwisp | form | watch | 'JET Cyclone' used descriptively for woodworking dust collectors; unrelated class. | [anecdotal](https://oaktreesupply.com/products/jet-cyclone-dust-collector-jcdc-2) |
| Jetswift | jetwisp | form | clear | | |
| Jetwisp | jetwisp | family | clear | | |
| Jinxnip | hobcap | family | clear | | |
| Jinxstilt | hobcap | form | clear | | |
| Jothowler | holsnout | form | clear | | |
| Jotquoll | holsnout | family | clear | | |
| Jotstalk | holsnout | form | clear | | |
| Kalfrost | kalfrost | family | watch | One letter from Kilfrost, a de-icing fluid company; unrelated class. | [official](https://kilfrost.com/heritage/) |
| Kalrimstag | kalfrost | form | clear | | |
| Kandlewing | kandlit | form | clear | | |
| Kandlit | kandlit | family | watch | Homophone of 'Candlit', a small candle brand; unrelated class. | [anecdotal](https://souqfann.com/sellers/Tannous-Trading-Est) |
| Kaurelle | kaurelle | family | clear | | |
| Kavelurk | kavespin | form | clear | | |
| Kavespin | kavespin | family | clear | | |
| Kelpaddle | kelpcalf | form | clear | | |
| Kelpcalf | kelpcalf | family | clear | | |
| Kelpwarden | kelpcalf | form | clear | | |
| Kerafrill | kerafrill | family | clear | | |
| Keraplume | kerafrill | form | clear | | |
| Kettlemaw | kettoad | form | clear | | |
| Kettlurk | kettoad | form | clear | | |
| Kettoad | kettoad | family | clear | | |
| Kilnthorn | thornash | form | clear | | |
| Kipclinch | krilljab | form | clear | | |
| Kipgrip | krilljab | form | watch | Same as 'Kip Grip' gymnastics/fitness grip products; unrelated class. | [official](https://home-ca.spiethamerica.com/products/mens-kip-grip-with-hook-and-loop) [anecdotal](https://kipsgrips.bigcartel.com/about-us) |
| Kipscut | krilljab | family | clear | | |
| Kirkhaunt | kirkskate | form | clear | | |
| Kirkskate | kirkskate | family | clear | | |
| Kiteray | kiteray | family | clear | | |
| Kizzbristle | kizzcap | form | watch | Sounds like 'Kiss Bristle', a KISS-brand hair-straightener product; unrelated class. | [official](https://www.kissusa.com/products/kiss-bristle-straightener) |
| Kizzgrub | kizzcap | family | clear | | |
| Knotnymph | knotnymph | family | watch | Mild arguable reading: 'knot' sounds like 'naughty' and 'nymph' has a sexual slang sense ('nympho'), so it can be heard as 'naughty nymph'; borderline. | [anecdotal](https://bigyflyco.com/products/knotty-girl) |
| Knotprowl | knotnymph | form | clear | | |
| Knotscythe | knotnymph | form | clear | | |
| Kolcrag | kolskink | form | clear | | |
| Kolossaur | kolskink | form | watch | Borderline: K-spelling of colossus/Colossosauria echoes Code Lyoko's monster Kolossus; generic root. | [wiki](https://codelyoko.fandom.com/wiki/Kolossus) |
| Kolskink | kolskink | family | clear | | |
| Kragtusk | kragtusk | family | conflict | Borderline: rhymes with and is 2 letters from Thragtusk, a well-known Magic: The Gathering Beast creature card. | [official](https://scryfall.com/card/sld/238/thragtusk) |
| Kryofang | kryokit | form | watch | Borderline: pronounced the same as 'Cryo-Fang', an item in a popular fan mod (Thorium) rather than a published game. | [wiki](https://thoriummod.wiki.gg:443/wiki/The_Cryo-Fang) |
| Kryokit | kryokit | family | watch | Sound-alike 'Cryokit' is a lab-equipment brand and a minor webcomic item, unrelated classes. | [anecdotal](https://www.medicalexpo.com/prod/phc-europe-bv-phcbi/product-70908-1035531.html) [wiki](https://www.ovalkwiki.com/index.php/Cryokit) |
| Kryoprowl | kryokit | form | clear | | |
| Kuprapede | kuprapede | family | clear | | |
| Kuprocoil | kuprapede | form | clear | | |
| Kvaldrake | kvalfin | form | clear | | |
| Kvalfin | kvalfin | family | clear | | |
| Kystglim | kystglim | family | clear | | |
| Lampbeam | lampip | form | clear | | |
| Lampcrown | lampip | form | clear | | |
| Lampip | lampip | family | clear | | |
| Langclaw | langlet | form | watch | Same name as an early-stage Python software library, unrelated class. | [anecdotal](https://pypi.org/project/langclaw) |
| Langlet | langlet | family | clear | | |
| Langrampart | langlet | form | clear | | |
| Langrime | langlet | form | clear | | |
| Lazeberg | lazepup | form | clear | | |
| Lazehaul | lazepup | form | clear | | |
| Lazepup | lazepup | family | clear | | |
| Leachmaul | loamsnout | form | clear | | |
| Leadbellow | leadwart | form | clear | | |
| Leadwart | leadwart | family | clear | | |
| Leamdrake | leamling | form | clear | | |
| Leamling | leamling | family | clear | | |
| Leamstorm | leamling | form | clear | | |
| Ledgehorn | shagling | form | clear | | |
| Leerpine | leerpine | family | watch | Mild meaning: 'leer' is an English word for a sly or lascivious look; no name collisions found. | language knowledge (no URL) |
| Leersable | leerpine | form | watch | Mild meaning: begins with English 'leer' (sly or lascivious look); no name collisions found. | language knowledge (no URL) |
| Leewing | leewing | family | clear | | |
| Leycoil | leycoil | family | clear | | |
| Lichenback | lichenback | family | clear | | |
| Limbopus | limbopus | family | clear | | |
| Lindhelm | lindhelm | family | clear | | |
| Lithgaze | lithgaze | family | watch | Similar to the 'Lithifying Gaze' ability in Caves of Qud; different word, mild overlap. | [wiki](https://wiki.cavesofqud.com/wiki/Lithofex) |
| Lithmurk | lithgaze | form | clear | | |
| Lithrune | lithgaze | form | conflict | Borderline: reads as 'Lith rune', an item (the Lith Rune of Ritual) in Diablo IV, a major title. | [anecdotal](https://www.vhpg.com/?p=79139) [wiki](https://diablo4.life/database/runewords/LithTun) |
| Loambore | loamsnout | form | clear | | |
| Loamhulk | loamsnout | form | clear | | |
| Loamsnout | loamsnout | family | clear | | |
| Lockantler | lockantler | family | clear | | |
| Lodestride | lodestride | family | clear | | |
| Lofthop | lofthop | family | clear | | |
| Logblaze | logcub | form | clear | | |
| Logcub | logcub | family | clear | | |
| Logsmolder | logcub | form | clear | | |
| Lomgale | lomskitter | form | clear | | |
| Lomhollow | lomskitter | form | clear | | |
| Lomskitter | lomskitter | family | clear | | |
| Lomstack | lomskitter | form | clear | | |
| Lulliris | lullmoth | form | clear | | |
| Lullmoth | lullmoth | family | clear | | |
| Lumoris | lumoris | family | watch | Near-identical marks LUMORI/LUMORIA/LUMORIES exist in unrelated classes; no games/toys use found. | [official](https://trademarks.justia.com/886/78/lumori-88678348.html) [official](https://trademarks.justia.com/980/37/lumoria-98037333.html) [official](https://trademarks.justia.com/793/91/lumories-79391893.html) |
| Lunbrute | lashrill | form | clear | | |
| Lunspur | lashrill | family | clear | | |
| Lunswell | lashrill | form | clear | | |
| Lurebog | lurewisp | form | clear | | |
| Lurewisp | lurewisp | family | clear | | |
| Lurewraith | lurewisp | form | clear | | |
| Lycespin | lycespin | family | clear | | |
| Lyceweaver | lycespin | form | clear | | |
| Lyngdrone | lyngdrone | family | clear | | |
| Malgloom | maltap | form | clear | | |
| Maltap | maltap | family | clear | | |
| Mangrovern | dropod | form | clear | | |
| Mantlegrip | mantlegrip | family | clear | | |
| Marbleclaw | marblenip | form | clear | | |
| Marblenip | marblenip | family | clear | | |
| Maulpaw | maulpaw | family | conflict | Borderline: one letter off and pronounced almost the same as Mawpaw, a creature in Rayman 3 (major series, minor creature). | [wiki](https://raymanpc.com/wiki/en/Mawpaw) [official](https://trademarks.justia.com/874/98/maypaw-87498583.html) |
| Maulshine | maulpaw | form | clear | | |
| Mazemite | mazemite | family | clear | | |
| Mazeweaver | mazemite | form | clear | | |
| Meandrel | meandrel | family | clear | | |
| Meltbead | meltbead | family | clear | | |
| Meltdome | meltbead | form | clear | | |
| Meltlantern | meltbead | form | clear | | |
| Mesmeray | mesmit | form | clear | | |
| Mesmerhum | mesmit | form | clear | | |
| Mesmit | mesmit | family | clear | | |
| Micaflit | micaflit | family | clear | | |
| Micaglide | micaflit | form | clear | | |
| Mimfrost | mushrime | form | clear | | |
| Mimleaf | mushrime | family | watch | Borderline: one-letter-off registered mark MINLEAF, but for housewares, unrelated class. | [official](https://trademarks.justia.com/877/91/minleaf-87791189.html) |
| Mindquill | mindstomp | form | clear | | |
| Mindstomp | mindstomp | family | watch | Borderline: close in shape to LEGO Mindstorms (well-known toy line, known from general knowledge, not confirmed by this search); no exact Mindstomp hit. | [anecdotal](https://www.last.fm/sv/music/mindrae./Mindstorm) |
| Mittenfold | mittenbud | family | clear | | |
| Mittenglow | mittenbud | form | clear | | |
| Mizzlehop | mizzlet | form | clear | | |
| Mizzlesail | mizzlet | form | clear | | |
| Mizzlet | mizzlet | family | clear | | |
| Moonwisp | moonwisp | family | clear | | |
| Mortcloak | mortwig | form | clear | | |
| Mortleaf | mortwig | form | clear | | |
| Mortwig | mortwig | family | clear | | |
| Mossnip | mossnip | family | clear | | |
| Mosstalon | mossnip | form | clear | | |
| Mournloom | mournloom | family | watch | Borderline: one letter off Mournbloom, an obscure homebrew worldbuilding entry. | [anecdotal](https://www.worldanvil.com/w/otherworld-fizzybrat/a/mournbloom-flowers-species) |
| Moxidrake | moxling | form | clear | | |
| Moxiglide | moxling | form | watch | One letter off Maxiglide, a ski wax brand in an unrelated class. | [anecdotal](https://www.rei.com/b/maxiglide/c/snow-gear/f/wax-glide) |
| Moxling | moxling | family | conflict | Borderline: one sound off 'Moshling', a registered mark for collectible creatures in a known kids' creature-collecting franchise. | [wiki](https://moshimonsters.fandom.com/wiki/File:Moshlings_P_1.jpg) [official](https://trademarks.justia.com/776/14/moshlings-77614926.html) [anecdotal](https://modrinth.com/mod/mosslings) |
| Muckbloom | muckpad | form | clear | | |
| Muckpad | muckpad | family | clear | | |
| Mudlatch | mudlid | form | clear | | |
| Mudlid | mudlid | family | clear | | |
| Mudvault | mudlid | form | watch | Same name used by a small directory site for text MUD games; obscure, not a creature or product. | [anecdotal](https://redlib.ssps.io/r/MUD/comments/1k79239/enter_mudvault_a_new_way_to_find_muds) |
| Mulchant | mulchip | form | clear | | |
| Mulcharch | mulchip | form | clear | | |
| Mulchip | mulchip | family | clear | | |
| Murkshroud | murkshroud | family | clear | | |
| Mythroll | mythroll | family | watch | Borderline: one-letter-off obscure band name and an expired unrelated mark; no game use found. | [anecdotal](https://myrtoll.bandcamp.com/music) [official](https://trademarks.justia.com/723/70/mytrol-72370187.html) |
| Mythseer | mythroll | form | watch | Borderline: two-letter-off 'Mythseeker' tabletop RPG (pre-launch) and novel series; low presence. | [anecdotal](https://www.backerkit.com/c/projects/walsingham-games/mythseeker-fantasy-adventure-roleplay) |
| Nacrab | nacrab | family | clear | | |
| Nacrebrawl | nacrab | form | clear | | |
| Nacrestone | nacrab | form | clear | | |
| Narwee | narwee | family | watch | Narwee is also a Sydney suburb name; one-letter-off NARWEY mark covers bags, unrelated class. | [official](https://trademarks.justia.com/876/75/narwey-87675990.html) |
| Nebulmoth | nebulmoth | family | clear | | |
| Nectopond | nectwade | form | clear | | |
| Nectwade | nectwade | family | clear | | |
| Nettlepuff | nettlepuff | family | clear | | |
| Nettlesail | nettlepuff | form | clear | | |
| Newtflick | newtflick | family | clear | | |
| Newtshade | newtflick | form | clear | | |
| Newtwraith | newtflick | form | clear | | |
| Nightgape | nightgape | family | watch | Borderline: resembles 'Nightgaunt' (public-domain Lovecraft monster common in games), but differs by two letters and reads differently. | [wiki](https://pathfinderwiki.com/wiki/Nightgaunt) [wiki](https://arkhamhorrorfiles.fandom.com/wiki/Nightgaunt) |
| Nimbburrow | nimbdip | form | clear | | |
| Nimbdip | nimbdip | family | clear | | |
| Nimbplunge | nimbdip | form | clear | | |
| Nimbstorm | nimbdip | form | clear | | |
| Nivisnout | nivisnout | family | clear | | |
| Nocivet | nocivet | family | clear | | |
| Noctkit | noctkit | family | clear | | |
| Noctvolt | noctkit | form | clear | | |
| Nookfern | nookfern | family | watch | Borderline: 'Nook' prefix is a registered mark (e-readers) and a well-known name in a major life-sim game; common English word. | [official](https://trademarks.justia.com/859/78/nook-85978459.html) |
| Nookhart | nookfern | form | watch | Borderline: same 'Nook' prefix concern as Nookfern; no exact-name hit. | [wiki](https://en.wikipedia.com/wiki/Nook_(disambiguation)) |
| Noxbristle | noxfuzz | form | clear | | |
| Noxcinder | noxfuzz | form | clear | | |
| Noxdread | noxfuzz | form | watch | Borderline: shares 'Noxd-' with Noxdeus, a creature in a small open-source creature-collecting game; endings differ. | [wiki](https://wiki.tuxemon.org/Noxdeus) |
| Noxfuzz | noxfuzz | family | clear | | |
| Nubbellow | nubhowl | form | clear | | |
| Nubhowl | nubhowl | family | clear | | |
| Nubthunder | nubhowl | form | clear | | |
| Nutgrub | nutgrub | family | watch | Same name used as a deer-feed brand (unrelated class); 'nut' also carries mild sexual slang. | [official](https://trademarks.justia.com/871/92/p-p-s-nut-grub-we-grow-em-87192249.html) [official](https://trademarks.justia.com/995/91/nut-99591826.html) [anecdotal](https://sacsoutfitters.com/products/nut-grub) |
| Oakglaive | oakshoot | form | clear | | |
| Oakshear | oakshoot | form | clear | | |
| Oakshoot | oakshoot | family | clear | | |
| Oastchick | oastchick | family | clear | | |
| Oastcrown | oastchick | form | clear | | |
| Oastrunner | oastchick | form | clear | | |
| Oastvolt | oastchick | form | clear | | |
| Obsipede | obsipede | family | clear | | |
| Ohmbarb | ohmbarb | family | clear | | |
| Ohmgulper | ohmbarb | form | clear | | |
| Ohmspine | ohmbarb | form | clear | | |
| Oldbrowse | oldbrowse | family | clear | | |
| Onyxcoil | onyxcoil | family | clear | | |
| Onyxspire | onyxcoil | form | clear | | |
| Onyxwhorl | onyxcoil | form | watch | searched-step1-only; no hits. Mild meaning flag: the visible syllable 'whor' could be read as 'whore' by some readers (whorl itself is innocent). | language knowledge (no URL) |
| Oozebarrow | oozeskip | form | clear | | |
| Oozecrust | oozeskip | form | clear | | |
| Oozeskip | oozeskip | family | clear | | |
| Oozewade | oozeskip | form | clear | | |
| Orbcrescent | orbwade | form | clear | | |
| Orbwade | orbwade | family | clear | | |
| Outbastion | outcrag | form | clear | | |
| Outcrag | outcrag | family | clear | | |
| Oxsickle | oxsickle | family | clear | | |
| Pagofin | pagofin | family | clear | | |
| Pagofloe | pagofin | form | clear | | |
| Pagorime | pagofin | form | clear | | |
| Palipede | palipede | family | clear | | |
| Pallidew | pallidew | family | clear | | |
| Pallimorn | pallidew | form | clear | | |
| Pangroll | pangroll | family | clear | | |
| Pangyron | pangroll | form | watch | Borderline: visually close to a franchise panda creature's name (shared 'Pang' start and 'ro' sound), but differs by about 3 letters. | wiki: www.wikidex.net (URL withheld for namescan) |
| Peachflit | peachflit | family | clear | | |
| Peachgale | peachflit | form | clear | | |
| Peatbarrow | peatsnail | form | clear | | |
| Peatsnail | peatsnail | family | clear | | |
| Pebbastral | pebblume | form | clear | | |
| Pebblume | pebblume | family | clear | | |
| Pebclaw | pebclaw | family | watch | Similar-but-different software mascot name (Pebblo Claw); unrelated class, low presence. | [anecdotal](https://blog.pebblous.ai/story/nanoclaw-intro-story-pb/en/) |
| Pebtor | pebclaw | form | clear | | |
| Pendangle | pendusk | form | clear | | |
| Penduloth | pendusk | form | clear | | |
| Pendusk | pendusk | family | clear | | |
| Pennantom | raggard | form | clear | | |
| Pewtalon | pewtalon | family | clear | | |
| Phantipede | palipede | form | clear | | |
| Phosella | phosella | family | clear | | |
| Phosmander | phosella | form | watch | Borderline: '-mander' ending echoes the franchise's fire-lizard starter (from 'salamander'); no exact hit found. | [wiki](https://pikminfanon.com/wiki/Phosbat) |
| Pinnabud | pinnabud | family | clear | | |
| Pinnaglide | pinnabud | form | clear | | |
| Pinnasail | pinnabud | form | clear | | |
| Plasmasail | plasmeda | form | clear | | |
| Plasmeda | plasmeda | family | clear | | |
| Platefist | curlguard | form | clear | | |
| Plodavan | plodavan | family | clear | | |
| Plushdrift | plushid | form | clear | | |
| Plushfleece | plushid | form | clear | | |
| Plushid | plushid | family | clear | | |
| Pomagrove | pomagrove | family | clear | | |
| Ponderlet | ponderlet | family | clear | | |
| Pondrakon | ponderlet | form | watch | Borderline: shares 'Pondra-' with a French-localised creature name in the major series, but differs by several letters. | [wiki](https://www.pokepedia.fr/Pondralugon) |
| Poxbellow | poxpuff | form | clear | | |
| Poxpuff | poxpuff | family | clear | | |
| Poxspire | poxpuff | form | clear | | |
| Prickstat | prickstat | family | conflict | Borderline: opens with 'prick', English vulgar slang for penis and a common insult, which readers will notice. | language knowledge (no URL) |
| Prickstorm | prickstat | form | conflict | Borderline: opens with 'prick', English vulgar slang for penis and a common insult, which readers will notice. | language knowledge (no URL) |
| Prismoth | prismoth | family | clear | | |
| Promontyr | promontyr | family | clear | | |
| Prowlasp | prowlasp | family | clear | | |
| Prowlglider | prowlasp | form | clear | | |
| Puddlemaw | puddlop | form | clear | | |
| Puddlop | puddlop | family | clear | | |
| Puffwick | puffwick | family | clear | | |
| Pugmauler | pugrill | form | clear | | |
| Pugrill | pugrill | family | clear | | |
| Pugstrike | pugrill | form | clear | | |
| Purlfount | purlgob | form | clear | | |
| Purlgill | purlgob | form | clear | | |
| Purlgob | purlgob | family | clear | | |
| Pyrepray | pyrepray | family | clear | | |
| Pyrescythe | pyrepray | form | clear | | |
| Quagback | quagback | family | clear | | |
| Quagbarrow | quagback | form | clear | | |
| Quallveil | quallveil | family | clear | | |
| Quarrolith | quarrox | form | clear | | |
| Quarrox | quarrox | family | clear | | |
| Quiddle | quiddle | family | watch | Borderline: an existing rare English word and one letter off the published card game Quiddler. | [wiki](https://www.Wikipedia.org/wiki/Quiddler) [anecdotal](https://wehd.com/74/Quiddle_sb.html) |
| Quidstorm | quiddle | form | clear | | |
| Quidwaddle | quiddle | form | clear | | |
| Quillumen | quillumen | family | clear | | |
| Quobtangle | quobwrack | form | clear | | |
| Quobwrack | quobwrack | family | clear | | |
| Raggard | raggard | family | clear | | |
| Rakulit | rakulit | family | clear | | |
| Rakumaw | rakulit | form | clear | | |
| Rakuskink | rakulit | form | clear | | |
| Raydrake | kiteray | form | clear | | |
| Revclick | revclick | family | watch | Near-identical names (RevClicksMedia, ReClick) used by ad/marketing businesses, unrelated to games. | [anecdotal](https://www.warriorforum.com/members/revclicksmedia.html) [anecdotal](https://partnerkin.com/en/c/80/revenueclickmedia) |
| Revspool | revclick | form | clear | | |
| Rheoblaze | rheokit | form | clear | | |
| Rheokit | rheokit | family | clear | | |
| Rheostorm | rheokit | form | clear | | |
| Rheowyrm | rheokit | form | clear | | |
| Riftloom | riftspin | form | watch | Borderline: one letter off 'Riftbloom', used only as part of longer World of Warcraft item names. | [wiki](https://warcraft.wiki.gg/wiki/Alnwoven_Riftbloom) [wiki](https://warcraft.wiki.gg/wiki/Alnforged_Riftbloom) |
| Riftspin | riftspin | family | watch | Same words used for a bonus-feature name in an online slot game; not a product or creature name. | [anecdotal](https://www.gambling.com/us/online-casinos/slots/the-rift) |
| Riftweave | riftspin | form | watch | Borderline: one letter off 'Riftweaver', a small game studio and a world-boss name in an MMO; worth owner review. | [anecdotal](https://f4.fund/startups/riftweaver) [wiki](https://wow.allakhazam.com/wiki/World_Boss_-_Riftweaver_(CoS_Zone)) |
| Rillseal | rillseal | family | clear | | |
| Rimeheron | rimestilt | form | clear | | |
| Rimestilt | rimestilt | family | clear | | |
| Rimspark | rimspark | family | clear | | |
| Rivglim | rivglim | family | clear | | |
| Rivlantern | rivglim | form | clear | | |
| Rivscry | rivglim | form | clear | | |
| Roastork | roastork | family | clear | | |
| Rockpika | rockpika | family | watch | Borderline: 'rock pika' is a real animal name (descriptive), but the 'pika' syllable strongly evokes the franchise mascot and search links it to Rock Pikmin. | [wiki](https://pikminfanon.com/wiki/Rock_Pikmin) [official](https://trademarks.justia.com/902/65/pika-90265958.html) |
| Rootbarrow | rootbarrow | family | clear | | |
| Rubblejack | rubbun | form | clear | | |
| Rubbun | rubbun | family | watch | Mild: can read as 'rub bun(s)' innuendo in English; similar-but-different toy brand Rubbabu. | [anecdotal](https://dobrezakupy.ekonsument.pl/en/marka/7/rubbabu) |
| Rubspring | rubbun | form | clear | | |
| Ruckblaze | ruckspur | form | clear | | |
| Ruckpetal | ruckspur | form | clear | | |
| Ruckspur | ruckspur | family | clear | | |
| Rungkin | rungkin | family | clear | | |
| Rungswing | rungkin | form | clear | | |
| Rungwarden | rungkin | form | watch | Similar to 'Runewarden', a class name in a niche text MUD; not identical. | [wiki](https://wiki.achaea.com/Runewarden) |
| Rusecomet | rusefist | form | clear | | |
| Rusefist | rusefist | family | clear | | |
| Rushdiver | rushpip | form | watch | Same words used for a fishing lure product, unrelated class. | [anecdotal](https://www.leurredelapeche.fr/gb/17708-hard-bait-rush-diver-11cm-f.html) |
| Rushgale | rushpip | form | clear | | |
| Rushpip | rushpip | family | clear | | |
| Rushwing | rushpip | form | watch | Same words as a water-sports vest product ('Rush Wing'), unrelated class. | [official](https://www.ion-products.com/it/ch/products/ion-rush-wing-vest-2026-48260-4724) |
| Ryefawn | ryefawn | family | clear | | |
| Ryeloft | ryefawn | form | clear | | |
| Sablespin | sablespin | family | clear | | |
| Sabletrap | sablespin | form | clear | | |
| Sandsift | sandsift | family | clear | | |
| Scaldcrest | scaldwade | form | clear | | |
| Scaldwade | scaldwade | family | clear | | |
| Scorchflue | sparkflue | form | clear | | |
| Scrapmutt | scrapmutt | family | clear | | |
| Scythejab | sedgejab | form | clear | | |
| Sedgejab | sedgejab | family | clear | | |
| Seedgaze | seedgaze | family | clear | | |
| Seedroller | nutgrub | form | clear | | |
| Sentrymutt | scrapmutt | form | clear | | |
| Sepiomind | sepiro | form | clear | | |
| Sepiro | sepiro | family | watch | No exact hit; one-letter-off place name in a TV fantasy series and a transposed-letter IT mark; borderline. | [wiki](https://encantadia.fandom.com/wiki/Sapiro_(2016)) [official](https://trademarks.justia.com/873/04/seprio-87304587.html) |
| Sereblade | sereclaw | form | watch | No exact hit; resembles the obscure 2002 game title SeaBlade; borderline. | [wiki](https://Www.wikipedia.org/wiki/SeaBlade) |
| Sereclaw | sereclaw | family | watch | No exact hit; visually close to the French name of a creature in the major franchise and to a Heretic enemy; borderline, differs by 2+ letters. | [wiki](https://doomwiki.org/wiki/Sabreclaw) wiki: www.pokepedia.fr (URL withheld for namescan) |
| Shadivet | nocivet | form | clear | | |
| Shagling | shagling | family | conflict | Opens with 'shag', common British/Commonwealth slang for sex; reads as 'shagging' to UK/AU players. | [official](https://greensdictofslang.com/entry/57mm5ca) [official](https://dictionary.com/browse/shagging) |
| Sheafwyrm | sheafwyrm | family | watch | One letter off an obscure worldbuilding-wiki creature; low presence. | [wiki](https://beta.sagan4.org/wiki/Shearwyrm) |
| Sheenink | sheenink | family | clear | | |
| Shoalgill | shoalgill | family | watch | No exact hit; resembles World of Warcraft murloc tribe naming (Shoalfin); borderline. | [wiki](https://warcraft.wiki.gg/wiki/Shoalfin) |
| Shockfin | shockprawn | family | conflict | Exact name of an electric fish item in the well-known game Enshrouded; borderline since it is a generic compound and an item, not a headline creature. | [wiki](https://shrouded.tools/en/wiki/items/2176589336/) |
| Shockveil | shockprawn | form | clear | | |
| Shrikethorn | sloethorn | form | clear | | |
| Shroudipede | palipede | form | clear | | |
| Sigilink | sheenink | form | watch | One letter off an IoT sensor product name; unrelated class, mild. | [anecdotal](https://tago.io/devices/sigfox/iot-global-solutions-siglink) |
| Silkchime | silkchime | family | clear | | |
| Slinkpaw | slinkpaw | family | clear | | |
| Slinkshade | slinkpaw | form | clear | | |
| Sloethorn | sloethorn | family | clear | | |
| Sluicegill | shoalgill | form | clear | | |
| Slushtusk | slushtusk | family | clear | | |
| Smeltflue | sparkflue | form | clear | | |
| Smoglid | smudgelid | form | clear | | |
| Smudgelid | smudgelid | family | clear | | |
| Snugcheek | snugcheek | family | clear | | |
| Solemnchime | silkchime | form | clear | | |
| Solmoris | lumoris | form | watch | One letter off a scientific jellyfish genus; unrelated class, mild. | [wiki](https://wiki.riteme.site/wiki/Solmaris) |
| Sootflit | sootflit | family | clear | | |
| Sootwraith | sootflit | form | clear | | |
| Sparkflue | sparkflue | family | watch | Near Guild Wars 2 ambient creature Sparkfly (spelling and sound differ); borderline. | [wiki](https://wiki.guildwars2.com:443/wiki/Sparkfly) [official](https://trademarks.justia.com/859/58/sparksfly-85958277.html) |
| Speckshell | speckshell | family | clear | | |
| Sphereback | speckshell | form | clear | | |
| Spindot | spindot | family | watch | Same name as a hobbyist 3D-print fidget toy model with little presence. | [anecdotal](https://makerworld.com/fr/models/2250014-spindot-dual-spin) |
| Spinorbit | spindot | form | clear | | |
| Spirewhal | narwee | form | clear | | |
| Sporegrove | sporestar | form | clear | | |
| Sporestar | sporestar | family | clear | | |
| Squallow | squallow | family | watch | No exact hit; squall+swallow blend sits near the major franchise's swallow-line bird creature name (2-3 letters off); borderline, owner may want a less similar bird name. | [wiki](https://warcraft.wiki.gg/wiki/Squallfin_Sailsplitter) |
| Stacklid | smudgelid | form | watch | Exact name of a housewares product (container lid); unrelated class. | [anecdotal](https://www.snowleader.com/en/stacklid-bio-hazyblue-LIGH00063.html) |
| Stampmutt | scrapmutt | form | clear | | |
| Starwinder | sandsift | form | conflict | Exact title of a published 1996 PlayStation game and a current Steam game; titles, not creatures, but same name in games. | [wiki](https://en.wikipedia.org/wiki/Starwinder) [official](https://store.steampowered.com/app/5470000) |
| Stashcheek | snugcheek | form | clear | | |
| Sterngill | shoalgill | form | clear | | |
| Stiltsprout | dropod | form | clear | | |
| Stookjab | sedgejab | form | clear | | |
| Strataclaw | strataclaw | family | watch | Near-miss names StratClaw (AI agent) and STRATACLAUS (registered mark) exist outside games/toys. | [anecdotal](https://stratclaw.pages.dev/) [official](https://trademarks.justia.com/792/53/strataclaus-79253440.html) |
| Stumpwarden | stumpwarden | family | clear | | |
| Sumpcrawl | sumpcrawl | family | clear | | |
| Sumpmaw | sumpcrawl | form | clear | | |
| Sunpray | sunpray | family | clear | | |
| Sunsabre | sunpray | form | clear | | |
| Swaychime | silkchime | form | clear | | |
| Swirlink | sheenink | form | conflict | Borderline: about two letters off [franchise term], a creature in the major franchise, with the same 'Swirl-' stem and similar sound. | wiki: bulbapedia.bulbagarden.net (URL withheld for namescan) |
| Swivelgaze | seedgaze | form | clear | | |
| Tanglemurk | tanglewisp | form | clear | | |
| Tanglevolt | tanglewisp | form | clear | | |
| Tanglewisp | tanglewisp | family | clear | | |
| Tapermoth | tapermoth | family | clear | | |
| Tarnewtle | tarnewtle | family | clear | | |
| Tarslink | tarnewtle | form | clear | | |
| Tarthicket | tarnewtle | form | clear | | |
| Tarwarden | tarnewtle | form | clear | | |
| Taupillow | twillow | form | clear | | |
| Tektibun | tektibun | family | clear | | |
| Tektiflare | tektibun | form | clear | | |
| Tektiforge | tektibun | form | clear | | |
| Tempestmoth | whirrmoth | form | clear | | |
| Tenebrach | tenebrit | form | clear | | |
| Tenebrit | tenebrit | family | watch | Borderline: one letter off Tenebrite, an obscure crafting item in Final Fantasy XI; also cancelled software mark TENEBRIL. | [wiki](https://www.bg-wiki.com/bg/Tenebrite) [official](https://trademarks.justia.com/857/65/tenebril-85765099.html) |
| Terrillow | twillow | form | clear | | |
| Thornash | thornash | family | clear | | |
| Thrasaur | thrasaur | family | clear | | |
| Threndrake | threnwhelp | form | watch | Borderline: resembles Thundrake (Final Fantasy dragon monster), ~2 letters off and pronounced differently. | [wiki](https://finalfantasy.fandom.com/wiki/Thundrake) |
| Threnwhelp | threnwhelp | family | clear | | |
| Thrumbit | thrumbit | family | watch | One letter off a registered mark (THRUBIT) in an unrelated class (oilfield tools). | [official](https://trademarks.justia.com/785/53/thrubit-78553199.html) |
| Thrumcoil | thrumbit | form | clear | | |
| Thrumline | thrumbit | form | watch | Same name used for a knitting pattern, unrelated class. | [anecdotal](https://www.ravelry.com/patterns/library/thrumline) |
| Thumpjaw | thumpot | form | clear | | |
| Thumpot | thumpot | family | clear | | |
| Tickeen | tickeen | family | clear | | |
| Ticksentry | tickeen | form | clear | | |
| Tierback | shagling | form | clear | | |
| Tinsbill | tinsbill | family | clear | | |
| Tinselstilt | tinsbill | form | clear | | |
| Tizzfly | tizzfly | family | clear | | |
| Tizzhawk | tizzfly | form | clear | | |
| Tizzwire | tizzfly | form | clear | | |
| Tombcarp | tombcarp | family | clear | | |
| Tongcrusher | tongpinch | form | clear | | |
| Tongpinch | tongpinch | family | clear | | |
| Torchkin | torchkin | family | watch | Only loosely similar enemy name 'Torchbearer Kin' in Path of Exile 2; trademark search NOT run (budget exhausted). | [wiki](https://poe2db.tw/us/Torchbearer_Kin) |
| Torchlope | torchkin | form | clear | | |
| Torchstack | torchkin | form | watch | Same name used by an unrelated Python software library. | [anecdotal](https://pypi.org/project/torchstack/) |
| Trancillow | twillow | form | clear | | |
| Trellshade | trellshade | family | clear | | |
| Tuffcub | tuffcub | family | clear | | |
| Tuffdigger | tuffcub | form | clear | | |
| Tuffgrizzle | tuffcub | form | clear | | |
| Tumbhare | tumbhare | family | clear | | |
| Tumblebuck | tumbhare | form | clear | | |
| Tundrillow | twillow | form | clear | | |
| Turrivet | turrivet | family | clear | | |
| Tuskboulder | tuskpup | form | clear | | |
| Tuskfloe | tuskpup | form | clear | | |
| Tuskpup | tuskpup | family | clear | | |
| Twigbrawl | twigjab | form | clear | | |
| Twigjab | twigjab | family | watch | Similar to 'Twigjack', a tabletop RPG creature (Pathfinder); reads as a different word but consider. Trademark search NOT run (budget exhausted). | [wiki](https://roll20.net/compendium/pathfinder/Twigjack) [anecdotal](https://spiralworlds.com/?p=75945) |
| Twigmaul | twigjab | form | clear | | |
| Twigwader | twigjab | form | clear | | |
| Twillow | twillow | family | clear | | |
| Twinkgeck | twinkcap | family | conflict | Leading syllable 'Twink' reads as sexual/gay slang (also a derogatory term); no product conflict found. | [wiki](https://Www.wikipedia.org/wiki/Twink_(gay_slang)) [official](https://www.dictionary.com/browse/twink) |
| Twyrmillow | twillow | form | clear | | |
| Typhillow | twillow | form | clear | | |
| Ulubell | ulubell | family | clear | | |
| Ulucairn | ulubell | form | clear | | |
| Ulushroud | ulubell | form | clear | | |
| Umberdelve | umbersnout | form | clear | | |
| Umbersnout | umbersnout | family | clear | | |
| Umbrivet | nocivet | form | clear | | |
| Undertusk | undertusk | family | conflict | Differs by two letters from 'Thundertusk', a Games Workshop Age of Sigmar monster sold as a miniature (borderline: 'under' vs 'thunder' read differently). Trademark search NOT run (budget exhausted). | [wiki](https://ageofsigmar.lexicanum.com/wiki/Thundertusk) |
| Uplume | uplume | family | clear | | |
| Ursabrawl | urslow | form | clear | | |
| Urslow | urslow | family | watch | Sounds like ORSLOW, a registered clothing mark (also an English hamlet); unrelated class. | [official](https://trademarks.justia.com/777/83/orslow-77783563.html) |
| Ursorbit | urslow | form | clear | | |
| Usnigrove | usnipede | form | watch | Borderline meaning check: the 'nig' sequence in Us-ni-grove could be noticed by some readers; no external hits found. | language knowledge (no URL) |
| Usnipede | usnipede | family | clear | | |
| Vanacurl | vanacurl | family | clear | | |
| Vanaguard | vanacurl | form | watch | One letter off the common word and Vanguard brand (finance), unrelated class. | [wiki](https://en.wikipedia.com/wiki/The_Vanguard) |
| Vastmaul | vastmaul | family | clear | | |
| Vaultmanta | kiteray | form | clear | | |
| Veercrag | veerpip | form | clear | | |
| Veerpip | veerpip | family | clear | | |
| Veerspire | veerpip | form | clear | | |
| Velkit | velkit | family | clear | | |
| Velsabre | velkit | form | clear | | |
| Velshade | velkit | form | clear | | |
| Venowhorl | whorlip | form | watch | Borderline: name itself unused, but the veno+whorl family pairing echoes the franchise's [franchise term]/[franchise term] line. | wiki: bulbapedia.bulbagarden.net (URL withheld for namescan) |
| Vigilpod | vigilpod | family | clear | | |
| Vigilstar | vigilpod | form | clear | | |
| Voidhatch | voidhatch | family | clear | | |
| Voidwarden | voidhatch | form | conflict | Exact name of a character class in the major board game Gloomhaven (Jaws of the Lion). | [anecdotal](https://gameslikefinder.com/article/gloomhaven-voidwarden-guide/) |
| Voltcrawl | voltmite | form | clear | | |
| Voltmite | voltmite | family | clear | | |
| Voltmorass | voltmite | form | clear | | |
| Vowpetal | vowpetal | family | clear | | |
| Vowzephyr | vowpetal | form | clear | | |
| Wakefoal | wakefoal | family | clear | | |
| Wakemane | wakefoal | form | clear | | |
| Wallowmud | wallowmud | family | clear | | |
| Wallowquake | wallowmud | form | clear | | |
| Wardmace | wardnub | form | watch | Borderline: one letter from the generic weapon term 'war mace', used as an item in Ultima Online. | [wiki](https://uoguide.com/War_Mace) |
| Wardnub | wardnub | family | clear | | |
| Wardplate | wardnub | form | watch | Borderline: one letter from 'Warplate', a generic armor word used in item names in Guild Wars 2 and DDO. | [wiki](https://wiki.guildwars2.com/wiki/Rampart_Warplate) [wiki](https://ddowiki.com:443/page/Scavenged_Warplate) |
| Wetlancer | wetwader | form | clear | | |
| Wetwader | wetwader | family | clear | | |
| Whambud | whambud | family | clear | | |
| Whamdome | whambud | form | clear | | |
| Whirbolt | whirnymph | form | clear | | |
| Whirdart | whirnymph | form | clear | | |
| Whirnymph | whirnymph | family | clear | | |
| Whirrmoth | whirrmoth | family | clear | | |
| Whorlip | whorlip | family | watch | Borderline: shares 'wh_rlip' with the franchise creature [franchise term], and its form Venowhorl mirrors that line's [franchise term]; consider a rename if the creature is also a curled bug. | wiki: bulbapedia.bulbagarden.net (URL withheld for namescan) [wiki](https://riskofrain.fandom.com/wiki/Whorl) |
| Wickflare | wickwing | form | watch | Borderline: two letters from the MTG card 'Whipflare'; reads and sounds different. | [anecdotal](https://skeletalscrying.substack.com/p/whipflare) |
| Wickwing | wickwing | family | clear | | |
| Wintervault | wintervault | family | watch | Exact name used as a faction/place name by a small indie 3D-print miniature maker; not a creature. | [anecdotal](https://www.myminifactory.com/object/3d-print-147537) |
| Wispaw | wispaw | family | clear | | |
| Wispector | wispaw | form | clear | | |
| Wobfin | wobfin | family | conflict | One letter off Gobfin, a water creature in Palworld (a major creature-collecting title); same -fin water-creature concept. | [wiki](https://palworld.wiki.gg/wiki/Gobfin) [anecdotal](https://op.gg/ro/palworld/pals/gobfin) |
| Wobmaw | wobfin | form | clear | | |
| Wobstride | wobfin | form | clear | | |
| Wraithcoil | wraithcoil | family | clear | | |
| Wynclipse | wynmote | form | clear | | |
| Wynmote | wynmote | family | watch | Similar-but-different mark WYNMOTO in an unrelated class (motorcycle parts); also sounds close to 'Wiimote' — borderline. | [official](https://trademarks.justia.com/907/31/wynmoto-90731473.html) |
| Xylodrake | xylonip | form | clear | | |
| Xylonip | xylonip | family | clear | | |
| Xylostag | xylonip | form | clear | | |
| Yewcurl | yewcurl | family | clear | | |
| Yewfrond | yewcurl | form | clear | | |
| Yewtower | yewcurl | form | clear | | |
| Yonderwing | yonderwing | family | clear | | |
| Yorelume | yorelume | family | clear | | |
| Zapsand | zapsand | family | watch | Similar-but-different registered mark ZAP STAND, not a game/creature — borderline. | [official](https://trademarks.justia.com/880/81/zapstand-88081532.html) |
| Zastrino | zastrusk | family | clear | | |
| Zenibound | zenibound | family | conflict | Borderline: one inserted letter from ZEN BOUND, a registered class-9 mark for a published puzzle game (a game title, not a creature, and modest presence). | [official](https://trademarks.justia.com/777/89/zen-bound-77789210.html) [wiki](https://en.wikipedia.org/wiki/Zen_Bound) |
| Zestink | zestink | family | clear | | |
| Zestoxin | zestink | form | clear | | |
| Zestplate | zestink | form | clear | | |
| Zincoil | zincoil | family | watch | Also a generic descriptive phrase 'zinc coil' used by metal suppliers; Z-COIL footwear mark is similar but unrelated class — borderline. | [official](https://trademarks.justia.com/owners/z-tech-inc-2571628/) |
| Zincrampart | zincoil | form | clear | | |
| Zincrawl | zincoil | form | clear | | |
| Zingfish | zingfish | family | watch | Fishing-tackle brand Zing (unrelated class); no creature/game use found — borderline. | [anecdotal](https://onthewater.com/april-2011-zingamajig) |
| Zingspear | zingfish | form | clear | | |
| Zirbud | zirbud | family | clear | | |
| Zircopine | zirbud | form | clear | | |
| Zodispin | zodiweb | form | clear | | |
| Zodivolt | zodiweb | form | clear | | |
| Zodiweb | zodiweb | family | clear | | |
| Zoltpillar | zoltspore | family | clear | | |

## Superseded names

These are names checked on `main` before the T23b renames replaced them. They are kept for the record. Of these, Twinkcap was a conflict and Bindlebug and Dormorel were on watch. None of them is still live.

| Old name | Class | Note |
|---|---|---|
| Bindleback | clear |  |
| Bindlebug | watch | Similar to 'Spindlebug', a creature in The Edge Chronicles novels; differs by two letters, different medium. |
| Bindlehulk | clear |  |
| Digboulder | clear |  |
| Digbun | clear |  |
| Dorburrow | clear |  |
| Dormorel | watch | One letter from Dormirel, an OTC sleep-aid drug brand in Spain/France; unrelated class. |
| Gleamburrow | clear |  |
| Gleamole | clear |  |
| Gluemire | clear |  |
| Guardkit | clear | Only generic 'guard kit' hardware parts found. |
| Guardvolt | clear | Only reversed 'VoltGuard' voltage regulator products found (unrelated). |
| Hobcap | clear |  |
| Hobglimmer | clear |  |
| Holdelver | clear |  |
| Holdigger | clear |  |
| Holsnout | clear |  |
| Jutfloe | clear |  |
| Jutmire | clear |  |
| Jutpup | clear |  |
| Oozegill | clear |  |
| Twinkcap | conflict | Reclassified by integrator of N1: leading syllable 'twink' is English sexual slang; offensive-meaning rule makes this a conflict. Also near Pont Packaging TWINCAP (unrelated class). No TM record for Twinkcap (batched Justia/USPTO search). |

## Applied renames

Applied by the creatures integrator on 2026-12-07 with `npm run family:rename` (ids follow names; plan.json, region and story references, tests and talent node ids included). All 32 conflicts (Tier A and B) plus the 3 linked forms. Three names are invented and still need N1's screen: **Thatchgeck**, **Jadeleaf**, **Ridgetusk**. Every new name passes the repository name checker (length, distance ≥ 3, no shared 5-letter prefix, no shared first syllable in a region, namescan).

| Old | New | N1 class | Kind | Reason |
|---|---|---|---|---|
| Bladewing | Bladehawker | A | form of Bladedart | N1's first clear option; a hawker is a dragonfly |
| Candlecap | Chandlewisp | A | family | first clear option; fits the wisp-borne ghost-pipe bud (T23c-franchise is redesigning it; name only) |
| Cosmolamp | Cosmoflare | A | family | Cometfly (first clear) shares the first syllable with Coronip in Tidewater; next clear option |
| Forgemaul | Forgewyrm | A | form of Forgling | first clear option; metal/dragon final |
| Frostmantle | Frostshawl | A | form of Frostbur | first clear option; keeps the lichen-mantle read |
| Galvantis | Gaunstrike | A | family | first clear option |
| Geypup | Gusherpup | A | family | first clear option |
| Geyspout | Gushspout | linked | form of Gusherpup | matched to Gusherpup |
| Gizzchick | Gnawchick | A | family | Gulletchick (first clear) shares the first syllable with Gulpuff in Starwell; next clear pair |
| Gizzcondor | Gnawcondor | linked | form of Gnawchick | matched to Gnawchick |
| Gravewing | Graveshroud | A | form of Gravebat | first clear option |
| Grizzpark | Gristkit | linked | family | first clear option; whole grizz- family renamed |
| Grizzvolt | Gristshade | A | form of Gristkit | first clear option; fits the parasol-tail ground squirrel |
| Moxling | Moxidart | A | family | first clear option; keeps the Moxi- line |
| Prickstat | Prongstat | A | family | first clear option |
| Prickstorm | Prongstorm | A | form of Prongstat | first clear option, matched |
| Shagling | Slateling | A | family (pilot A) | first clear option |
| Starwinder | Starcoil | A | form of Sandsift | first clear option |
| Swirlink | Swashink | A | form of Sheenink | clear; keeps the line's -ink (Sheenink, Sigilink) over Sheencoil |
| Twinkgeck | Thatchgeck | A | family | INVENTED (N1 to screen): N1's options assume the old mushroom; Thatch- from N1's clear Thatchcap fits the mossy rooftop gecko. Tuftgeck shared a first syllable with Tuffcub |
| Voidwarden | Voidlidder | A | form of Voidhatch | first clear option; trapdoor lid |
| Wobfin | Woblobe | A | family | first clear option; a lobe-finned walking fish |
| Cobblehulk | Cobblebrute | B | form of Cobblecalf | first clear option |
| Dropod | Dripseed | B | family (pilot A, a starter) | first clear option; PLAYTEST.md updated |
| Furlin | Furlcoil | B | family | first clear option |
| Hailbrute | Hailbrawn | B | form of Hailcub | first clear option |
| Impyre | Impcinder | B | form of Impkin | first clear option |
| Jadebloom | Jadefrond | B | form of Jadebud | INVENTED: N1's options are flowers; the line is now a leaf katydid (T23c-franchise is redesigning it; name only). First applied as Jadeleaf; N1 rated that a borderline conflict, so the integrator chose N1's clear alternative Jadefrond. |
| Jadespine | Jadethorn | B | form of Jadebud | first clear option; a thorn katydid |
| Kragtusk | Kragtitan | B | family | first clear option |
| Lithrune | Lithglyph | B | form of Lithgaze | first clear option |
| Maulpaw | Maulbruin | B | family | first clear option |
| Shockfin | Shockbarb | B | family | first clear option; a barb is a fish (the line is a betta) |
| Undertusk | Ridgetusk | B | family | INVENTED (N1 to screen): Upheaver and Uprootusk share the first syllable with Uplume in Sky Shelf; a P12 r-name for the mud-plated boar |
| Zenibound | Zenorbit | B | family | first clear option |

## Screening of invented names (rename wave)

Screened on 2026-12-07 against `claude/integ-names` at `13b4eea`, using the same method and classes as the main pass: one exact-phrase search, a batched Justia/USPTO trademark search and a meaning check. The script checks run against the renamed catalog (874 names), and all three names pass: length, denylist, distance ≥ 3, and no 5-letter prefix shared with another family. The first-syllable-per-region rule was not re-run here; the integrator reports that the repository checker passes it.

| Name | Replaces | Class | Evidence | Note |
|---|---|---|---|---|
| Thatchgeck | Twinkgeck | **clear** | — | No hits, no trademark record, no unfortunate reading. |
| Ridgetusk | Undertusk | **clear** | — | No hits; the nearest results are World of Warcraft's Wildtusk and Great Goretusk, more than 2 letters away. No trademark record. |
| Jadeleaf | Jadebloom | **conflict (borderline, tier B)** | [wiki](https://wiki.warframe.com/Sunlight_Jadeleaf) [anecdotal](https://www.gamerguides.com/arknights-endfield/database/items/rare-materials/blighted-jadeleaf) [wiki](https://everquest.allakhazam.com/wiki/Violet_Jadeleaf_(ROM_Item)) [wiki](https://elanthipedia.play.net/Jadeleaf_moss) [official](https://trademarks.justia.com/browse-by-serial-number/98/47/58/) | "Jadeleaf" is the exact word in plant item names in several games: Warframe (Sunlight/Moonlight Jadeleaf), Arknights: Endfield (Blighted Jadeleaf), Runes of Magic and GemStone. There is also a 2024 US application, JADELEAF (serial 98475839), for tea, which is an unrelated class. Rated the same as Jadespine in the main pass: an exact word used in names in major titles. |

**Alternatives for Jadeleaf** (leaf katydid; each passes the script checks):

| Name | Class | Note |
|---|---|---|
| Jadefrond | clear | No hits, no trademark record. |
| Jadechirp | clear | No hits, no trademark record. Katydid song. |
| Jadeveil | clear | Only "Jade Veil" as a paint-colour name; no trademark record. |

Also screened and not recommended: Jadevein (watch; close to Guild Wars 2's "Jadeite Vein" resource node).

**Integrator decision (2026-12-07):** Jadeleaf → **Jadefrond**, the alternative that best fits a leaf-winged katydid, applied with `npm run family:rename -- jadeleaf jadefrond`. Thatchgeck and Ridgetusk stand.
