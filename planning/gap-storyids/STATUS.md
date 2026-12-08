# Track GAP-STORYIDS: status

Branch `claude/gap-storyids`, from `main`, with `claude/gap-champ` and `claude/gap-legends` merged in first. Both merged with no conflicts.

## The problem

Some story `battle` commands named trainer ids the game's trainer db did not hold. In the running game, `SliceGame.trainer` throws `unknown trainer`, and the scene and the game stop. A walk of every story script found **28 unresolved ids**: 20 named story trainers, plus the 8 regions' `*-championship-final` stand-ins. No rival-slot id was broken: all 5 rivals × 5 standard regions × 3 slots resolved.

## The new check

`tests/sim/story-runtime/storyTrainerIds.test.ts` has 17 tests. Every id is checked against `gameDb()`, which is now exported from `src/game/slice/game.ts`. It is the same db the `SliceGame` constructor builds, so the test and the game look ids up in one place.

1. **Story scenes.** Every scene of the assembled story data, with every nested branch. That covers chapter 0, the hub chapters, all 8 regions, the faction arcs, Pip's thread, the rival beats, chapter 9 and the epilogue.
2. **Story triggers.** Every trigger, as the world runs it (`gameStoryTriggers()`, after the game's transforms).
3. **Rival beats.** Every rival beat's marker, resolved with `withRivalTrainers` for all 5 standard regions × 3 slots. A second test resolves the slots that five saves' actual rival schedules fill.
4. **Championship scenes.** No trigger the world runs still holds a championship marker. Each region's championship trigger runs the registrar command exactly once, for its own region.
5. **Run-time championship ids.** For each of the 8 regions, the registrar plays a whole championship to `complete`: the bracket, the High Council and the final stage, including the champion and any rivals. Every battle id it builds goes through `SliceGame.trainer`, which throws as the game would. The advanced regions are opened with a generated save first.
6. **New trainers.**
   - They are in the db and in their region's pack.
   - Their teams field only catalog forms, at k 5–7 on every difficulty. The catalog is the one the plan builds, which the region tests also use.
   - Their AI and kit tiers match their role.
   - The two rivals are built as rival trainers.
7. **Leftover notes.** No `placeholder`, `TODO`, `stand-in` or `stands in for` line is left in `content/story` or `content/regions/*/story`.

Before the fixes, the same walk reported all 28 ids.

## Ids fixed

### Pointed at existing trainers

| Story id (before) | Now | Who |
|---|---|---|
| `terrace-continuum-acolyte` | `te-continuum-dena` | Continuum Acolyte Dena (band 250–270, fits the early scene) |
| `terrace-lead-acolyte` | `te-continuum-maren` | Lead Acolyte Maren Holt |
| `terrace-ness` | `te-continuum-ness` | Halvard Ness |
| `starwell-claim-foreman` | `starwell-claim-foreman-rusk` | Claim Foreman Rusk (350–380, the earlier of the two foremen) |
| `fjord-copperhold-guard` | `fjord-copperhold-brede` | Copperhold Shift Foreman Brede |
| `fjord-front-lieutenant` | `fjord-front-edda-krag` | Front Lieutenant Edda Krag |
| `fjord-hale` | `fjord-front-hale` | Tamsin Hale |
| `sky-shelf-lab-supervisor` | `sky-shelf-asc-gate-3` | Ascendancy "Lab supervisor" |
| `sky-shelf-strand` | `sky-shelf-asc-strand` | Dr Severin Strand |
| `iron-capital-stoll` | `ic-dominion-adjutant-stoll` | Mira Stoll |
| `iron-capital-kael` | `ic-dominion-marshal-kael` | Marshal Idris Kael |

### Created, story-only (no tile)

Each new trainer is in its region's `trainers/story.ts` and is exported from that region's `trainers/index.ts`, so the region pack picks it up.

| Id (kept as the story names it) | Trainer | Role / AI | Band (rel) · story pos | Team |
|---|---|---|---|---|
| `sky-shelf-cassia` | Cassia Reyne, Rival | rival / aggressor | 420–450 · 420 | signature team, 5 (career roster in play) |
| `sky-shelf-rig-boss` | Harrow, Rig boss (Ascendancy contractor) | factionAdmin / aggressor | 650–680 · 640 | umbersnout, pagofin, purlgob, pendusk, poxpuff |
| `iron-capital-kasimir` | Kasimir Volk, Rival | rival / strategist | 140–170 · 80 | signature team, 5 (career roster in play) |
| `iron-capital-depot-sergeant` | Sergeant Brandl, Depot sergeant (Dominion) | factionGrunt / strategist | 430–460 · 600 | scrapmutt, tizzfly, sablepinch, tenebrit |
| `iron-capital-depot-guard` | Private Oster, East depot guard (Dominion) | factionGrunt / strategist | 440–470 · 610 | logcub, scrapmutt, threnwhelp |
| `first-wilds-brae` | Steward Brae, Steward of the Order | story / defensive | 80–120 · 40 | tuffcub, oasthatch, logcub |
| `first-wilds-commander-vell` | Commander Vell (Iron Fleet), doubles | factionAdmin / strategist | 180–220 · 160 | rubbun, tuskpup, onyxcoil, charlug |
| `first-wilds-commander-hask` | Commander Hask (Iron Fleet), doubles | factionAdmin / strategist | 480–520 · 520 | wardnub, voltmite, zincoil, leadwart |
| `first-wilds-commander-orlo` | Commander Orlo (Iron Fleet), doubles | factionAdmin / strategist | 660–700 · 800 | wardnub, cymbolt, vanacurl, zincoil, leadwart |

- **AI tier and kit** come from the role and k when the battle is built, as for every trainer (GDD §20).
- **Rules.** There are no IVs or EVs. Teams are family templates; the stage follows story position.
- **Bands** fit between the trainers of the scenes before and after each battle.

### Championship stand-ins (8)

Removed:

- `tidewater-championship-final`
- `terrace-championship-final`
- `starwell-championship-final`
- `fjord-championship-final`
- `canopy-championship-final`
- `sky-shelf-championship-final`
- `iron-capital-championship-final`
- `first-wilds-championship-final`

**How the scene works now**

- In the content, each championship scene's battle names the marker `<region>-championship-registrar` (`championshipMarker`). That is the venue registrar's own id, and the battle kind is still `championship`.
- The story engine and every story sim play it as one battle, as before, so no story rule or sim changed.
- In the game, `src/game/story/championship.ts` (`withChampionshipRegistrar`, applied in `regionStoryTriggers`) replaces that battle with the registrar's `campaign.championship { region }` command. That command runs the real bracket, High Council and final stage (I6, CHAMP).
- The battle's win list (the herald's line) plays once the registrar's win has set `<region>-championship-complete`.

