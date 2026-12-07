# T23b redesign record, share b (batches P05–P08)

Each family was rendered with `node tools/art-review/run.mjs preview <id>`, looked at, and redrawn until it read as a living animal whose later stages change silhouette and posture. Before and after sheets are in [`b/`](b/): `<old id>-before.png`, `<id>-after.png`. IoU is the stage-to-stage silhouette overlap reported by the preview, given as the worst pair before → after. Keepers for the concept repeats, and other minor decisions, are in `planning/decisions/T23b-b.md`.

## Weakest 20 and concept repeats (new concepts)

| Family (slot) | Was → now | Plan | Worst stage IoU | Judgment |
|---|---|---|---|---|
| Gleamole → **Gritfluff** / Gritgrouse (sw-x2-03) | yellow round blob "mole" → dune sandgrouse | round | 62 → 49% | A speckled down-ball chick, then a long horizontal bird with a raised pointed wing and a pin tail. Reads as a bird at 48 px. |
| Gluedrip / Gluemire → **Gluedrip / Gluelance** (sw-x2-09) | red blob with stalks → resin assassin bug | blob → insect | 55 → 42% | A low nymph with amber resin globs on its forelegs, then a rearing adult with a spined shield and dripping forelegs raised. Weak: the head is small at 48 px. |
| Guardkit → **Gristkit** / Gristshade (sw-x2-01) | meerkat sentry (repeat of Heedkit) → Cape ground squirrel | biped | 57 → 45% | A banded tail held up as a parasol with spark tips: arched behind at stage 1, a canopy overhead at stage 2. **Check this one:** it is an electric rodent. It avoids the danger-list features (cream body, no cheek circles, a broad banded round tail, yellow only on the spark tips). |
| Hobcap → **Jinxnip** / Jinxstilt (sh-2-43) | mushroom with a face → ghost crab | fungus → crustacean | 73 → 34% | A pale square-shelled crab with tall eye stalks and trailing cyan wisps; stage 2 stands on stilts with a claw raised. Weak: the leg bundle reads a little boxy, like a table. |
| Jadebud line (sh-3-35, branch Jadewraith) | cactus with a face → moonlit leaf katydid | plant → insect | 81 → 43% | A crouched nymph, then folded leaf wings over the back, then a rearing wing-fan display with glowing eyespots; Jadewraith is a bleached skeleton-leaf katydid hovering on lace wings. Names and ids kept. |
| Jutpup → **Jamkit** / Jamgnaw / Jamlodge (sh-3-31) | walrus (repeat of Kragtitan) → frost beaver | pinniped → quadruped | 75 → 57% | A kit on all fours, then sitting up gnawing an ice block, then a giant beaver carrying its ice-and-stick lodge. The only beaver in the catalog. |
| Holsnout → **Jotquoll** / Jotstalk / Jothowler (sh-3-12) | star-nosed mole (repeat of Chasmole) → star-spotted quoll | quadruped | 66 → 49% | Sitting, stalking, then howling with stone shoulder plates as the terra hook. |
| Loamsnout line (sh-3-11, branch Leachmaul) | star-nosed mole (repeat of Chasmole) → pocket gopher | quadruped | 69 → 66% | Cheek pouches packed with loam and orange incisors; sitting, digging, a hulking shoveller, and a long, low sulphur-crusted branch. Names and ids kept. Weak: Leachmaul's blisters still read a little as coins. |
| Kizzcap → **Kizzgrub** / Kizzbristle (fj-x2-02) | mushroom with a face → emperor-moth caterpillar | fungus → myriapod | 71 → 39% | Green with dark rings and spark-star bristle warts; stage 2 rears like a sphinx with lightning between the tufts. Weak: the tail tip is blunt. |
| Krilljab → **Kipscut** / Kipgrip / Kipclinch (fj-x3-04) | mantis-shrimp boxer (repeat of Lashrill) → wrestling king crab | crustacean | 69 → 41% | A spiny shield on long kneed legs: crouched, then on stilts with the claw thrust forward, then reared with both claws overhead. |
| Lashrill → **Lunspur** / Lunbrute; branch Lunswell (sh-2-33) | mantis shrimp (the integrator kept Brawlkin) → spur-winged swan brawler | mantid → avian | n/a → 44% | A young swan with coral wrist spurs; Lunbrute rears in a boxer's guard with its wings forward; Lunswell swims low under sail-arched wings. Weak: Lunswell's blue spur reads a little like a cone. |

## Flat evolution lines (concept and names kept)

| Family | Worst stage IoU | Judgment |
|---|---|---|
| Gusherpup (P05) | 71 → 47% | Prone pup, sitting spout, reared bull; the bull's face now clears the proboscis. |
| Gulpuff (P05) | 71 → 58% | Gulcrater is a flat sprawling toad with a crimson crater cone on its back. Gulpuff and Gulvapor are unchanged. |
| Gillsprig (P05) | 74 → 30% | Sprawl, high walk with the tail curled up, reared threat display with a frond crown. |
| Hurlbur (P06) | 75 → 50% | Hurlbramble stands up under a bramble cape with a whip tail. |
| Humdrom (P06) | 74 → 61% | The Humspire branch is a crouching, forward-thrust drake with swept horns and a spade tail. The Humdrom–Humseer pair is unchanged at 61%. |
| Hauntmite (P06) | 78 → 53% | Wings folded, raised in a V, swept back in a glide, and wrapped as a cloak (Hauntumbra). The art file is 13.8 KB, already over budget before this pass. |
| Hazepod (P06) | 74 → 48% | A sitting juvenile, then a jetting hunter with one arm reaching. |
| Jetwisp (P06) | 64 → 31% | A fledgling flutter, a glide, and a swept-back dive. |
| Hailcub (P06) | 69 → 59% | A digging cub, a low brawler, and a high-shouldered giant. |
| Logcub (P08) | 76 → 63% | A sitting cub, a striding bear, and a lunging bear. Logcub–Logblaze is still 63% (both upright shapes). |
| Kirkskate (P07) | 68 → 23% | Kirkhaunt rears up like a spire, showing its pale underside. |
| Quarrox (P07) | 73 → 55% | A leggy calf, then a front-heavy wedge under a towering frost hump. The extra colour still covers 14% (as before this pass). |
| Kryokit (P07) | 72 → 56% | Sitting, stalking, then rearing with ice claws raised. The base colour still covers 31–35% (as before this pass). |

## Not done

- Lines between 60% and 67% stage IoU were not touched (for example Gelmoth, Gravebat, Kerafrill, Quagback, Leadwart, Kavespin). Within the timebox, the lines that were worse or named in the review came first.
- The §3.6 web and trademark searches and the blind §3.7 quizzes were not run for the new names and forms.
