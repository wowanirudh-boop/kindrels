# T23b share b (P05–P08): minor decisions

Track T23b, share b: the families whose production batch is P05, P06, P07 or P08. Each line gives a decision and its rationale.

## Concept repeats: which family is kept

Chosen by comparing the families' battle-size line-ups side by side (preview renders of every family in each repeat group).

- **Mantis-shrimp boxer: keep Lashrill (P08).** It has the most anatomical read (folded raptorial arms with heel clubs, segmented tail fan) and three distinct stage silhouettes (IoU 26–50%). Brawlkin (P01) is the next best. Krilljab (P07, in this share) is redesigned. Pugrill (P11) and Shockprawn (P13) belong to other shares.
- **Star-nosed mole: keep Chasmole (P02).** It has the clearest star-nose read, a dark coat and a bulldozer final stage. Holsnout (P06) and Loamsnout (P08), both in this share, are redesigned.
- **Walrus or tusked seal: keep Kragtusk (P07).** As a colossal legendary walrus with barnacle scars, it is the boldest single read. Jutpup (P06, in this share) is redesigned. Slushtusk, Tuskpup and Zastrusk belong to other shares.
- **Meerkat sentry: keep Heedkit (P06).** It has three stages with clearly different postures (IoU 39–59%) and a coiled-tail final stage. Guardkit (P05, in this share) is redesigned. Tickeen belongs to another share.
- **Mushroom with a face:** neither mushroom in this share is the best of its concept (Kizzcap and Hobcap are both on the weakest-20 list), so both get new animal concepts.

## Flat evolution lines

- I measured stage-to-stage silhouette IoU from the review tool's preview for all 67 multi-stage families in the share. Lines at or above about 68% for any pair, or named in the catalog review, were redrawn: Geypup, Gulpuff, Gillsprig, Hauntmite, Hazepod, Jetwisp, Hailcub, Hurlbur, Humdrom (Humspire branch), Logcub, Quarrox, Kryokit and Kirkskate. Lines between 60% and 67% were left as they are because of the timebox.

## Shared generated file

- `src/game/art/bake/manifest.generated.ts` is regenerated (`node tools/budget/manifest.mjs`), because a test fails when it is out of date after art changes. It is a generated file, so a merge conflict with another share resolves by running the script again.

## Renames and references

- **Holsnout → Jotquoll** (Jotquoll, Jotprowl, Jothowler; a star-spotted quoll). The Canopy region files referenced the old form ids (`content/regions/canopy/habitats/wild.ts`, `trainers/route.ts`, `trainers/halls.ts`), so the ids were substituted there one for one. This is the minimum change that keeps the build green; slot weights, levels and teams are unchanged.
- **Loamsnout keeps its name and ids** although the concept changed from a star-nosed mole to a pocket gopher. "Loam + snout" still fits a snout-first digger, and keeping the ids avoids touching Canopy region data.
- **Kizzcap → Kizzgrub** (Kizzgrub, Kizzbristle; an electric emperor-moth caterpillar, fungus plan → myriapod plan) and **Krilljab → Quilscut** (Quilscut, Quilgrip, Quilclinch; a wrestling king crab). A pistol shrimp was not used because Clackpip (P02) already is one.
- Brief and art provenance versions were raised to 2 for every redrawn family.
