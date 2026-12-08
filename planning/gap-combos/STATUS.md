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

## Deferred

- Combo mastery training (the PlayerCombo `masteryPts` grows by use in `applyBattle`) has no visible effect yet; no GDD number says what it does.
- Longer chains and cooperative combo creation (GDD: open).
- A dedicated workshop sprite/tile; the coach uses the generic townsfolk look.
- The starters' early learnsets: checked at levels 5, 12 and 20, Brimbub and Puffwick have no basic recipe at 5 or 12 (their first at 20); Dripseed has one at level 5. Recipes are content (`content/combos/basic.ts`); a content pass could give each starter an early recipe.
- Balance: NPC combo kits change late-game NPC strength (kit ≥4: k ≥ 2 for hall masters on Normal, k = 0 for rivals and champions outside the first leg). No balance target test failed; the balance track should re-measure.

## Integrator ruling needed

1. **Where the facility is.** The GDD says "at facility" without naming one. Chosen: the mending house coach (also ECON's move trainer, at the integrator's suggestion) (closest to "a facility the player visits often"). Alternative: one workshop per region.
2. **Basic combos anywhere.** Read "early predefined basic combos" as needing no facility (the engine's gate already allowed it). Custom and later steps need the workshop.
3. **Auto-equip on creation.** A new combo goes into a free combo slot if there is one; with both slots full it waits in the library.
4. **NPC kits skip the mastery and talent gates**, like NPC talents, and the first leg fields no combos (the player cannot have one yet).
5. **NPC tier-3 combos are conditional (`foeStatus`), not reactive**, so the AI need not plan around arming; the reactive mode stays player-only for now.
6. **The workshop's trigger list** offers six fixed triggers (four reactive events, foe status, own HP below half); the engine accepts more.
7. **Combo cap choices** 1–3 per battle, off by default; a device preference (like the switch offer), not a save setting.
