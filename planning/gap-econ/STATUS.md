# GAP-ECON status

Track ECON closes four gaps between the GDD and the game: selling finds, the in-battle item cap, move manuals during the campaign, and mastery training. Branch `claude/gap-econ`, based on `claude/integ-w28`.

## Done

### 1. Selling finds (GDD §19 v0.56)

- Every store's list now has **Sell finds** just before **Done**. "Every store" means every clerk who runs `shop`, the campus store included.
  - It lists the bag's sellable finds (minerals, catalysts, and fossils with no revival use), each shown as `Name ×n · N marks each` at the engine's `sellValue`.
  - Then the player picks a quantity (`1`, `5`, `All n`), then confirms (`Sell n X for N marks?` → Sell / Back).
  - The sale goes through the engine's `sell` (via `sellCapped`).
  - Key items, manuals, traversal items and shop goods never appear in the list.
- After each sale, the existing wallet toast text (`walletDeltaText`: "+70 marks") shows at once. The dialogue box carries on with "You sold 7 Raw Quartz."
- The Bag's detail pane has a new sell line: "Sells for N marks each at a store" or "Can’t be sold" (`.kr-bag__sell`, `data-sell`).
- **No-farming rule.** Dig spots refill every 400 steps, so selling would be an endless income, and GDD §19 says "money cannot be farmed". The rule is now enforced:
  - Stores pay at most `FIND_SALES_CAP_BY_K[k]` marks for finds while the completed-region count is k. The cap is counted in the flag `econ-finds-sold-k<k>`.
  - The allowance starts fresh in the next region.
  - A sale that would pass the cap is refused (`overAllowance`), never part-paid. The quantity choices are limited to what still fits.
  - The clerk explains when the allowance is spent.

### 2. In-battle item cap (GDD §17 v0.56, M1c)

The GDD text: "Unlimited in wild battles; at most 2 per battle in hall and championship battles; using an item takes the creature's action."

- The presets now cap only `hall`, `championship` and the `championship-endurance` variant (High Council and final stage).
- `trainer`, `rival`, `story`, `boss`, `facility` and the two story variants are unlimited, still bounded by the bag.
- An item still takes the action in every battle.
- Tests: `tests/sim/battles/features/formats.test.ts` covers the per-kind table, the cap in hall and championship, and a trainer battle with 5 uses where each use takes the action.

### 3. Move manuals during the campaign (GDD §14 v0.29)

- **Choice: rewards, not store stock.**
  - Owner answer M6 and GDD §19 v0.56 say shops sell "capture orbs, healing and held items", and `UNTRADED_KINDS` keeps manuals unbought and unsold. Putting manuals in store stock would contradict an approved rule.
  - §14's source list names trainers and championship rewards, so the hall masters hand manuals out.
- The rule: every third crest held comes with the next manual (crests 3, 6, …, 39 of the 47).
  - 13 manuals, in learn-tier order (II, II, III×5, IV×2, V×4).
  - Defined in `content/items/manual-rewards.ts`, with `manualsDueForCrests` in `src/engine/halls`.
- The Horizon Spire keeps its three manuals (Wildwood Rite, Radiant Mend, Canopy Beam) as endgame-only rewards. All 16 manuals are now obtainable.
- A beaten master also gives any due manual the bag lacks, so saves from before this change catch up.
- Manuals are taught from the Bag (the existing `teachFromManual`).

### 4. Mastery training (GDD §14 v0.32, `TRAINING_MAX_RANK`)

