# GAP-CLASS status

Track CLASS closes the gap between GDD §18 (v0.36, v0.38, v0.51, v0.56), §19 (v0.37), §22 (v0.40) and the playable game. Branch `claude/gap-class`.

## Done

1. **Choosing a primary class.** Once the player has a Kindrel and no class, a University message ("Atlas Project") asks them to register one of the six classes. Each class shows a one-line summary and its enhanced Calls before the player confirms. The player can look at a class, go back, and pick another. There is no skip: every trainer has a class. The offer is queued behind whatever script gave the partner, so nothing runs in between. With STARTERS-CORE merged, that script is the regional welcome (`src/game/slice/classOffer.ts`, `play.ts`).
2. **Menu → Trainer** (`src/game/slice/trainerPanel.ts`) shows the trainer rank and the points to the next rank, the primary class with each class's mastery level, and the secondary class. The player changes classes here outside battle. Changes are refused while the menu is busy and inside a championship endurance stage once it has started (`classSwitchAllowed`). The menu's player card shows the rank and the class.
3. **Classes in battle.** The player side carries `classId` and, from rank 3, the secondary grant. The launcher turns these into `trainerClass` and `secondaryClass`, so passives, Call changes and CP costs apply. The endgame battles do the same. In the battle Call list, each Call the class enhances has a "Class" tag. The Call list now shows the CP cost the class sets: before this change it always showed the catalog cost, so the Artificer's 1-CP Disrupt read as 2 CP and was wrongly disabled at 1 CP.
4. **Accomplishments** (`src/game/slice/accomplish.ts`, `SliceGame.recordAccomplishment`). All are recorded with the active primary class.
   - Hall master win: `hallWin`, with the battle's facts (withdraws, rallies, braces, disrupts, recovers, combos, fainted).
   - Any other first win over a trainer: `battleWin`.
   - A win over a team whose best level is higher than the player's: also `upsetWin`.
   - Every capture: `capture`, with `first` and `hiddenHabitat`.
   - The first wild encounter in an underground habitat: `habitatDiscovered` (once per habitat, by flag).
   - Each evolution of an owned Kindrel: `evolution`, a new ledger kind with rank weight 1. The Beastmaster earns 2 mastery points per evolution.
   - A regional championship title, and the world title (once): `championshipTitle`.
   - Beaten trainers stay beaten, so no deed repeats.
5. **Secondary class at rank 3.** The player picks a class other than the primary and one of its enhanced Calls. That class's passive applies at half strength, along with that one Call's changes.
6. **The player's Calls** are now Analyse, Focus, Rally, Withdraw, Brace, Disrupt and Recover (an additive edit to `PLAYER_CALLS`; Coordinate is left to COMBOS).
7. **Capture odds** (`SliceGame.captureTrainer`):
   - Class bonus: Naturalist +0.15, Artificer +0.10; a secondary class adds half of its bonus.
   - Capability: the current band's top level plus 5 levels for each rank above 1. With no band, for example in the endgame hub, the old 1000 applies.
   - Knowledge: 2 if the player has caught the form before, 1 if they own any Kindrel of its family, else 0.

8. **Mending house coach (integrator's addition, built on GAP-ECON, `origin/claude/gap-econ` merged).**
   - The Beastmaster's field perk ("training facilities give extra mastery progress"): each coach drill also adds 25% of the points between the move's new rank and the next. The bonus never reaches the next rank, so training still stops at rank 2 and only battle use goes past it. A Beastmaster secondary class gives half (12.5%). Example: a drill to rank 2 leaves 24 points instead of 20.
   - A coach visit with at least one drill writes one `trainingSession` to the ledger, with `{ drills: n }` and the active class. It is one entry per visit, not per drill, so the Beastmaster's mastery point cannot be repeated cheaply. A visit with no drill writes nothing.

## Numbers

- Rank thresholds are unchanged: 0/25/60/110/… A region's 6 halls and its title give 30 points, so a cleared region reaches rank 2. Underground habitats (about 2–4 per region), evolutions and upsets add a little more. Rank 3, which opens the secondary class, therefore comes during the second region, at about its second or third hall, or after the second title without those extras.
- Tests, after merging `origin/claude/starters-core` (DONE merge d62db33f) and `origin/main`:
  - `npm run check` passes: 263 test files, 4125 tests.
  - New sim file `tests/sim/slice/class.test.ts` (16 tests) covers the Calls in battle, the offer, the class lock, battle classes and CP costs, the secondary class at rank 3, capture factors, real battles for capture, hidden habitat, route, hall and evolution, the championship title through the registrar, battle facts, and the coach (Beastmaster bonus and `trainingSession`).
  - New e2e file `tests/e2e/slice/classes.spec.ts` (2 tests) passes on desktop, phone portrait and phone landscape (6 of 6). It covers choosing a class, seeing the enhanced Call marked in battle, ranking up, and unlocking a secondary class.
  - Wider e2e on desktop:
    - Before the merges, 176 specs across slice, story, world, touch, screens, endgame, campaign, saves and smoke: 143 passed, 31 skipped, 2 failed. The endgame hub failure was caused by this track and is fixed: generated late saves now skip the offer. The other failure is the next item.
    - After the merges, slice, endgame, story and touch: 37 of 37 passed.
  - `world.spec.ts` "frame rate on the 120 × 120 area" fails in this container at 51–53 fps against a gate of 58. The base commit 828aa709, built and run the same way, also fails at 53 fps. The test uses `?scene=world-fixture`, which loads none of this track's code. CI does not assert the frame rate itself (only with `KINDRELS_STRICT_FPS`). The gate was not changed.

## Deferred

- `comboCreated`, `itemCrafted` and `trainingSession` are never recorded: the game has no combo creation (COMBOS), crafting or training facility yet.
- `trainingSession` is now recorded (by the coach); `comboCreated` and `itemCrafted` are still not.
- `championshipPlacing` is never recorded: the player always goes on to the title (a bracket loss resets the bracket), so a top-three finish without the title never ends a run.
- The Beastmaster's `extraTier4` passive acts on talents outside battle; the talent screens do not read the class yet.
- The class field perks (Warden hazard immunity, Combat Specialist combo-facility tier, scouting) have no matching game systems yet.
- The secondary list offers Combat Specialist · Coordinate, which has no effect until COMBOS adds Coordinate to the player's Calls.
- NPC class use is unchanged (T10's kit tiers).

## Integrator ruling needed

1. **Where the class is chosen.** The GDD does not place it. Per the brief's fallback, the offer comes "from the University" right after the first partner. With STARTERS-CORE that happens in the region's first town after the welcome, not physically on campus. It is framed as a message from the University.
2. **Hidden habitats = underground habitats.** The GDD says "hidden habitat discovery". No habitat is marked hidden, so `HabitatDef.underground` stands in.
3. **New ledger kind `evolution`** (contract `ACCOMPLISHMENT_KINDS`, additive), weight 1 toward rank. GDD §19 lists "training and evolution" among the deeds.
4. **Capture numbers.** Naturalist +15% and Artificer +10%, half for a secondary class; capability is band top plus 5 levels per rank; knowledge uses the family as a stand-in for "seen", because no seen-list exists.
5. **Test starts and `&partner` starts skip the automatic offer** (flag `class-offer-later`; `&classOffer=1` brings it back). The menu still sets a class. Every existing browser check that starts with `&partner` or `&region` behaves as before.
6. **Beastmaster coach bonus:** 25% of the way to the next rank per drill (half for a secondary class), with one `trainingSession` per visit.