### Placeholder notes

The "Placeholder trainer ids" comment in all 8 region spines was rewritten. A grep for `placeholder`, `TODO` and `stand-in` in `content/story` and `content/regions/*/story` now finds nothing, and the sim checks this.

## E2E

`tests/e2e/story/story-trainer-ids.spec.ts`:

- It starts with `&chapter=7`, a generated save with six regions done, which enters the Iron Capital.
- The arrival plays and reaches Kasimir's rival battle (`iron-capital-kasimir`), which used to throw `unknown trainer`.
- It fights the battle to its end, then talks the arrival to its end (`iron-capital-arrived`), with no page or console errors.
- It passes on desktop and phone-portrait, about 38 s each.
- It uses the legendary spec's Rest/Strain-aware fight loop, because the shared `fightToEnd` stalls when no move has the stamina at late-story levels. The shared helper is unchanged.

These specs were re-run on desktop and pass:

- `campaign/championship.spec.ts`
- `story/*`
- `endgame/legendary.spec.ts`

## Decisions (minor; recorded in planning/DECISIONS.md)

1. **The championship scene keeps a battle against a marker**, which the game turns into the registrar.
   - Replacing the battle in the content broke about 90 story-engine sims. They read the championship flag as set by the scene.
   - Keeping the battle leaves the engine and those sims as they are.
   - A run left part way still marks the scene seen. The registrar at the venue resumes the run.
2. **Existing characters are reused; new characters are created.**
   - Where the trainers track already authored a character, the story battle points at that trainer. Winning it marks the trainer beaten, so the world NPC does not battle again.
   - Unnamed roles point at a faction trainer of the same title whose band fits.
   - The Iron Capital depot pair is new, not Sergeant Lenk. Lenk's band (170–200) belongs to the region's start, and this scene comes just before Stoll.
3. **Story-only trainers are left off the region lists that the placement tests require to stand on tiles**:
   - Sky Shelf's `SKY_SHELF_TRAINERS`;
   - First Wilds' `FIRST_WILDS_PLACED`.

   They are still exported, so the region pack and the db hold them. The rivals are also kept out of the catalog checks, as every rival trainer is.

## Not done / for the integrator

- **First Wilds story vs. trainer data.** The story's commanders (Vell, Hask, Orlo) and the trainer data's Iron Fleet commanders (Holt, Ferrow, Marr, placed at the origin tree) are different people. Both exist now. Merging them would be a story-direction call.
- **Doubles allies are not fielded.** The First Wilds commander battles are doubles with a rival `ally`. The world interpreter still ignores `ally`, so the player fights alone in doubles, as before.

## Checks

- `git fetch origin && git merge origin/main`: already up to date.
- `npm run check` exit 0: typecheck, lint, layers, purity, namescan and the full vitest run (265 files; 4195 passed, 1 expected fail, 14 skipped, all pre-existing).