- A **Coach** stands in every mending house (51 of them; the interior generator puts the coach on tile 10, 7, and `T.mendingHouse` adds the trigger).
- The script command `campaign.train` runs this flow: pick a party Kindrel, pick a learned move below rank 2, pay the fee.
- The move rises exactly one rank (points set to that rank's threshold through `applyTraining`), never past `TRAINING_MAX_RANK` (2).
- **Cost:** 100 marks for rank 1 and 250 marks for rank 2 (`TRAINING_FEE_BY_RANK`).
- Engine: `src/engine/progression/library/training.ts` (`trainingFee`, `trainableMoves`, `trainMove`).

### 5. Economy gates

- The existing gates in `tests/sim/economy` pass unchanged; no gate was loosened.
- Normal play never reaches the find cap (each cap is at least the expected digs' value). Selling therefore leaves the income curve as it was.
- A farmer is capped at ≤ 10 % of a region's net (new test).

## The numbers

| k | Expected finds (40 digs) | Find cap | Region net | Cap / farmed net |
|---|---|---|---|---|
| 0 | 1,900 | 2,500 | 28,160 | 8.7 % |
| 1 | 1,900 | 3,500 | 41,240 | 8.2 % |
| 2 | 1,900 | 4,500 | 56,900 | 7.6 % |
| 3 | 1,900 | 5,500 | 75,140 | 7.0 % |
| 4 | 1,900 | 6,500 | 96,340 | 6.4 % |
| 5 | 2,321 | 7,500 | 113,421 | 6.3 % |
| 6 | 2,321 | 9,000 | 155,281 | 5.6 % |
| 7 | 2,321 | 9,000 | 165,251 | 5.2 % |
| 8 | 0 | 5,000 | 78,000 | 6.0 % |

"Farmed net" means the region's net with expected finds replaced by the full cap.

- **Training:** one move to rank 2 costs 350 marks. A full party's equipped moves (8 × 4) costs 11,200 marks, which is 40 % of k = 0's net (tested to stay under 50 %). Training is optional, so the kit gates don't count it.

## Tests added

- `tests/sim/economy/selling.test.ts`:
  - find caps against expected and farmed income;
  - an endless-dig farmer stays under the cap;
  - untraded kinds never sell;
  - manuals are never in shop stock;
  - all 16 manuals are obtainable and handed out in learn-tier order;
  - training fee bounds.
- `src/engine/progression/library/training.test.ts`: fees, one rank per drill, the cap at rank 2, battle points never lowered, refusals.
- `tests/sim/campaign/econ.test.ts`:
  - the store's sell path (list, quantities, confirm, toast, the sold-marks flag);
  - untraded items are never listed;
  - the allowance stops a sale;
  - a coach stands in every mending house;
  - a move trained to rank 2 for 100 + 250 marks.
- `tests/sim/battles/features/formats.test.ts`: the item-cap rule (updated).
- `tests/e2e/campaign/econ.spec.ts`, run on desktop, phone-portrait and phone-landscape:
  - **sell**: the Bag's sell line, then Sell finds → All 7 → confirm → "+70 marks" toast and the balance;
  - **train**: the coach drills a move from rank 0 to rank 1 for 100 marks;
  - **manual**: a beaten hall master at the third crest hands over Manual: Hold Fast, and the Bag's Manuals pocket shows it as "Can’t be sold".
  - This e2e replaces the brief's "buy-manual" check, because manuals are not sold (see ruling 2).
- Test hooks: `__kindrelsPlay.setFlag(name, value)` and `__kindrelsPlay.mastery(i)`.
- `tests/sim/story/story1.test.ts`: the shop's "Done" index moved one place (after "Sell finds").

## Deferred

- The Beastmaster's field perk ("training facilities give extra mastery progress") is not applied to the coach. That belongs to track CLASS.
- A coach session does not write the `trainingSession` accomplishment to the trainer ledger. That belongs to CLASS too.
- Combos are still created nowhere (`atFacility` is always false). The coach could host combo creation later; that is COMBOS' scope.
- No overworld pickups of manuals. Region map content belongs to the region tracks, so the crest rewards alone cover the campaign.
- The wallet watcher still shows the shop visit's net change once the dialogue closes, after the per-sale toast (the same as buying today).

## Integrator ruling needed

1. **Item cap scope.** GDD v0.56 names only hall and championship battles. I read that as: trainer, rival, story, boss and facility battles are uncapped. Is the facility (endgame streak) meant to be uncapped too, and should boss or rival battles count as "championship-like"?
2. **Manuals in shops.** The track brief allowed "store stock in later regions". Owner answer M6 and GDD §19 v0.56 limit shops to orbs, healing and held items. So I chose crest rewards and replaced the "buy-manual" e2e with an "earn-manual" e2e. If the owner wants manuals for sale, M6 needs amending first.
3. **No-farming rule for finds.** A per-region marks cap (`FIND_SALES_CAP_BY_K`) is my mechanism. The alternative is lowering refills (for example, a dig spot's finds sell only on its first dig). Please confirm the mechanism and values.
4. **Training cost and place.** The GDD gives none. I picked a coach in every mending house and 100 / 250 marks.
5. **Catalysts are sellable.** That is the existing engine rule (`FIND_KINDS` includes `catalyst`). Selling a catalyst gives up an evolution item for 60 marks. Should catalysts stay sellable?

## Checks

- `npm run check` passed: typecheck, lint, layers, purity, namescan, and 262 test files with 4,155 tests (1 expected fail, 14 skipped, as before).
- `tests/e2e/campaign/econ.spec.ts` passed on desktop, phone-portrait and phone-landscape (9 of 9).
- The existing specs that touch shops, mending houses and the Bag passed: 38 passed and 22 skipped by design (`world/tidewater`, `world/fast-travel`, `slice/fix3b`, `slice/fix2`, `screens/menu-w1`).
- `git merge origin/main` left the tree unchanged, because `main` adds only a merge commit whose content was already on the base.
