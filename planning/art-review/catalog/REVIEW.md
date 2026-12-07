# Whole-catalog review (creatures integration, P01–P16 and pilot B)

Reviewer: the creatures integrator, by looking at the sheets in this folder (one PNG per batch, 120 px cards in slot order, plus `pilots.png`). Rendered with `node tools/art-review/run.mjs catalog x planning/art-review/catalog`. The owner delegated art review (PRODUCTION.md); this record is that review for the whole catalog, after the batch-level reviews in `planning/art-review/production/`.

## Scope

- 360 catalog families (800 forms) from P01–P16, every slot of `content/catalog/plan.json` bound once.
- 32 pilot families (12 pilot A, 20 pilot B; 74 forms) stay **outside the catalog as extras**: no slot was free, and the few slots their shapes fit (pilot types and stages) hold production families at or near the bar (Halnip vs Pebclaw, Plasmeda vs Prongstat, Dazfume and Phosella vs Brimbub, Dormorel and Peatsnail vs Spangbask). Their art is kept; their field indexes start at 801.
- Renamed forms keep their old names in the older sheets (`planning/art-review/pilot-b/*.png`, the batch sheets in `production/`); the Markdown records were updated.

## Whole-catalog checks

| Check | Result |
|---|---|
| Body-plan cap (8% of 360 = 28) | Pass. Largest plans: hopper and avian 17, moth, heavy and crustacean 16 (4.7%). |
| Plan spread | All 32 plans used except `animate` (not used by design). Thin: serpent 1 (+1 pilot), blob 2, mineral 2, floater 4, ray 4. Heavy on arthropods: moth, crustacean, myriapod, mantid, insect and arachnid together hold about a quarter of the catalog. |
| Palette spread (brown/tan ≤ 17%, ≤ 25% per hue sector) | Pass over all 392 families. |
| Same-plan look-alikes (stage 1, IoU > 0.80) | 4 pairs found, all fixed (below). |
| Roster look-alikes (any stage, IoU ≥ 0.80 and ΔE < 15) | None. Closest: Jutfloe and Pagofin (pinnipeds, IoU 0.79, ΔE 9.2: two pale-blue ice walrus-seals). |
| Names (§3.6) | Pass for all 874 names after the renames listed in the PR (only the reported, ungated shared-morpheme rule remains, 27 cases). |

Look-alike fixes (redrawn here):
- **Thatchgeck** (P14): the cap is now a wide, flat parasol instead of a tall dome (IoU against Kizzcap 0.80 → 0.61).
- **Prongstat** (pilot B): fewer, longer spines (0.81 against Ferrumble → 0.77).
- **Thumpot** (pilot B): longer barrel body and raised head (0.82 against Cobblecalf → 0.78).

## Batch grades

Scale: A at the accepted pilot finish throughout; B mostly at or near the bar with a few weak lines; C several weak lines or object-with-a-face reads.

| Batch | Region | Grade | Notes |
|---|---|---|---|
| P01 | Tidewater | B+ | Strongest batch. Brazflit moths, Bowreed mantids, Bitternook and Boughkin at the bar. Stage pairs too alike: Bindlebug, Bullfry, Bristlepig, Bloomote. |
| P02 | shared | B | Good: Cogwhorl, Cymbolt, Clackpip, Cowlwhip. Clodskip and Clodfin are almost the same drawing; Conduray plain; Cirrip a ball with a beak. |
| P03 | Terrace | B− | Good: Dynaflit, Dartmite, Dashember, Draftkite. Stages barely change in Dipotter, Delfkid, Dimnook, Dukehop. Digbun is a mound with a face. |
| P04 | shared | B | Good: Firnfinch, Flitglow, Frostbur, Ferrumble. Impkin's six branches are all one macaque recoloured. Fossipinch's legs box the body. |
| P05 | Starwell | B | Good: Gnashnip, Gaitling, Gazkin, Glintnip, Gillsprig. Gleamole is a yellow blob; Gluedrip a red blob. |
| P06 | shared | B | Good: Hexember branches (distinct), Hurlbur, Jaspling. Hobcap is a mushroom with a face; Jadebud a cactus with a face; Jetwisp stages alike. |
| P07 | Fjord | B | Good: Kvalfin, Kryokit, Quarrox, Kandlit. Kizzcap is a honeycomb hat over a face. Krilljab repeats P01's mantis-shrimp boxer. |
| P08 | shared | B− | Good: Logcub, Leamling, Lycespin. Lurewisp a flower with a face; Loamsnout the third star-nosed mole; Lashrill another mantis-shrimp boxer. |
| P09 | Canopy | C+ | Good: Mulchip, Mudlid, Mesmit, Mortwig. Meltbead is a glass dome with a flame on legs; Mushrime and Mittenbud faces on a cap and a bud; Mantlegrip is a plain legendary. |
| P10 | shared | B− | Good: Noxfuzz, Nookfern, Noctkit, Obsipede. Nimbdip's four forms are one kingfisher; Oozeskip repeats Clodskip; Nettlepuff a fish head on a jelly. |
| P11 | Sky Shelf | B− | Good: Pendusk, Peachflit, Prowlasp, Pyrepray. Poxpuff line a mushroom on legs; Pugstilt another mantis-shrimp boxer; Pangroll repeats Ferrumble. |
| P12 | shared | B− | Good: Rheokit, Rakulit, Riftspin, Ruckspur. Umbersnout the fourth star-nosed mole; Rockpika repeats Digbun; Ulufrond a jelly in a cairn. |
| P13 | Iron Capital | B− | Good: Sparkflue, Smudgelid, Sablepinch, Scaldwade. Shockbarb the fifth mantis-shrimp boxer; Sedgejab repeats Dukehop's boxing hare; Seedgaze a sunflower with a face. |
| P14 | shared | B− | Good: Torchkin, Twigjab, Tizzfly, Thrumbit. Thatchgeck (redrawn cap, still a face under a cap); Tickeen the third meerkat; Tuskpup another walrus. |
| P15 | First Wilds | B | Good: Velkit, Veerpip, Wickwing, Wardnub, Yonderwing. Yewcurl a plant with a face; Vanacurl the third metal armadillo. |
| P16 | shared | B | Good: Axomere branches, Exojab, Zincoil, Eonfern. Zoltpillar a mushroom with a face; Asterfist the fifth star-nosed mole; Zastrino another walrus. |
| Pilots | extras | B | Pilot A fixes landed (Raggard, Hushfang, Sandsift). Spangbask is still a cap on legs. |

