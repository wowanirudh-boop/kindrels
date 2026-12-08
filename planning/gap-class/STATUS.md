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

## v2 (integrator's list of 8 Dec)

Merged into the branch: `origin/claude/gap-econ` (88fbe18f), `origin/claude/gap-combos` (DONE ec550566), `origin/claude/gap-evo` (DONE 682e099c), and gap-champ's DONE commit 177cb939. Its later "v2" head is not DONE and was not merged. Conflicts were in imports, the Call list (all eight Calls now) and the world-systems setup; both sides were kept every time.

1. **`trainingSession` and the Beastmaster's training perk:** done (item 8 above).
2. **`comboCreated` and the Combat Specialist's perk.**
   - `comboCreated` is recorded, with the combo's tier, whenever an owned Kindrel's `combosCreated` history grows. This is the same watch as for evolutions, so the workshop needs no extra call.
   - Perk ("the combo facility unlocks one tier earlier"): with a Combat Specialist primary, the workshop lets the player create tier-3 (conditional and reactive) combos without the unlocking talent. `ComboContext.earlyTier` is read by `comboGate` and `comboStepLock`, and the menu's shell model sets it from the class.
   - The mastery-rank gates are not changed: a combo made with lower ranks could not be equipped, because equipping checks ranks and knows no class.
3. **Crafting / `itemCrafted`:** the GDD does not describe crafting. "Craft" appears nowhere in it. §18 lists the Artificer's focus (equipment, capture technology, catalysts, consumables) only as a class concept. Only the content's field-perk text says "crafts catalysts and capture orbs". Not built.
4. **`championshipPlacing`:** with gap-champ's rules (the DONE commit, and the v2 head checked too), no run ends with a top-three finish short of the title.
   - Regional: a loss or forfeit goes back to a checkpoint, and a run ends only at the title.
   - Global: `globalStandings` places the player first on completion.
   - So no placing can be recorded yet. The ledger kind is ready for when a rule ends a run at second or third.
5. **The Beastmaster's `extraTier4`:** the player designates one Kindrel (Menu → Trainer, Beastmaster only). Its tier-4 talent allowance is the default plus the class's count: 1 as primary, 1 as secondary (half of 1, rounded up). The talent screen's header, its node locks and `allocate` all read it.
   - The designation cannot move while the designated Kindrel owns more tier-4 nodes than the default; it must respec first.
   - Switching away from the Beastmaster leaves nodes already owned in place. A respec trims them, as before.
6. **Field perks.**
   - Warden (no field-hazard damage): the world has no field hazards (no hazard in `src/engine/world`, `src/game/world` or the region content; the one hit is a paint file), so there is nothing to apply.
   - Tactician ("scouting shows bracket opponents' last-used leads"): before each bracket battle the registrar adds "Scouting: they lead with <form>." This is the lead of the opponent's built team; NPC entrants have no match history, so their lead is their last-used lead.
   - Combat Specialist: item 2.
   - A field perk belongs to the primary class only.
7. **Knowledge** now uses a real seen-list: every Kindrel's lifetime record of forms met in battle (`history.formsMet`). 2 = caught before; 1 = met in battle by any owned Kindrel; 0 = new. This replaces the family stand-in. gap-evo's "seen in the wild" event has not landed on its DONE commit; when it does, it can feed the same check.

## v3 (owner decision v0.68, option A)

Crafting and field hazards are not added. The two field perks use systems that already exist, and the content text says what they do. Field perks belong to the primary class.

1. **Artificer** ("stores sell orbs 15% cheaper, and dig spots turn up catalysts more often").
   - Stores price every orb at 85% (rounded): a Field Orb costs 85 instead of 100. Stores sell no catalysts, so only orbs change. Orbs are not sellable finds, so they can't be resold at a profit, and GAP-ECON's per-region sale cap is untouched.
   - The Artificer's dig spots weigh catalysts 1.5 times as heavily (`classDigTable`, wired where the world reads the region's dig table). Dig spots still have their refill steps, and sales stay capped, so nothing can be farmed.
   - The world's fixed item pickups are placed items, not random finds, so they are unchanged.
