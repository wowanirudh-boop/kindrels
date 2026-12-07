# T23c-stages: stage distinctness, type cues and flat evolution lines

Track T23c-stages. Sheets were rendered from main 68d48bf ("before") and from this branch ("after") with `node tools/art-review/run.mjs stage-sheet <families> <dir>`. Each sheet shows every form at 120 px, the 48 px icons and the 48 px silhouettes, with the family's stage score. A lower stage score means more distinct stages; a family is flagged as flat above 0.275.

## 1. Lints (both warnings only, in `npm run check`)

| Lint | What it flags | Calibration | On main 68d48bf | On this branch |
|---|---|---|---|---|
| Stage distinctness (`tools/art-review/stages.ts`) | Consecutive stages that are the same drawing scaled up. The score is height-normalised silhouette IoU − 3·bone-pose shift − 0.5·part-set change − 0.25·aspect change, averaged over the family's consecutive pairs; flagged above 0.275. | Calibrated on B1's commit 3533f3e: precision 0.81 (92/113), recall 0.50 (92/185), AUC 0.75; 5-fold cross-validation 0.83 / 0.51. No bar family is flagged. | 74 families | **37 families** |
| Final-form consistency (`tools/art-review/finals.ts`) | Chains whose final's base colour drifts from stage 1 (ΔE ≥ 19) or whose body plan changes. Type-changing branches are marked `typedBranch` but still flagged (integrator's ruling). | Recall 4/4 on the integrator's four lines; precision 0.55 (11/20) against B1's notes. Every bar family scores 0. | 20 lines | **16 lines** |

The calibration method, the data and the rulings are in `planning/decisions/T23c-stages.md`. The data is `stages-b1-pairs.tsv` and the script is `stages-calibrate.py`.

**Stage lint, current offenders** (flattest first; mean score): puddlop 0.55, fieldbore 0.54, brewdash 0.51, sporestar 0.50, dockpinch 0.49, pagofin 0.47, marblenip 0.47, pyrepray 0.45, oastchick 0.44, pebclaw 0.42, nettlepuff 0.40, kalfrost 0.38, fernokap 0.38, torchkin 0.37, cobblecalf 0.37, mazemite 0.35, ryefawn 0.35, ohmbarb 0.35, boughkin 0.35, heedkit 0.34, ponderlet 0.34, nectwade 0.33, boilcalf 0.33, gloamray 0.32, forgling 0.32, newtflick 0.31, whirrmoth 0.31, kerafrill 0.31, phosella 0.30, vigilpod 0.30, cragpup 0.30, speckshell 0.30, whambud 0.29, onyxcoil 0.29, rusefist 0.29, wickwing 0.28, nookfern 0.28.

Most of these belong to other tracks or were outside this pass:
- T23d: sporestar, dockpinch, marblenip, pebclaw, nettlepuff, mazemite, vigilpod.
- T23c-franchise: pagofin, oastchick, nectwade, whambud.
- gloamray carries type cues only; its B1 redraw (gloamtide) is still to do.

**Final lint, current offenders:** aerofuzz, axomere, folihop, furlcoil, hauntmite, hoopcoil, ignitad, impkin, jadebud, lithgaze, noxfuzz, rheokit, tanglewisp, tektibun, twigjab, twillow.
- All of them are type-changing branch finals.
- noxfuzz belongs to T23c-arach; rheokit and hoopcoil belong to T23c-franchise.

## 2. Flat lines redrawn (28 families)

The flattest lines on the stage lint, outside the T23d, T23c-arach and T23c-franchise families. Slots, types, ids, names, concepts, palettes, size classes and anatomy tags are kept.

