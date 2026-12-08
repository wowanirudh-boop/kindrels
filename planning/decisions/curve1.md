# curve1 minor decisions

Minor decisions taken by track curve1 (the first region for a first-time player), each with its rationale. Major decisions go to the owner. Numbers: `planning/balance/curve1.md`.

1. **First leg eased at k = 0 on Casual and Normal** (trainers up to story position 200): AI tier at most 1, levels ×0.9. Rationale: the naive-player sim showed the tier-2 first-hall master as the main wall. Levels alone, even cut by 40%, did not fix it. Hard and Master stay as designed.
2. **Route trainers keep ×0.9, not ×0.8.** ×0.8 cut route losses a little, but the player earned less XP and won fewer first halls.
3. **A heal after each hall junior** ("The hall steward patches up your team"). Rationale: the second wall in the sim. This needs no world data edit; placing healers is left to the world track.
4. **Tidewater's first hall moved down the band** (master 190–200, juniors a step below, window 130–200). Rationale: the new-game region has only four route trainers to earn XP from before its hall.
5. **The travel desk shows each region's real start** (the first habitat's lowest wild level up to the first hall master's ace), not the whole band.
6. **Capture: ×1.3 odds at or below 25% HP**, and a missed throw states its odds plus a hint. This is a small reward for the advice the hint gives.
7. **XP unchanged.** Bench share 0.5 and an XP floor against weaker foes were tried in the sim; neither changed the first-hall results measurably.
8. **Money levers built but OFF** (`LOSS_FEE_CAP`, `WILD_WIN_MARKS`). Switching them on reverses parts of owner answer M6, so the owner or integrator decides.
9. **Naive-player check added to the harness** (section `naive`). It plays the integrator's script: first damaging move, catch under 40% HP, 2 wild battles per route trainer, about 10 minutes of grinding, 2 tries at the hall. Rationale: the old curve check put the player at the hall's level with a story-built team, so it missed what the playtests hit.
10. **First-leg team caps** (owner follow-up via the integrator): first-hall trainers field at most 3 Kindrels; route trainers field at most 2, and 1 up to story position 60. They are applied when the team is built, at k = 0 on Casual and Normal. The authored teams stay as written, so the 4–8 rule for masters (draft §3.5) holds for Hard, Master and later counts. Rationale: no content rewrite in five regions, and the cut is reversible in one place.
11. **What a cut team keeps:** the ace, then the hall's type (the game and harness pass the hall identity), then team order. Without a hall identity, the most common type is kept, with ties going to the type more non-ace members share. Rationale: keep type identities and the ace, as the brief requires.
12. **The harness's player is not cut** (`firstLegCut: false`). The difficulty curve models a player fielding eight; only NPCs are eased.
