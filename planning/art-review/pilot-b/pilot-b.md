# Pilot B in style v3 — art review record

Batch: `pilot-b` (track T23a), 2026-12-07, `method: code-vector`. Twenty new families (44 forms), one on each of the 20 body plans pilot A did not use except `animate` (see decisions), plus the pilot A fixes the integrator asked for. The renderer, caps and size table are unchanged.

## Sheets

- [`contact-sheet.png`](contact-sheet.png): every pilot B form at card size, with its name, class, types and body plan.
- [`contact-sheet-icons.png`](contact-sheet-icons.png): 48 and 64 px icons.
- [`silhouettes.png`](silhouettes.png): solid black at 64 px.
- [`lineup.png`](lineup.png): battle size on one ground line per plan, beside that plan's grey yardstick, with class guides.
- [`mvp-compare.png`](mvp-compare.png): the eight MVP rows from the committed pilot-a-v3 sheet, each followed by a pilot B form of similar role at 48, 64, 160 and 180 px boxes. No MVP art source is copied; the rows are crops of the existing PNG.
- [`pilot-a-fixes.png`](pilot-a-fixes.png): before (v3 as merged, frozen in `pilot-a-before.json`) and after, for every fixed pilot A form.

Regenerate with `node tools/art-review/run.mjs pilot-b x planning/art-review/pilot-b`, then delete the `.html` files (they are not committed; the name scan times out on large generated pages).

## Families

| Family (stages) | Plan | Types | Home | Body and stage changes |
|---|---|---|---|---|
| Nocivet → Shadivet → Umbrivet | quadruped | dark → dark → dark/psychic | Canopy Ruins | A genet: pointed snout, tall ears, pale lip patches, jointed legs, a long pale-ringed tail (hook). The kitten has faint spots; Shadivet stalks low with gold crescent spots and a hooked tail; Umbrivet stands tall with a lilac-tipped dorsal mane and the tail coiled into a full circle. |
| Lofthop → Driftloft | hopper | normal → normal/air | Sky Shelf | A jerboa on long clawed soles with tiny hands and a tufted tail; two upright ear sails taller than the body (hook). Driftloft leans into a glide: ears swept back as crescents, a sky-rimmed skin flap from wrist to knee. |
| Thumpot → Thumpjaw | heavy | fighting/water ×2 | Tidewater Delta | A hippo with eye, ear and nostril bumps on top of the head, a wet sheen with teal droplet marks and trapezoid forearms ending in fist-like feet (hook). Thumpjaw rears in a boxer's guard with a gaping, tusked jaw and scarred hide. |
| Fernokap → Fernspire | longneck | grass → grass/normal | Canopy Ruins | An okapi-giraffe browser: leaf ears with midribs, cream stripes and socks on rump and legs, a chestnut brush mane; the ossicones bud into fiddleheads (hook) and unfurl into a fern crown on the taller final. |
| Lumoris → Solmoris | climber | light → light/psychic | First Wilds | A slow loris: huge eyes in umber teardrop rings, grasping hands with finger seams, a soft cream ruff with a few sun-ray points (hook). Solmoris is a long-tailed langur with a two-layer sunburst ruff and orchid eyes. |
| Glacinip → Glaciclaw → Glaciwyrm | drake | dragon/ice ×3 | Fjord Isles | An indigo frost drake: horned skull, frost belly, a ridge of cyan hexagonal ice facets down spine and tail (hook). The pup has wing buds; Glaciclaw raises membrane wings with finger spars and a frosted trailing edge; Glaciwyrm rears a long neck with wings spread. |
| Thornash → Kilnthorn | saurian | fire → fire/terra | Starwell Desert | A thorny-devil lizard covered in conical spines with ember tips (hook), dark saddles and a false-head knob. Kilnthorn raises its chest, grows a frill of ember spines and cinder bands. |
| Forgling → Forgestrut → Forgemaul | theropod | metal → metal → metal/dragon | Iron Capital | A cassowary: charcoal hair-plumage, dagger toe claw, a bevelled brass casque that grows each stage (hook). The chick is striped; Forgestrut adds the blue neck, red wattles and a layered plumage mantle; Forgemaul charges with an anvil-horn casque and a plated tail. |
| Rimestilt → Rimeheron | wader | ice → ice/air | Terrace Highlands | A snow heron: S-neck, dark dagger bill and eye stripe, slate flight feathers; crest plumes whose tips are frozen into faceted ice (hook). Rimeheron adds breast plumes and three swept crescent back plumes. |
| Zingfish → Zingspear | avian | electric/water ×2 | Canopy Ruins | A kingfisher: big head, long dark dagger bill (hook), orange breast, cyan zigzag on the wing. Zingspear hovers head-down before a dive, wings raised, with a zigzag spark crest. |
| Prickstat → Prickstorm | round | electric ×2 | Terrace Highlands | A hedgehog in lemon spines that kink like sparks with cyan tips (hook); snout, ear and clawed paws peek out of the curled ball. Prickstorm half-uncurls on jointed hind legs with a crown of spark spines. |
| Whorlip → Venowhorl | shelled | poison/water ×2 | Tidewater Delta | A sea snail on an acid-green foot with drip papillae, eye stalks and a siphon; no face on the shell. Whorlip has a globe moon-snail shell with a spiral band (hook); Venowhorl a stepped cone shell and a barbed venom harpoon. |
| Sepiro → Sepiomind | tentacled | psychic/water ×2 | Fjord Isles | A cuttlefish: shield mantle with a rippled fin skirt and violet chromatophore rings (hook), arms with sucker strips, a club tentacle. Sepiomind has a long mantle with a large target ring and raises its front arms in display. |
| Blarecalf → Blarehorn | pinniped | water → water/normal | Fjord Isles | A slate-teal elephant seal with a wet-sheen streak and clawed flippers. The pup is round with a whiskered muzzle; the bull rears with a folded chest shield, scars, an open jaw and the hanging trunk-nose (hook). |
| Pebclaw → Pebtor | crustacean | rock/water ×2 | Tidewater Delta | A stone crab seen front-on: faceted granite carapace with speckles and barnacles, stalked eyes, jointed legs, one oversized black-tipped crusher claw (hook). Pebtor grows a reef of rock polygons behind the carapace. |
| Spindot → Spinorbit | arachnid | astra/bug ×2 | Starwell Desert | An orb-weaver: raised abdomen with a pale constellation of linked stars (hook), shoulder humps, banded jointed legs, fangs. Spinorbit rears its front legs, has four eyes and wears a tilted silk orbit ring with star beads. |
| Palipede → Shroudipede → Phantipede | myriapod | ghost/bug ×3 | First Wilds | A pale blind cave millipede of ring segments with teal glow pores (hook), jointed legs and a tail fraying into ghostly tongues; 6, 9 and 11 rings; Phantipede rears its front third into an arch. |
| Sereclaw → Sereblade | mantid | bug/dark ×2 | Canopy Ruins | A wine dead-leaf mantis: veined leaf shield on the thorax, triangular head, crescent raptorial forelegs with dark hooks (hook). Sereblade adds a hooded leaf crest and folded leaf wings, blades raised. |
| Whirrmoth → Tempestmoth | moth | air/bug ×2 | Sky Shelf | A hummingbird hawk-moth: furry thorax, banded abdomen, swept crescent forewings (hook), small orange hindwings, a fanned tail tuft. Tempestmoth is longer, wings swept further, proboscis uncoiled. |
| Sporestar → Sporegrove | fungus | terra/grass ×2 | First Wilds | An earthstar fungus: an ochre spore sac with a beaked pore standing on split star rays (hook) with a cream inner layer. Sporegrove has more, longer rays in a stride, moss tufts and a soil mound. |