| Family | Change | Stage score |
|---|---|---|
| gravebat | roosting juvenile wrapped in wings → level swooping glide with ragged wings; Ghost: wisp tail, hollow eyes, pale hem | 0.53 → -0.84 |
| denrime | belly-down rest → braced sentinel on long forelegs, five-crystal crown | 0.52 → -0.04 |
| halnip | low wide crab in guard → high-legged stance, giant claw overhead | 0.36 → -0.04 |
| glacinip | sitting → low sprawled stalk → rearing with wings spread; monitor-lizard head | 0.49 → -0.38 |
| plasmeda | squat wide juvenile with a low sail → tall drifting sail with tentacles streaming back | 0.41 → 0.06 |
| sheenink | round hovering juvenile → mantle tipped up rising → level hunting mantle with a raised club | 0.39 → -0.30 |
| drippoda | low grub-like crawl → rolling wave with head lifted → tall rearing S-coil, warning bands | 0.38 → -0.33 |
| wetwader | hunched young wader, neck folded → forward spear lunge, neck level, leg lifted, wing half raised | 0.35 → -0.24 |
| dynaflit | chubby moth with wings closed over its back → swept-wing hawkmoth glide → upright with wings thrown open in an X | 0.47 → -0.42 |
| dawnsprig | downy crane chick crouched, neck tucked → tall dancing crane, S-neck, red crown, leaf-feather wings opened | 0.46 → 0.04 |
| bitternook | stocky hunched night heron → tall upright, neck raised, nape plumes and a plume cloak | 0.35 → -0.12 |
| rimestilt | hunched downy chick → stalking stride, neck thrust forward, bill tipped down, frost aigrettes | 0.35 → -0.15 |
| mindstomp | upright big-headed juvenile cocking a leg → pitched forward over a raised stamping kick, wing flared; Fighting: shank wraps, scarred brow | 0.56 → -0.46 |
| mossnip | hatchling sitting up on folded legs, tail curled → long level sprint | 0.55 → -0.27 |
| oakshoot | calf sitting back → long stride, head low → rearing to slam with forelegs raised; curled proboscis | 0.55 → -0.02 |
| wakefoal | splay-legged foal, head up → rearing with mane flared; Light: gold glow rim, ray frill on the final | 0.54 → 0.14 |
| draftkite | juvenile crouched low, sails half-raised → rearing, forelegs clawing, both kite sails spread | 0.64 → -0.12 |
| dazfume | compact crouched beetle → braced head-down charge, rump hoisted, nozzles firing up | 0.63 → -0.25 |
| dingwhelk | hatchling hunched under its shell → long glide, neck high → rearing up a column of foot, spire skyward | 0.61 → -0.34 |
| gelmoth | plump moth, wings upright over its back → wings thrown open, trailing tail, frost collar, spark antennae | 0.56 → -0.17 |
| zapsand | glasstorm returns to the bar's hunched knuckle-walking gorilla stance with the glass storm tree on the shoulders (pilot A) | 0.45 → -0.22 |
| brazflit | compact moth, wings raised → level glide, wings swept back → upright hover, forewings in a wide V, lantern below | 0.45 → -0.36 |
| peatsnail | juvenile tucked under a tall domed clod → long low barrow with the foot reared up on a long neck; Terra: soil stratum and crust | 0.44 → -0.11 |
| threnwhelp | sitting up, wings half-raised, tail curled → rearing, S-neck, both veil wings spread | 0.35 → 0.12 |
| wynmote | resting with wings folded like a tent → rearing with both wing pairs flung open; Light: gold ray ruff, sun-spot corona | 0.38 → -0.24 |
| sandsift | flat sidewinding hatchling → coiled striking S → tall tower of stacked coils; Terra: umber soil crust (pilot A) | 0.36 → -0.00 |
| ignitad | ignisage mid-stride, ignaugur sits up as a seer under a frond crown; Ghost on ignilorn: dissolving wisp trails, hollow eyes, faded hem | 0.36 → -0.24 |
| bellowpip | downy chick squatting and begging → gangly striding juvenile → tall, chest out, pouch billowed | 0.36 → -0.53 |

Sheets:
- `redraw-1` (draftkite, dazfume, dingwhelk, gelmoth): [before](stages-before-redraw-1.png) · [after](stages-after-redraw-1.png)
- `redraw-2` (mindstomp, mossnip, oakshoot, wakefoal): [before](stages-before-redraw-2.png) · [after](stages-after-redraw-2.png)
- `redraw-3` (gravebat, denrime, halnip, glacinip): [before](stages-before-redraw-3.png) · [after](stages-after-redraw-3.png)
- `redraw-4` (dynaflit, dawnsprig, bitternook, rimestilt): [before](stages-before-redraw-4.png) · [after](stages-after-redraw-4.png)
- `redraw-5` (zapsand, brazflit, peatsnail, threnwhelp): [before](stages-before-redraw-5.png) · [after](stages-after-redraw-5.png)
- `redraw-6` (plasmeda, sheenink, drippoda, wetwader): [before](stages-before-redraw-6.png) · [after](stages-after-redraw-6.png)
- `redraw-7` (wynmote, sandsift, ignitad, bellowpip): [before](stages-before-redraw-7.png) · [after](stages-after-redraw-7.png)

## 3. Broken finals fixed (B1 §11.5)

| Family | Change | Stage score |
|---|---|---|
| tuskpup | tuskboulder loses the plates that read as a paper prop; tuskfloe is the same granite water deer braced low, frost and icicle tusks in second and accent only | final ΔE 31.4 → 0.0; stage -0.03 → 0.20 |
| jaspling | jaspernight keeps the teal base and the full jasper crest; only the accents darken | final ΔE 33.6 → 0.0; stage 0.24 → 0.26 |
| oozeskip | oozecrust keeps the olive frog and a low wide squat; mineral crust and sulphur crystals on the back | final ΔE 19.5 → 0.0; stage -0.46 → -0.52 |
| clodskip | clodwyrm keeps the tan mudskipper body, lunges low under one great dorsal sail; Terra soil-crust belly band | final ΔE 31.5 → 0.0; stage -0.28 → -0.34 |

