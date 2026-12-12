# Seren on Master

12 December 2026. The owner asked for a challenging, winnable Master match without grinding or unfair advantages and authorized an artificial save.

Seren still leads with level 422 Oozebarrow and has level 420 Rheostorm as her finisher. Her six other partners are level 363. She keeps her team, stats, level scaling, AI, Calls and pivot strategy. Her Master plan now gives the opener room for Shard Scatter instead of requiring Hold Fast on four team members. Her team also stops learning attacks early. For example, Oozebarrow used to have Tectonic Crush, which it learns at 460. The other difficulties keep their original teams.

## Results

Each row gives player victories. Each save was loaded eight times, rotating the party so each member led once. XP and items never carried between trials.

| Player levels | Original, six saves | Revised, same six | Revised, six fresh saves |
| --- | ---: | ---: | ---: |
| 383–390 | 1/48 | 13/48 | 26/48 |
| 403–410 | 1/48 | 19/48 | 29/48 |

At the First Wilds band ceiling of 390, 11 of 12 teams had a winning order. At 410, all 12 did. In save 20261212 at 390, Elmbastion lost as lead while Orbcrescent won in 27 turns and Voltmorass won in 21. The two batches differed substantially. These are repeated trials of specific teams against the game AI, not independent human win rates.

## Reproduction

Run `node tools/balance/seren.mjs 390 12` and `node tools/balance/seren.mjs 410 12`. The first six seeds start at 20261212 and the fresh six at 20261218. Set `SEREN_SAVE` to an output path prefix to write the importable JSON saves. The original comparison used the trainer rules in 27958404.

The test uses the veteran start at seven completed regions, the Warden class, one region’s evolution point budget, eligible evolutions, automatic talents and moves from each form’s own learnset. It supplies levels, crests and the preceding tournament results, saves at the champion checkpoint and reloads through the campaign system. The registrar starts the actual match with the regular opponent and a tier-4 automated player. These trials establish wins without extra battles at the checkpoint. They do not measure the time to reach it or the difficulty of the preceding halls.

The trainer test checks the roster, levels, held items, move eligibility, starting points, items, Calls and unchanged lower difficulties. The AI fairness suite checks hidden information, independent randomness and decision order.
