# T23b-a: minor decisions (creature redesign, share a = P01–P04)

Each line: decision, then rationale.

## Concept repeats: which family keeps the concept

Judged from side-by-side 120 px sheets of every family in each repeat group (`tools/art-review` icons).

- **Mantis-shrimp boxer: Brawlkin (P01) keeps it.** Its three stages already rise from a crouch to an upright hammer stance; Krilljab's stages are near copies, and Lashrill, Pugrill and Shockprawn read as variants of the same drawing. The other four are outside share a.
- **Star-nosed mole: Chasmole (P02) keeps it.** It has the cleanest three postures (crouch, upright seer, digging spade). Loamsnout is the closest rival; Holsnout, Umbersnout and Asterfist are flatter. The others are outside share a.
- **Rolling armadillo or pill bug: Ferrumble (P04) keeps it.** The clearest armadillo read at 48 px. **Bindlebug (P01) becomes a new concept** (a shore earwig), because the woodlouse is the same rolling-armoured idea and its stages were flat.
- **Mudskipper: Clodskip (P02) keeps it**, as the review intended (it names Oozeskip as the repeat). Its stages were redrawn so that it is also the stronger line.
- **Pika: Rockpika (P12) keeps it.** Digbun was in the weakest 20 (a mound with a face). **Digbun (P03) becomes a new concept** (a crevice lizard that inflates to wedge itself into terrace walls).
- **Boxing hare: Dukehop (P03) keeps it**, as the review intended; its stages were redrawn.
- **Mushroom with a face: Candlecap (P02) keeps it.** It is the only one with a body, arms and a held flame rather than a face under a cap. **Dormorel (P03) becomes a new concept** (a paddy mole cricket); the other six mushrooms are outside share a.

## Concept choices for the new designs

- Each new concept was checked against every brief in `content/families/` (grep on the animal name) before drawing; none was in use. Wombat (Elmsprig) and horseshoe crab (Vigilpod) were rejected because they were taken.
- New concepts keep the slot, types, stage count, classes and parent links. They take new names in the batch's reserved letter; form ids change with the names (T23b: "keep ids stable unless the name changes").

## Drawing decisions (from the sub-agents, accepted by the lead)

- **Bilgewig names** (bilge + earwig; barb; banner) share "wig". "Brack-" was rejected because Brackhaven, also in Tidewater, has the same first syllable and 5-letter prefix.
- **Bilgewig palette:** mahogany base (hue about 39°), so the family's identity colour stays out of the batch's brown/tan cap and away from Ferrumble's tan.
- **Dunlurk** is on the saurian plan for both stages; the inflated final is a large body ellipse on the same rig. Its spine stones are separate pebbles in skin, not courses of plates, so the body never reads as a carapace. The stage 2 name "Dunwedge" was dropped because the name checker counts it as one syllable.
- **Drumspade** uses "drum" (it sings from its burrow) rather than "dun-", which Dunlurk took in the same region. The turf on Drumsward exceeds the extra-colour share (13% against 8%), because it carries the grass cue; this is a lint warning, not an error.
- **Bullspout and Bloomjelly** tilt their whole body with a local `tilt()` helper in their own `art.ts`, so the kit is not touched.
- **Bristlepig's stripes** are hand-drawn lines along the back, because the kit's stripe marking only draws vertical bars.
- **Clodcrater** sits in a raised mud-crater rim; **Cablecrag** takes the flat, clinging posture of a suckermouth catfish; **Conduray's spiracles** are slits, so they do not read as extra eyes.
- **Impolith's geode** is a perch it sits on, not part of its body. **Impyre** has a flame mane but no flame on the tail tip (its brief rules out that archetype).
- **Delfcrag** keeps scimitar horns, made thicker and longer, instead of spiral horns (its brief bans a ram's curl). Its crag uses the cream slot, to keep the accent share within the cap.
- **Dipmoraine's** rock crust is dark moraine stones in the accent slot; the family stays Water.
- **Fossipinch** gets a face position and leg layout per stage, so the two stages can differ in posture.