Sheet: `finals` (tuskpup, jaspling, oozeskip, clodskip): [before](stages-before-finals.png) · [after](stages-after-finals.png)

## 4. Type cues (Ghost, Light, Fighting, Terra)

These go on the forms B1's type quiz could not type, using the kit's new helpers. Cues on the redrawn families are listed in section 2.

### Ghost
| Family | Change | Stage score |
|---|---|---|
| moonwisp | Ghost: haunch trails into three mist lobes with a pale hem; hollow eyes | single |
| raggard | Ghost: wisp trail (hangs on stage 1, swept veil on final), hollow eyes; final lifts head and paws | 0.34 → 0.24 (no longer flagged) |
| sootflit | Ghost: soot trail with pale smoke hem replaces the fluke-like tail; ember hollow eyes | 0.18 → -0.07 |
| tombcarp | Ghost: rear belly frays into a trail with a pale hem, hollow eyes (trail partly hidden by fins: weak) | single |
| trellshade | Ghost: haunch trails into mist lobes, white hollow eyes | single |
| wispaw | Ghost: rump and lower body trail into lobes, pale hems, hollow eyes (subtle at 48 px) | -0.08 → 0.01 |
| cloakit | Ghost: lower body hangs as a lobed veil (swept back as a tail on cloakwade), hollow eyes | 0.32 → 0.26 (no longer flagged) |
| eeriefoal | Ghost: one wisp trail with a pale hem replaces the teal-cored wisps; teal glowing eyes | 0.22 → 0.14 |
| folihop | Ghost (folighast): abdomen trails into grey wisp lobes, hollow eyes | -0.23 → -0.24 |
| gloamray | Ghost: two-lobe wisp tail tip, faded hem on the fin, hollow eyes (still flat and still aqua; needs B1's gloamtide redraw) | 0.33 → 0.32 (still flagged) |
| hauntmite | Ghost: abdomen frays into a lavender wisp, glowing eyes (hauntumbra untouched) | -0.40 → -0.40 |
| hazepod | Ghost: lavender veil with a pale hem trails from under the head; pale glowing eyes | -0.58 → -0.45 |
| inkwisp | Ghost: smoke-lobe tail with a pale hem, pale glowing eyes, fin tips no longer cyan | 0.06 → -0.05 |
| kirkskate | Ghost: three-lobe wisp at the whip-tail tip, pale hem on the lower disc, gold glowing eyes | -0.81 → -0.92 |

### Light
| Family | Change | Stage score |
|---|---|---|
| leamling | Light: gold ray frill behind the head, glow rim, ray stripes on the wing (leamstorm untouched) | 0.09 → 0.07 |
| lumoris | Light: cream ray frill behind the star ruff, glow rims (accent share above target) | -0.60 → -0.44 |
| pallidew | Light: glow rim, wing ray stripes; ray frill on pallimorn only | 0.20 → 0.20 |
| quillumen | Light: gold rays between crest plumes, wing ray stripes (subtle: form at size cap) | single |
| ruckspur | Light (ruckpetal): sun-petal ray frill replaces the sunflower ring that read as a hat; glow rim | 0.17 → 0.12 |
| yorelume | Light: sun rays and a glowing disc in the antler halo, head glow rim | single |
| hexember | Terra (hexvolt): soil crust under the belly, spade claws | -0.39 → -0.39 |
| aurapuff | Light: cream glow rim on the sphere, amber sunburst ray stripes from the face | single |
| fanemoth | Light: warm-white ray frill behind the head, head glow rim, prism facets on the hindwing | single |
| hourshell | Light: sun-white ray ruff behind the head, glow rim on the sundial dome (modest) | single |
| flitglow | Light: white-gold ray corona under the ruff, glow rim on the skull; taller ears | -0.20 → -0.21 |
| illumite | Light: glow rim on the head plate, lantern bulb on the tail tip, ray collar on stage 1 (modest) | 0.20 → 0.17 |
| kandlit | Light: gold ray frill behind the pronotum, glow rim on the shield (modest) | -0.24 → -0.22 |
| lampip | Light: lemon ray frill behind the head, growing per stage | -0.12 → -0.08 |
| axomere | axoglow glow rim; axowraith Ghost wisp trails, faded hem, hollow eyes; axodelve Terra soil crust, strata, spade claws | -0.11 → -0.11 |

### Fighting
| Family | Change | Stage score |
|---|---|---|
| asterfist | Fighting: forearm wraps, heavy scarred brow | single |
| brawlkin | Fighting: wraps on both club arms (no brow: eyes on stalks) | -0.06 → -0.06 |
| clackpip | Fighting (clackfist only): forearm wraps, scarred brow | 0.19 → 0.19 |
| curlguard | Fighting: cream wrist wraps, steel scarred brow on both forms | -0.45 → -0.44 |
| dukehop | Fighting: tape wraps behind the fists, scarred brow on every form | -0.30 → -0.30 |
| gaitling | Fighting: kickboxer shin wraps growing 1 → 2 → 3, scarred brow | -0.12 → -0.12 |
| kragtitan | Fighting: fore-flipper wraps, scarred brow | single |
| maulbruin | Fighting: forearm wraps, scarred brow, paw raised in guard; final in a wide low jab stance | 0.11 → 0.20 |
| outcrag | Fighting: forearm wraps, scarred brow; final braces one fist and cocks the wrapped fist overhead | 0.32 → -0.01 (no longer flagged) |
| sunpray | Fighting: wraps on the striking legs, scarred brow | -0.16 → -0.15 |
| thumpot | Fighting: forearm wraps, scarred brow ridge | -0.12 → -0.11 |
| tongpinch | Fighting: wraps on the hammer and tong arms (no brow: shell marking and shape cap) | 0.26 → 0.27 |

### Terra
| Family | Change | Stage score |
|---|---|---|
| quagback | Terra: jagged peat crust on legs, stone strata on shell, spade claws | -0.06 → -0.06 |
| rootbarrow | Terra: soil crust on belly, clay stratum, spade claws (still green-dominant; may still read Grass) | single |
| rubbun | Terra: slate strata, dust kick on later stages | -0.07 → -0.18 |
| strataclaw | Terra: ochre soil crust on belly | single |
| wallowmud | Terra: clay mud crust, dried-clay stratum, dust kick on final | 0.29 → 0.26 (no longer flagged) |
| kolskink | Terra: ochre dirt-caked paws and jagged shin crust growing per stage, dust kick on later stages (palette may still read volcanic) | 0.27 → 0.26 |
| kuprapede | Terra: pale clay crust along the underside of the rings (thin at 48 px) | -0.23 → -0.21 |
| lomskitter | Terra (lomhollow): umber soil crust on the belly and shins, spade claws | 0.03 → 0.03 |

Sheets:
- `ghost-1` (cloakit, eeriefoal, folihop, gloamray, hauntmite, hazepod, inkwisp, kirkskate): [before](stages-before-ghost-1.png) · [after](stages-after-ghost-1.png)
- `ghost-2` (moonwisp, raggard, sootflit, tombcarp, trellshade, wispaw): [before](stages-before-ghost-2.png) · [after](stages-after-ghost-2.png)
- `light-1` (aurapuff, fanemoth, hourshell, flitglow, illumite, kandlit, lampip, axomere): [before](stages-before-light-1.png) · [after](stages-after-light-1.png)
- `light-2` (leamling, lumoris, pallidew, quillumen, ruckspur, yorelume, hexember): [before](stages-before-light-2.png) · [after](stages-after-light-2.png)
- `fighting-1` (asterfist, brawlkin, clackpip, curlguard, dukehop, gaitling, kragtitan): [before](stages-before-fighting-1.png) · [after](stages-after-fighting-1.png)
- `fighting-2` (maulbruin, outcrag, sunpray, thumpot, tongpinch): [before](stages-before-fighting-2.png) · [after](stages-after-fighting-2.png)
- `terra-1` (kolskink, kuprapede, lomskitter): [before](stages-before-terra-1.png) · [after](stages-after-terra-1.png)
- `terra-2` (quagback, rootbarrow, rubbun, strataclaw, wallowmud): [before](stages-before-terra-2.png) · [after](stages-after-terra-2.png)

## 5. Honest limits

- **Ghost cues are the weakest.** The palettes stay pale lilac and blue, which is what B1's graders read as Ice or Water. The trails and glowing eyes add a cue but do not change that colour read. A palette move is an art-direction call for the owner. Expect Ghost to improve only modestly on a re-quiz.
- **Some cues are subtle at 48 px:** wispaw, tombcarp, quillumen, hourshell, illumite and kuprapede. The forms were already at the size or shape caps, so a cue could not be made bigger.
- **Stance changes for Fighting were left out** where the pose already raised fists or kicked. B1's posture notes (brawlkin, clackfist, gaitling) need redraws.
- **Untested against players.** The stage lint shows the redrawn lines are distinct; whether the type cues work needs B1's blind quiz re-run on these forms.