**Type coverage.** All 19 types are a primary type of at least one family (electric twice: Zingfish and Prickstat); 19 of the 20 families have at least one dual-typed form (Prickstat's line is pure electric). **Regions:** Tidewater 3, Terrace 2, Starwell 2, Fjord 3, Canopy 4, Sky Shelf 2, Iron Capital 1, First Wilds 3.

## Honest judgment per family

Looked at in the contact sheet, the icons, the line-up and beside the MVP rows.

- **Good** (reads as the animal at every size, stages clearly distinct): Nocivet line, Lofthop, Glacinip line, Thornash line, Forgling line (after a revision), Zingfish, Prickstat line, Whorlip, Spindot line, Whirrmoth line, Fernokap line (after a texture pass).
- **Fair** (reads correctly, with a named weakness):
  - Driftloft: the gliding flap reads at card size; the 48 px silhouette is compact.
  - Thumpjaw: rebuilt once; now a rearing, tusked hippo, but still busy at 48 px and the hind paws are lumpy.
  - Lumoris and Solmoris: the eye rings and hands read as a loris; the psychic cue on Solmoris (orchid inner ruff) is small.
  - Rimestilt line: plume tips revised into frozen feather tips; legs are thicker than a heron's because of the 10-unit thickness floor.
  - Zingspear: the zigzag back stripe is mostly hidden by the raised wing.
  - Venowhorl: reads as a cone snail, but the shell looks somewhat like an auger; siphon and eye stalks cluster.
  - Sepiro line: the plainest of the batch; bar pupils stand in for the W pupil and can look sleepy; Sepiomind's arm display is slightly octopus-like.
  - Blarehorn: the trunk-nose works at card size but reads partly as a hood at icon size; the body wedge is plain.
  - Pebclaw line: structure good, legs stick-like; the two stages differ mainly by the crag and claw size (67% overlap).
  - Palipede line: the ghost tail reads more as a feather fan than smoke; antenna tips are a little cartoony.
  - Sereclaw line: walking legs stilt-like; the dark crescent cue is small at icon size.
- **Weak:** Sporestar and Sporegrove. They read as a sac on star rays, but this is still close to "a round body with a face on legs", the closest thing in the batch to an object with a face. The spore puff is not drawn (every drawn version read as an object). A redesign candidate if the reviewer agrees.

## Pilot A fixes (`pilot-a-fixes.png`)

- **Raggard → Pennantom** (brief v5): no rectangle. Raggard is a rearing ghost stoat whose *tail* is the pennant: it waves behind the body with the indigo stripe following the wave, a tattered hem and a forked end; body, belly, forepaws and a wisp below the hip stay visible. Pennantom adds a swept cloth mane with a stripe and two sky-blue streamers at the fork. Two earlier attempts (a cape over the whole body, then a rising tail) read as a blanket and as a bat wing and were dropped.
- **Hushfang** (Echolet brief v4): the elbows now sit just above the back and the membranes lie flat along it like a mantle; no tent or peak, a clear quadruped silhouette.
- **Sandsift, Duneloop, Starwinder** (brief v3): a row of keeled dorsal saddle scales (cream star scales on Starwinder), a lateral scale-row seam, a three-bead tail rattle, a viper jowl and a dark eye stripe; Starwinder's star dots are linked by a constellation line. A brow horn was tried and dropped (it read as a cat ear), and jaw scale seams were dropped (they read as teeth).
- **Narwee, Spirewhal** (brief v3): a deep-blue `extra` slot for narwhal mottling, flipper edges, a third throat groove and a blowhole crescent. A row of dorsal-ridge bumps was tried and dropped (it read as bubbles).
- **Platefist vs Glasstorm** (Zapsand brief v5): Glasstorm now stands on four pillar legs as a high-shouldered stone beast, with glass shards along the spine. Silhouette overlap with Platefist fell from 64% to 45% (ΔE unchanged at 14); Zapsand–Glasstorm stage overlap is 60%.

## Gates

- **Gate 0 (briefs):** every pilot B family has a brief (v1) with concept, two inspirations, type logic, shape cues for every stage's primary type, hook, anchors, anatomy per stage and look-alike watch. Names pass the name checker (length, syllables, distance, prefix, family morpheme, region first syllable, diminutive share, hashed name scan). The distance check against the MVP roster could not be run: the MVP name list is not in this repository.
- **Gate 1 (silhouette):** all 44 new forms and the fixed pilot A forms pass lint v3 with no errors; hooks add at least 2% of the 64 px silhouette; stage overlaps are at most 0.76 (Glaciclaw–Glaciwyrm). The blind check by a fresh session is for the separate reviewer.
- **Gate 2 (line-up):** heights are exact by class (size table unchanged); see `lineup.png`.
- **Gate 3 (type readability):** shape cues declared for every primary type; the 48 px detail test and render caps pass. The blind type quiz is for the separate reviewer.
- **Gate 4 (look-alike):** across all 74 forms of pilot A and B, no pair reaches overlap ≥ 0.80 with ΔE < 15. Closest pairs: Puffwick–Prickstorm 0.80 (ΔE 107), Brimbub–Prickstat 0.73 (ΔE 15.3; both round and yellow, a watch item), Curlguard–Puffwick 0.74. Franchise look-alike watch notes are in each brief.
- **Gate 5 (batch):** palette spread, plan share and same-plan look-alikes pass for the 32 families.

## Decisions taken in this track (minor)

1. **No `animate` family.** The plan is defined as "an object come alive", which conflicts with gate 4's object-with-a-face rule and the owner's notes. The 20th family uses `avian` (a kingfisher, distinct from Puffwick). Reversible: an animate family can be added later if the owner wants one.
2. **Names, regions, types and identity colours** were fixed up front in one allocation table, checked against the name rules and the palette-spread rule before drawing.
3. **Pebclaw is drawn front-on** like the crustacean yardstick, not facing right.
4. **Anatomy:** snails use `noLegs`; Venowhorl adds `stinger`; Sepiro line is `floating` with a swim idle; Driftloft has `wings` for its gliding flaps; Spindot drops the plan's default stinger; Forgemaul adds `tail`.
5. **Packed interior lines:** some group C forms draw several short seams as one open path. Counted per sub-path they still stay at or under 19 lines, within the cap of 24.
6. **Palettes** per family are in each brief.
7. **Pose test timeout** (`src/game/art/kindrel/pose.test.ts`) raised to 30 s: the test walks every form through every clip and took 5.1 s with 74 forms under the full suite.

## Known weak spots

- Sporestar line (see above); Thumpjaw and Blarehorn at icon size; Sepiro line plainness.
- The 10-unit thickness floor makes heron legs, spider legs and the moth proboscis heavier than the animals'.
- Dark bases (Nocivet line, Forgling line before its revision) lose interior detail; the Forgling base was lightened to #474B5C for this reason.
- Kiteray, Raydrake and Vaultmanta were not touched (not on the fix list), and remain among the plainer pilot A forms.
