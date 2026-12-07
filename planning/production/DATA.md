# Family data recipe (phase 2 of P01–P16)

The generator `tools/family-data/` turns each family's `brief.ts` and its catalog slot (`content/catalog/plan.json`) into `content/families/<id>/data.ts`: one `defineFamily` pack (`FamilyData`) plus a `CATALOG_TEXT` constant with the catalog entries. The content registry already loads every `families/*/data.ts`.

## Steps
1. Merge `main` into your branch (no rebase) once the kit has landed.
2. Run it for your batch:
   `timeout 300 npm run family:data -- --batch planning/production/P05.md`
   It takes every family whose id starts with your reserved letters (pilot families excluded) and matches each one to the first free slot in your table whose stages, parents and types equal the brief's (type order ignored). It prints the mapping, the stats and the talent paths, validates, and writes and formats the files.
3. **Two slots with the same shape** (e.g. two water/grass three-stage lines): the first free slot is taken in family-id order. To choose, name it: `npm run family:data -- <family-id>@sw-x3-06 …`. One family can also be run on its own: `npm run family:data -- <family-id>`.
4. `--check` builds and validates without writing.
5. Hand-check the output (below), then `npm run check` and `npm run build`. A second run must leave `git status` clean.

## What it decides (and you check)
- **Stats:** totals inside the band for the line kind and stage (single 450–540, two-stage 320–380 / 480–540, three-stage 280–340 / 400–460 / 500–560, legendary 580–680), each evolution +60 or more. The spread follows the types, the anatomy and words in the concept (fast, armoured, huge, …). Check that a fast flier is fast and a shelled creature is sturdy; if not, add a clear word to the brief's concept or change `base` by hand, keeping the total.
- **Learnset:** the engine's `generatePlan` (own types, Normal and coverage types; tier windows; anatomy `requires`). If the catalog runs short, more coverage types are added and a note says so.
- **Evolutions:** EP 100 (stage 1→2 of a three-stage line), 160 (two-stage line or branch), 450 (stage 2→3). Branches: the first branch in the brief is open; each other branch needs a climate or weather that fits its type (expertise if two siblings would share one). Rewrite conditions by hand if the brief's `branchNote` asks for something better (never trade, friendship or time).
- **Talents:** element trees of the types, then role trees by the strongest stats; two family nodes (Grit, Focus) shared by all forms.
- **Teachable tags, capture resistance (30/50/65, single 55, legendary 90), XP yield, obtain** (`wild` for stage 1, `evolution` after, `legendary` for legendary slots), **habitats** (climates from the brief's habitat words), **catalog text** (concept for stage 1, the stage's change after, the lore for the final form). Read the catalog text: it is a first pass.

Hand edits to `data.ts` are overwritten by a rerun. Tuning that must last (a stat spread with the same total, talent paths, the conditions of an evolution edge, catalog text) goes in `tools/family-data/overrides.ts`, keyed by form id.