## Concept repeats across batches

The batches drew in parallel from region lists, so several animal concepts came out more than once. None is a near-copy drawing; each is a repeated idea that thins the catalog:

| Concept | Families |
|---|---|
| Mantis-shrimp boxer | Brawlkin (P01), Krilljab (P07), Lashrill (P08), Pugstilt (P11), Shockbarb (P13) |
| Star-nosed mole | Chasmole (P02), Holsnout (P06), Loamsnout (P08), Umbersnout (P12), Asterfist (P16) |
| Walrus or tusked seal | Jutpup (P06), Kragtitan (P07), Slushtusk (P13), Tuskpup (P14), Zastrino (P16) |
| Rolling armadillo or pill bug | Ferrumble (P04), Pangroll (P11), Vanacurl (P15), Bindlebug (P01) |
| Meerkat sentry | Guardkit (P05), Heedkit (P06), Tickeen (P14) |
| Sail-finned mudskipper | Clodskip (P02), Oozeskip (P10) |
| Pika | Digbun (P03), Rockpika (P12) |
| Boxing hare | Dukehop (P03), Sedgejab (P13) |
| Mushroom with a face | Chimarrow (P02), Dormorel (P03), Hobcap (P06), Kizzcap (P07), Mushrime (P09), Poxpuff (P11), Thatchgeck (P14), Zoltpillar (P16) |

## Weakest 20 families

1. **Kizzcap** (P07): a honeycomb hat over a dark stub with a face; an object with a face.
2. **Meltbead** line (P09): a glass dome holding a flame, on legs; reads as a lantern, not an animal.
3. **Poxpuff** line (P11): a spotted mushroom ball with a face on stubby legs.
4. **Thatchgeck** (P14): a face under a cap with stick arms; the cap was redrawn here for distinctness only.
5. **Mushrime** line (P09): a frosted mushroom cap with a face.
6. **Zoltpillar** (P16): a mushroom with a face and lightning drips.
7. **Hobcap** line (P06): a pale mushroom with ghost eyes; little anatomy.
8. **Digbun** line (P03): a mound with a face (the batch's own weakest).
9. **Gleamole** line (P05): a yellow round blob; the mole is barely legible.
10. **Seedgaze** line (P13): a sunflower head with a face on a leaf body.
11. **Jadebud** line (P06): a cactus with a face.
12. **Mittenbud** line (P09): a bud with a face and mitten leaves; no clear animal or plant read.
13. **Yewcurl** line (P15): a curled shoot with a face.
14. **Ulufrond** (P12): a jelly sitting in a stone cairn; object read.
15. **Gluedrip** line (P05): a red blob with stalks.
16. **Shockbarb** line (P13): the fifth mantis-shrimp boxer (concept repeat).
17. **Umbersnout** line (P12): the fourth star-nosed mole (concept repeat).
18. **Pangroll** line (P11): a metal armadillo repeating Ferrumble (P04).
19. **Oozeskip** line (P10): a sail-finned mudskipper repeating Clodskip (P02).
20. **Nimbdip** line (P10): four kingfisher forms that differ mainly in pose.

Widespread but milder: stages that differ mainly by size and one added feature (Dipotter, Delfkid, Bindlebug, Jetwisp, Cablefry, Gusherpup), and comb-like leg rows on myriapods (Sumpcrawl, Kuprapede).

## Not done

- Only the three look-alike fixes were redrawn here. The weakest list and the concept repeats need redesigns: a follow-up track, one family at a time, with the batch tooling.
- The blind silhouette, type and franchise quizzes (§3.7) were not run for any batch.
- The per-name web and trademark searches (§3.6) were not run for the renamed names.
