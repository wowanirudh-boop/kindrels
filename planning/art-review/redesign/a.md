# T23b share a (P01–P04): redesign record

Before sheets: [`a-before/`](a-before/), copied from `planning/art-review/catalog/`. After sheets: [`a-after/`](a-after/), rendered with `node tools/art-review/run.mjs catalog x <dir>` (120 px cards, slot order). Sub-agents redrew separate families; the lead rendered each family's stages side by side at 120 px, looked at them, and sent Dunbloat back once (it read as a tortoise shell). Which family keeps each repeated concept is recorded in `planning/decisions/T23b-a.md`.

IoU is the stage-to-stage silhouette overlap from the art-review preview page. "Before" values are given where the previous review recorded them.

| Batch | Family | Problem | Change | Rename |
|---|---|---|---|---|
| P01 | Bilgewig (was Bindlebug) | rolling pill-bug concept repeat; flat line | A new concept: a shore earwig. Bilgewig is a low nymph with small V prongs; Barbwig a long-legged adult with wing covers and bowed forceps; Bannerwig a threat display with a pleated fan wing unfurled and forceps raised over the back. The plan changes from myriapod to insect. IoU 31/37/42%. | bindlebug, bindleback, bindlehulk → bilgewig, barbwig, bannerwig |
| P01 | Bullfry | flat line | Bullspout tilts snout-up with the jaw open to aim. Bullarcher has a humped nape, trailing fin streamers and long pelvic fins. IoU 51/59/47% (fry~archer was 68%). | none |
| P01 | Bristlepig | flat line (IoU 75%) | Bristlepig is a striped, stubby piglet. Bristletusk is a long-legged boar charging head-low, with a tall mane. IoU 49%. | none |
| P01 | Bloomote | flat line | Bloomote is a small upright dome. Bloomjelly is a wide, flat, gliding bell with long trailing arms. IoU 40% (was 56%). | none |
| P02 | Clodskip | Clodskip and Clodfin almost the same drawing | Clodfin props up on its fins with a flared sail. Clodcrater sits in a mud-crater rim with a chimney. Clodwyrm whips its tail over its back. IoU 37–43% except skip~crater 66%. | none |
| P02 | Cirrip | a ball with a beak | Cirrip is now a downy tern chick with legs, wing stubs and an open begging bill. IoU 37–43%. | none |
| P02 | Cablefry | flat line | Cablebarb banks upward; Cablemaw lunges with a giant open mouth; Cablecrag lies flat and clings to the bottom. IoU 37–60%. | none |
| P02 | Conduray | plain | Eye turrets, spiracle slits, raised tail and paddle, electric-organ cells. A modest gain; still the plainest of the four. | none |
| P03 | Dunlurk (was Digbun) | weakest 20 (a mound with a face); pika concept repeat | A new concept: a crevice lizard that gulps air to wedge itself into terrace walls. Dunlurk is a low lizard with splayed legs and an ochre-banded tail; Dunbloat an inflated body with separate slate pebbles along the spine, legs braced and tail raised. Round plan → saurian. IoU 34% (was 73%). | digbun, digboulder → dunlurk, dunbloat |
| P03 | Drumspade (was Dormorel) | mushroom with a face (concept repeat) | A new concept: a paddy mole cricket. Drumspade is a squat nymph with spade forelegs and seedlings on its back; Drumsward a long adult rearing to dig, with a turf shield, folded wings and cerci. Fungus plan → insect. IoU 41%. | dormorel, dorburrow → drumspade, drumsward |
| P03 | Dukehop | flat line (the kept boxing hare) | Dukehop is a crouched leveret; Dukejab an upright sparring stance; Dukevolt a leaping kick with streaming ears. IoU 37/39/47%. | none |
| P03 | Delfkid | flat line | Delfkid is a bucking kid; Delfbuck rears; Delfcrag stands heavy on a crag with long thick horns. IoU 27/38/50%. | none |
| P03 | Dipotter | flat line | Diptarn stands upright on its tail; Dipmoraine lies in wait with moraine stones on its back. IoU 42/63/33%. | none |
| P03 | Dimnook | flat line | Dimnook is a small upright ape; Dimvault a horizontal knuckle-walker. IoU 40%. | none |
| P04 | Impkin | six branches were one macaque recoloured | Each branch has its own posture: Impolith meditates on a geode, Impugil holds a boxer guard, Imprime hunches under quills, Impulsite knuckle-walks under a stone mantle, Impshade slinks under a cape, Impcinder leaps with a flame mane. IoU 12–57% (was up to 68%). | none |
| P04 | Fossipinch | legs box the body | Legs now splay out and down from the shell rim. Fossiclast stands taller with stone spires and one claw raised high. IoU 61% (was 76%). | none |

Also changed: the Denrime and Bobspin briefs, whose look-alike notes named the old families (they now name Rockpika and Ferrumble). `src/game/art/bake/manifest.generated.ts` was regenerated with `node tools/budget/manifest.mjs`.

## Remaining weaknesses

- Conduray is improved but still plain.
- Fossipinch is at 61% and Dipotter~Dipmoraine at 63%: the closest stage pairs left.
- At 48 px, Barbwig's forceps can read as a crab claw and Drumspade's spades as dark mitts.
- Not run: the blind silhouette, type and franchise quizzes (§3.7), and the web and trademark searches for the five new names (§3.6).
