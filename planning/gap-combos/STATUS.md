# gap-combos: status

Track COMBOS (owner direction, 8 Dec 2026: close every gap between the GDD and the game before the next playtest). Closes GDD §15, v0.33, v0.56, v0.57, v0.59 and v0.60 in play. Branch `claude/gap-combos`; no pull request opened (per brief).

## What was done

| GDD rule | Before | Now |
|---|---|---|
| v0.33 progression: basic → custom → reactive/conditional → signature | `createCombo` / `availableBasicCombos` had no game caller; every Kindrel had `combos: []` | `engine/progression/combos/workshop.ts`: `comboCandidates` and `comboStepLock` per step, all gates still `comboGate`. Basic recipes are learned anywhere outside battle (both moves at mastery rank 1); custom (rank 3), reactive/conditional (rank 4 + a `comboReactive` talent) and signature (final form, rank 5, capstone, one at a time) at the workshop |
| v0.33 "player creates/names combo at facility" | Combos tab: "No combos learned yet." | The **coach** in every mending house (one NPC shared with track ECON's move training, merged from `origin/claude/gap-econ`; shared interior `content/_lib/services.ts`, trigger in `townsfolk.mendingHouse`) asks "Train moves / Build combos / Not now"; Build combos runs `slice.comboWorkshop` (workshop mode, `atFacility: true`): choose a Kindrel, its Combos tab opens in workshop mode: pick first move, second move, a trigger (reactive), then type a name |
| v0.56 slots: 4 moves + 2 combos, outside battle | Equip/unequip existed, nothing to equip | `ShellModel.createCombo` records `history.combosCreated` and equips into the first free of the 2 slots; only equipped combos enter battle (`toBattleKindrel`, unchanged) |
| v0.56 battle: one action, summed cost, higher priority, pairing limits, no back-to-back repeat | Engine and move menu supported it; never reachable | Reachable. The move menu shows the combo with its summed cost and priority; locked the next turn with the reason (tested in sim and e2e) |
| v0.59 Coordinate (2 CP) | Not among the player's Calls | Added `coordinate` to `PLAYER_CALLS` (one-line edit; CLASS adds its Calls separately). Doubles only; shown disabled with the reason in singles |
| NPC kits by tier (`KIT_UNLOCK`, v0.51 rule 2) | `predefinedCombos` / `customCombos` / `signatureCombos` unused | `engine/trainers/npcCombos.ts`, called from `buildNpcTeam`: kit ≥4 basic recipes of equipped moves; ≥6 one custom combo (strongest allowed pair); ≥7 a signature combo on a final form, else a conditional one (`foeStatus`). At most 2, equipped. The eased first leg fields none. The AI tiers already score combos from the view |
| v0.60 reactive refund | Already in the engine (T25b: an unfired reactive combo acts at end of turn at full price) | Re-tested at integration level; the workshop can create reactive combos |
| v0.57 per-battle combo cap, off by default | Engine option `comboCap`, no game switch | Options › "Combo cap: Off / 1 / 2 / 3 per battle" (`PlayPrefs.comboCap`, default 0 = off), applied to slice and endgame battles |

## Numbers

- `npm run check` (after merging `origin/main` and `origin/claude/gap-econ`): 263 test files, 4171 passed, 1 expected fail, 14 skipped.
- After the gap-econ merge: the combos, ECON (sell, train with the coach, manuals) and Tidewater e2e specs on all three projects: 19 passed, 2 skipped by their own project filters.
- New sim tests: `tests/sim/combos/gap-combos.test.ts`, 16 tests (progression ×4, model ×3, battle ×2, Coordinate, reactive refund, NPC kits ×4, workshop placement).
- New e2e: `tests/e2e/slice/combos.spec.ts` (talk to the coach, learn a basic combo, create and name a custom one, both equipped, use it in battle, locked next turn, Coordinate in a doubles trainer battle). Passes on desktop, phone-portrait and phone-landscape (about 1.1–1.5 min each).
- Related existing e2e re-run on all three projects after merging `origin/main` (combos, menu-w1, kindrel, slice-menu, slice play, fast-travel, tidewater, battle offer): 82 passed, 0 failed, 14 skipped by the specs' own project filters.
- Mastery to reach each step at equal level (1.5 points per use): basic ≈ 6 uses of each move, custom ≈ 24, reactive ≈ 38, signature ≈ 54.

## v2 (integrator follow-ups, 8 Dec 2026)

The integrator approved rulings 1–7 below (provisional) and asked for three follow-ups.

1. **Early recipes for the regional starters (v0.63).** Of the 24 regional first partners, 13 already reached a basic recipe from moves learned by level 12; 11 did not (Bullfry, Kelpcalf, Rubbun, Kolskink, Dunlurk, Zestink, Tuskpup, Hailcub, Cowlwhip, Urslow, Cogwhorl). Seven new recipes in `content/combos/basic.ts` (combo content only; learnsets unchanged), each a support move then an attack, mostly on the starter's own type: Riptide Spray (tide-pull + spray-shot), Dug-In Splatter (dig-in + mud-fling), Choking Prick (foul-mist + venom-prick), Granite Volley (granite-set + pebble-shot), Mocking Nip (sneer + sly-nip), Orbit Flick (orbit-shift + stardust-flick), Riveting Stare (stare-down + rivet-tap). Sim test: `tests/sim/combos/starter-recipes.test.ts` (each of the 24 at level 12, rank 1 on its moves, has a recipe).
2. **Combo mastery effect — provisional integrator ruling, mirroring GDD v0.32 for moves.** A combo earns `masteryPerUse(r)` per use (r = mean level of the foes its user faced / its level: 1 point at equal level, 1.5 at most, negligible against much weaker foes), replacing the flat 1 point. Ranks use the move table (8 / 20 / 36 / 56 / 80 points). Each rank lowers the combo's stamina cost by the stamina track's step, 4% (20% at rank 5), never below combat's floor (×0.8), applied to the summed cost before the holder's combo-cost passives. No power or accuracy bonus and no variants: stamina is the combo's main brake (v0.56), and the combo strength decision (v0.57/v0.60) kept power as is. `engine/progression/library/mastery.ts` (`comboMasteryPoints`, `comboMasteryCostMul`), `engine/battle/features/combos.ts`, `engine/progression/pipeline/applyBattle.ts`.
3. **Combos tab:** each learned combo shows mastery pips, its rank and the saving ("Mastery rank 2: costs 8% less stamina"); its listed cost includes the saving.

**v2 numbers** (after merging `origin/claude/integ-w29`, head "DONE integ-w29 fixes"): `npm run check` 264 test files, 4153 passed, 1 expected fail, 14 skipped (`tools/learnset-gen/catalog.test.ts` now pins 67 recipes: 60 + the 7 above). New sim tests: `starter-recipes.test.ts` (25) and combo mastery (3, plus a gain check in the battle test) in `gap-combos.test.ts` (19 in all). e2e on desktop, phone-portrait and phone-landscape (combos with the mastery row, ECON, Tidewater, Kindrel screen, menu, slice play): 81 passed, 0 failed, 12 skipped by the specs' own project filters.

## Deferred

- Combo mastery gives only the cost saving (see v2 item 2); a richer effect waits for a GDD number.
- Longer chains and cooperative combo creation (GDD: open).
- A dedicated workshop sprite/tile; the coach uses the generic townsfolk look.
- (Done in v2 for the 24 regional starters, which replace Brimbub, Dripseed and Puffwick under v0.63.)
- Balance: NPC combo kits change late-game NPC strength (kit ≥4: k ≥ 2 for hall masters on Normal, k = 0 for rivals and champions outside the first leg). No balance target test failed; the balance track should re-measure.

## Integrator rulings

Items 1–7 approved (provisional) by the integrator on 8 Dec 2026; v2 item 2 (combo mastery) is a provisional integrator ruling.

### Asked

1. **Where the facility is.** The GDD says "at facility" without naming one. Chosen: the mending house coach (also ECON's move trainer, at the integrator's suggestion) (closest to "a facility the player visits often"). Alternative: one workshop per region.
2. **Basic combos anywhere.** Read "early predefined basic combos" as needing no facility (the engine's gate already allowed it). Custom and later steps need the workshop.
3. **Auto-equip on creation.** A new combo goes into a free combo slot if there is one; with both slots full it waits in the library.
4. **NPC kits skip the mastery and talent gates**, like NPC talents, and the first leg fields no combos (the player cannot have one yet).
5. **NPC tier-3 combos are conditional (`foeStatus`), not reactive**, so the AI need not plan around arming; the reactive mode stays player-only for now.
6. **The workshop's trigger list** offers six fixed triggers (four reactive events, foe status, own HP below half); the engine accepts more.
7. **Combo cap choices** 1–3 per battle, off by default; a device preference (like the switch offer), not a save setting.
