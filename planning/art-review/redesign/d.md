# T23b redesign pass — share d (P13, P14, P15, P16)

Track T23b, share d, 2026-12-07, `method: code-vector`, style v3. Problems fixed: weakest-20 entries and concept repeats in this share (new real-animal concepts) and the worst flat evolution lines (new silhouette and posture per stage). Drawn by sub-agents on separate families. The share lead looked at every after-preview and sent Twinkcap, Slushtusk, Seedgaze and Tuskpup back; Sedgejab was redesigned after the integrator named Dukehop the boxing-hare keeper for another round. Minor decisions are in [`planning/decisions/T23b-d.md`](../../decisions/T23b-d.md).

Sheets: [`d/<family>.png`](d/) has the before line-up (commit b60c783) above the after line-up, rendered with `node tools/art-review/run.mjs preview <family>` and cropped to the line-up band. Renamed families change both name and id (ids are the kebab-case of names), done with `npm run family:rename`, which also rewrote `content/catalog/plan.json` and region references; other ids are unchanged. The generated art manifest (`src/game/art/bake/manifest.generated.ts`) was regenerated.

## New concepts (repeats and weakest-20)

| Batch | Family (old id → new id) | Before → after | Plan | Names | Remaining weakness |
|---|---|---|---|---|---|
| P13 | slushtusk (legendary) | Walrus under pack ice → ice-age giant beaver: steel-teal coat, ice-chisel incisors, crown of ice shards, hex-ice paddle tail ([png](d/slushtusk.png)) | pinniped → quadruped | Slushtusk kept | One visible eye (lint warning, accepted); incisors still slightly buck-toothed at battle size |
| P13 | sedgejab | Boxing hare (repeat of the keeper Dukehop) → ruff, the sparring sandpiper: downy chick with a sedge cowlick → upright leaping sparrer with a scythe-raised wing → hunched male with a huge fanned sedge-blade ruff ([png](d/sedgejab.png)) | hopper → wader | kept | Stookjab's ruff is a near-symmetric rosette; the chick's 48 px silhouette is a little rabbit-like; accent 20% on Stookjab (warning) |
| P13 | shockprawn → shockbarb | Fifth mantis-shrimp boxer → betta fighting fish: flared zigzag-rimmed gill beard, half-moon tail and sail fins at stage 2 ([png](d/shockbarb.png)) | crustacean → swimmer | Shockprawn → **Shockbarb**, Smashprawn → **Shockveil** | Faces small next to the fins |
| P13 | seedgaze | Sunflower head with a face → sunflower owl: owl head with a heart-shaped plum facial disc and a gold petal-feather ruff; Swivelgaze a forward-leaning crouch with raised leaf wings ([png](d/seedgaze.png)) | plant → avian | kept | The "look back" is only suggested; wings read a little like leaf bunches |
| P14 | twinkcap → thatchgeck | Mushroom with a face → mossy leaf-tailed gecko, star-flecked indigo skin, curled leaf tail ([png](d/thatchgeck.png)) | fungus → saurian | Twinkcap → **Thatchgeck** | Moss fringes read slightly as rags |
| P14 | tuskpup | Walrus (fourth repeat) → water deer: spotted granite fawn with stone fang-tusks, a buck braced on a stone ledge with long tusks and shoulder plates, Tuskfloe swimming low with frosted tusks ([png](d/tuskpup.png)) | pinniped → quadruped | kept | **Weakest of the pass:** drawn in a short final round (a first beaver draft collided with Slushtusk). Tuskfloe, lying low and blue with tusks, still reads close to a seal; Tuskpup and Tuskboulder overlap 64%. Needs a follow-up redraw. |
| P14 | tickeen | Third meerkat → magpie seer: round fledgling, then a tall adult with a long violet-sheened wedge tail ([png](d/tickeen.png)) | biped → avian | kept | Violet irises vanish at 48 px; psychic read rests on tail and wing |
| P15 | yewcurl | Curled shoot with a face → moss-backed dicynodont: curled burrower, sprawling grazer, pillar-legged giant with a seed-fern leaf fan ([png](d/yewcurl.png)) | plant → heavy | kept | Mostly one green; leaf accent 20–22% (warning, accepted) |
| P15 | vanacurl | Third metal armadillo / pill bug → crested porcupine: gunmetal needle quills, pale crest, stone rattle quills; Vanaguard raises a quill fan ([png](d/vanacurl.png)) | round | kept | Can read as a generic spiny ball at 48 px; face a little bear-like |
| P16 | zastrusk → zastrino | Walrus (fifth repeat) → woolly rhinoceros with a long flat glacier-ice horn and frost shag on the hump ([png](d/zastrino.png)) | pinniped → heavy | Zastrusk → **Zastrino** | Shag reads slightly as a crest |
| P16 | zoltspore → zoltpillar | Mushroom with a face → stinging flannel-moth caterpillar: acid-green hair coat, spark-tipped crest, violet venom spines ([png](d/zoltpillar.png)) | fungus → myriapod | Zoltspore → **Zoltpillar** | 48 px silhouette a spiky mound |
| P16 | asterfist | Fifth star-nosed mole → reared giant anteater with gold hooked claw-fists and a star-speckled tail ([png](d/asterfist.png)) | biped | kept | Starry shoulder stripe mostly hidden by the near arm |