2. **Warden** ("in battle, the team takes no damage from entry hazards or sandstorm").
   - The battle has hazards: shards and caltrops (entry hazards) and the sandstorm's chip damage. A new class effect, `hazardGuard`, skips all three for the guarded side.
   - The effect comes from the new optional `TrainerClassDef.fieldPerkEffects`. The launcher adds it to the primary class only, never to a secondary grant. NPC Wardens get it too: same rules for both sides.
3. **Content text** now matches the behaviour: `content/classes/artificer.ts`, `warden.ts`, and the class summaries in the Trainer panel and the class offer. The recipes file's comment says crafting was replaced.
4. **GDD:** §18 gains the v0.68 OWNER DECISION, and §28 a v0.68 row. No branch has used v0.65–v0.67 yet.
5. **`itemCrafted`:** kept as a ledger kind (removing it would break the contract and old saves), but nothing shows or earns it. The Artificer's mastery rule `itemCrafted` is replaced by `capture` (1 point: capture technology). The rank text never mentioned crafting.
6. **Tests:**
   - New `tests/sim/battles/hazardGuard.test.ts` (3 tests): primary versus secondary, entry hazards, sandstorm.
   - 3 more tests in `tests/sim/slice/class.test.ts`: the orb discount, including a real purchase and the no-resale check; the catalyst weight; and no class text naming crafting.

## Numbers

- **v3 checks:**
  - `npm run check` passes: 271 test files, 4198 tests.
  - classes, econ and battle browser specs: 75 of 75 on desktop, phone portrait and phone landscape.
- **v2 checks:**
  - `npm run check` passes: 270 test files, 4192 tests. `tests/sim/slice/class.test.ts` now has 21 tests.
  - classes, econ, championship and combos browser specs: 24 of 24 on desktop, phone portrait and phone landscape.
  - Desktop sweep of slice, screens, story, endgame, touch and campaign: 127 passed, 31 skipped, 0 failed.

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
- `trainingSession` and `comboCreated` are now recorded; `itemCrafted` waits for a crafting design (v2 item 3).
- `championshipPlacing` is never recorded: the player always goes on to the title (a bracket loss resets the bracket), so a top-three finish without the title never ends a run.
- NPC class use is unchanged (T10's kit tiers).

## Integrator ruling needed

1. **Where the class is chosen.** The GDD does not place it. Per the brief's fallback, the offer comes "from the University" right after the first partner. With STARTERS-CORE that happens in the region's first town after the welcome, not physically on campus. It is framed as a message from the University.
2. **Hidden habitats = underground habitats.** The GDD says "hidden habitat discovery". No habitat is marked hidden, so `HabitatDef.underground` stands in.
3. **New ledger kind `evolution`** (contract `ACCOMPLISHMENT_KINDS`, additive), weight 1 toward rank. GDD §19 lists "training and evolution" among the deeds.
4. **Capture numbers.** Naturalist +15% and Artificer +10%, half for a secondary class; capability is band top plus 5 levels per rank; knowledge uses the family as a stand-in for "seen", because no seen-list exists.
5. **Test starts and `&partner` starts skip the automatic offer** (flag `class-offer-later`; `&classOffer=1` brings it back). The menu still sets a class. Every existing browser check that starts with `&partner` or `&region` behaves as before.
7. **Combat Specialist's perk** read as "tier-3 combos without the unlocking talent" (v2 item 2). **Beastmaster designation** is chosen in Menu → Trainer and locked while it holds extra tier-4 nodes (v2 item 5). **Field perks belong to the primary class only.**
8. **Crafting** is not in the GDD, so the Artificer's "crafts catalysts and capture orbs" perk has no system to apply to. Owner question: should crafting be designed?
6. **Beastmaster coach bonus:** 25% of the way to the next rank per drill (half for a secondary class), with one `trainingSession` per visit.
