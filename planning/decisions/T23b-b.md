# T23b share b (P05–P08): minor decisions

Track T23b, share b: the families whose production batch is P05, P06, P07 or P08. Each line gives a decision and its rationale.

## Concept repeats: which family is kept

Chosen by comparing the families' battle-size line-ups side by side (preview renders of every family in each repeat group).

- **Mantis-shrimp boxer:** this share first judged Lashrill (P08) the best version. The integrator later ruled for the whole catalog (from T23b-a) that Brawlkin (P01) keeps the concept, so Krilljab and Lashrill are both redesigned here.
- **Star-nosed mole: keep Chasmole (P02).** It has the clearest star-nose read, a dark coat and a bulldozer final stage. Holsnout (P06) and Loamsnout (P08), both in this share, are redesigned.
- **Walrus or tusked seal: keep Kragtusk (P07).** As a colossal legendary walrus with barnacle scars, it is the boldest single read. Jutpup (P06, in this share) is redesigned. Slushtusk, Tuskpup and Zastrusk belong to other shares.
- **Meerkat sentry: keep Heedkit (P06).** It has three stages with clearly different postures (IoU 39–59%) and a coiled-tail final stage. Guardkit (P05, in this share) is redesigned. Tickeen belongs to another share.
- **Mushroom with a face:** neither mushroom in this share is the best of its concept (Kizzcap and Hobcap are both on the weakest-20 list), so both get new animal concepts.

## Flat evolution lines

- I measured stage-to-stage silhouette IoU from the review tool's preview for all 67 multi-stage families in the share. Lines at or above about 68% for any pair, or named in the catalog review, were redrawn: Geypup, Gulpuff, Gillsprig, Hauntmite, Hazepod, Jetwisp, Hailcub, Hurlbur, Humdrom (Humspire branch), Logcub, Quarrox, Kryokit and Kirkskate. Lines between 60% and 67% were left as they are because of the timebox.

## Shared generated file

- `src/game/art/bake/manifest.generated.ts` is regenerated (`node tools/budget/manifest.mjs`), because a test fails when it is out of date after art changes. It is a generated file, so a merge conflict with another share resolves by running the script again.

## Renames and references

- **Holsnout → Jotquoll** (Jotquoll, Jotstalk, Jothowler; a star-spotted quoll). The Canopy region files referenced the old form ids (`content/regions/canopy/habitats/wild.ts`, `trainers/route.ts`, `trainers/halls.ts`), so the ids were substituted there one for one. This is the minimum change that keeps the build green; slot weights, levels and teams are unchanged.
- **Loamsnout keeps its name and ids** although the concept changed from a star-nosed mole to a pocket gopher. "Loam + snout" still fits a snout-first digger, and keeping the ids avoids touching Canopy region data.
- **Kizzcap → Kizzgrub** (Kizzgrub, Kizzbristle; an electric emperor-moth caterpillar, fungus plan → myriapod plan) and **Krilljab → Kipscut** (Kipscut, Kipgrip, Kipclinch; a wrestling king crab). A pistol shrimp was not used because Clackpip (P02) already is one.
- Brief and art provenance versions were raised to 2 for every redrawn family.
- **Second-round renames, forced by the name checker** (`tools/catalog-solver/names.test.ts`): Husknip → Jinxnip / Jinxstilt (it shared the first syllable "hus" with a Fjord name), Quilscut → Kipscut / Kipgrip / Kipclinch (it shared "quil" with Quillumen in the Fjord), and Jotprowl → Jotstalk (it was within 3 edits of Knotprowl).
- **Region references:** after main was merged, the old ids were replaced one for one in every `content/regions/*` file (138 references in 31 files). Weights, levels and teams are unchanged.
- **Wild-table climates checked against the new briefs:**
  - Gritfluff (sandgrouse) in dunes, canyon floor and tombs: fits.
  - Jamkit (frost beaver) on glaciers, frost lines, coasts and headwaters: fits.
  - Jotquoll (rock-den quoll) in mines, quarries, sinkholes and dunes: fits.
  - Loamsnout (pocket gopher) on turf banks, moors and meadows: fits. Its ice-cave and depot slots are loose, but a burrower is plausible there.
  - Kipscut (king crab) in kelp dives and sea caves: fits.
  - Kizzgrub (caterpillar) on a vent slope: acceptable.
  - Jinxnip (ghost crab) in a forest, cellars and dead-wood hollows is a weak climate fit for a beach crab. It is left as is: the slots were placed by ghost type in region data owned by the T24 tracks, so retuning them is their call.
- **Lashrill → Lunspur** (Lunspur, Lunbrute, Lunswell; a spur-winged swan that boxes with its wing spurs, mantid plan → avian plan), after the Brawlkin ruling. Its region references were replaced like the others. Its slots (reef, tideway, frost line, rock-pool strand) fit a waterbird.
- **Brief climates:** Jotquoll's habitats say "burrows" again (underground true), and Jinxnip adds "dead-wood hollows above the strand" (forest). The region slots placed under the old Holsnout and Hobcap briefs then keep passing the region climate tests; both are plausible for the new animals (ghost crabs do burrow above the strand line).
- **Rig frame fix:** interior vein lines on Jadebloom's wings and scale seams on Jamlodge's paddle tail reached past their fills, so their rig layers fell outside the frame (`bakery.test.ts`). The lines were pulled inside the outlines; the drawing is otherwise unchanged.