## Flat lines (concept and names kept; each stage reposed)

| Batch | Family | After | Stage IoU before → after |
|---|---|---|---|
| P13 | scrapmutt | Sitting pup → lean pointer with lowered neck and lifted paw → hump-shouldered yard guard with plates ([png](d/scrapmutt.png)) | 1–2: 67% → 36% |
| P13 | shoalgill | Stubby level fry → lean nose-down diver → hump-backed rising giant with flank plates ([png](d/shoalgill.png)) | 61–78% → 33–51% |
| P13 | silkchime | Resting moth with roof-folded wings → upright hover with moon-moth pendulum tails → level glide, four wings spread ([png](d/silkchime.png)) | 53–71% → 19–49% |
| P13 | sparkflue | Basking belly-down juvenile → tripod-reared on hind legs and tail → heavy charging adult ([png](d/sparkflue.png)) | 23–39% after |
| P13 | scaldwade | Hunched on one leg → level hunting display, S-neck, raised wing and crest ([png](d/scaldwade.png)) | 54% → 39% |
| P14 | tarnewtle | Propped eft → slinker with arched tail → gaping flat hellbender; Tarthicket high-walking ([png](d/tarnewtle.png)) | 68–78% → 36–59% |
| P15 | wardnub | Hatchling dragging its club → mid-stride charger → domed giant on pillar legs swinging the mace overhead ([png](d/wardnub.png)) | 58–74% → 30–46% |
| P15 | veerpip | Quadrupedal walker → hanging updraft V → banking glider ([png](d/veerpip.png)) | max 45% |
| P16 | exojab | Curled nymph → forward lunge → upright boxer; Exogust airborne ([png](d/exojab.png)) | 37–47% → 27–43% |
| P16 | eonfern | Squatting hatchling → level sprinter → hump-backed stomper; Eoncomet unchanged ([png](d/eonfern.png)) | 56% → 30% (1–2) |

Weak spots left: Tarwarden's boxy head and flat mouth slab; Eonsprint's stride reads as a lunge; Veerpip's furled wing finger reads a bit like a stick; Exopummel's far club is hidden; Wardmace's shoulder spikes cross the neck.

## Not done in this share

- Flat or mild lines not reworked within the timebox: Sumpcrawl (comb legs), Speckshell, Sloethorn, Slinkpaw, Sablepinch, Snugcheek, Sunpray, Torchkin, Tinsbill, Tenebrit, Threnwhelp, Tumbhare, Tuffcub, Velkit, Woblobe, Whirnymph, Wakefoal, Vigilpod, Whambud, Wynmote, Voidhatch, Wickwing, Wetwader, Vowpetal, Wallowmud, Arcfledge, Elmsprig, Zincoil, Ebbpinch, Zestink, Eeriefoal, Zodiweb, Aerofuzz, Xylonip, Eiderpuff, Zirbud.
- The blind silhouette, type and franchise quizzes (§3.7) and the per-name web and trademark searches (§3.6) were not run.
