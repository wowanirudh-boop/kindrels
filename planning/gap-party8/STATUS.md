# gap-party8: the playable party holds eight (R10)

Base: `claude/integ-w28` at 828aa709. Branch `claude/gap-party8`. Owner direction (8 Dec 2026): the party size is eight (GDD §17, R10), replacing the 6-slot stand-in.

## What was done

| Area | Change | Test |
|---|---|---|
| Party size | `PARTY_MAX` 6 → 8 (`src/game/slice/slices.ts`). Every use follows the constant: `setParty` keeps the first eight; a catch goes to the party while it holds fewer than eight, then to storage (`game.ts`); endgame gifts the same (`endgame/battles.ts addToCollection`); the shell's Team, Storage and swap pickers get `partySize: PARTY_MAX` (`shellScreens.ts`); the late-save tool fills eight (`endgame/lateSave.ts`). | `tests/sim/slice/party8.test.ts` (8 tests) |
| Saves | The `party` slice stays at version 1 with no migration. The validator was "≤ PARTY_MAX" and so now accepts 1–8 and refuses a ninth. A six-member save is valid as it is and loads unchanged. | the same file: six- and eight-member saves round-trip through save and load; validator accepts 1, 6, 7 and 8 and refuses 9 |
| Battle HUD | The team pips were already drawn from the roster length; with eight they read "Team 8/8" with eight pips. | e2e `slice/party8.spec.ts` |
| Party pickers in battle | **Layout fix.** With eight, the replacement picker after a faint ran below the screen on desktop (1280×720: the 7th and 8th cards were cut off), and the Switch list overflowed the right edge in phone landscape at 150 % text. The three party pickers (the Switch list, the replacement after a faint, the switch offer's picker) now mark the frame `data-picker`. Their cards are one line (name, level, HP), in rows: auto-fill columns of at least 190 dp on desktop, and 4 columns in phone landscape instead of the one sideways-scrolling row. Where the rows still overflow the command area (phone landscape), `BattleHud.fitCommands` raises the panel, its top row and the commands by exactly the overflow, at most half the space above the panel, and puts them back for every other mode. Portrait is unchanged (it already fit). | e2e `slice/party8.spec.ts`: the Switch list's 7 options and Back are wholly inside the viewport, at 100 % and at 150 % text; the replacement picker's 8 cards likewise; on desktop, phone portrait and phone landscape |
| Hall and championship rosters | `HALL_PARTY_MAX` was already 8. With an eight-member party the hall party can now be filled (eligibility rules unchanged). A party of eight battles with all eight. | `party8.test.ts` ("a party of eight battles with all eight", `HALL_PARTY_MAX === PARTY_MAX`) |
| Bench XP (v0.12) | No code change. Each benched member takes `BENCH_XP_SHARE` (0.3) of its own reward, not a share split among the bench, so all seven benched members of an eight-member party earn it. Storage earns none. This matches the v0.12 text ("other creatures in the eight-member party receive a smaller share; stored creatures receive no XP"). See the ruling list below. | `party8.test.ts`: one active member gets full XP, each of the seven benched members the bench share, with no EP |
| E2E | `screens/menu-w1.spec.ts:69` asserted six team slots and now asserts eight. New `slice/party8.spec.ts` (4 tests × 3 projects): a party of seven catches an eighth in a real battle, which joins the party, and the next catch goes to storage ("Your party is full, so it went to storage."); the HUD pips and the Switch list fit; the Team screen shows 8 slots, all filled; a stored Kindrel swaps with one of a full party of eight (the picker offers all eight); the replacement picker fits; the Switch list fits at 150 % text. | |
| Comments | Stale "six" comments in `game.ts` and `endgame/lateSave.ts`. | |

Not changed, because the GDD does not ask for it: the new-game start (the partner only), the test starts (`TEST_PARTY_SIZE = 3`), NPC team sizes (§17: "ordinary NPCs may have fewer than eight"), the placeholder staff team (`PLACEHOLDER_STAFF_TEAM = 6`, CHAMP's area), the balance tool's `STAFF_TEAM_SIZE = 6` and the screens fixture's six-member expedition preset (`ui/screens/entry.ts`, a fixture). The balance tool already fielded eight for the player (`PLAYER_TEAM_SIZE = 8`).

## Numbers: party of 6 against party of 8

**Method.** The game's real battles, played by the greedy agent (`simulate`, as `tests/sim/campaign/campaign.test.ts` does). New game (seeds 1000–1009), Tidewater booked, the partner chosen, then the party replaced by 6 or 8 final-stage Tidewater forms (a seed-rotated slice of the region's forms), all at one level: the top of the band (as the campaign acceptance sim does) or the middle. Each of the six halls is fought **once** (a lost hall is then granted, so the championship can be reached), then the championship runs through the registrar with the same party, capped at 14 battles per run. Normal difficulty, k = 0. The two party sizes use the same seeds, and the first six members are identical. The script is `planning/gap-party8/party8-rates.test.ts.txt` (copy it to `tests/sim/campaign/` and run it with `P8_SIZE`, `P8_POS`, `P8_SEEDS`; it is not in CI).

| Party level | Party | First hall, win per attempt | All six halls, win per attempt | Championship battles won | Championships completed |
|---|---:|---:|---:|---:|---:|
| Band top (pos 1000) | 6 | 10/10 (100 %) | 60/60 (100 %) | 113/122 (92.6 %) | 8/10 |
| Band top (pos 1000) | 8 | 10/10 (100 %) | 60/60 (100 %) | 113/115 (98.3 %) | 9/10 |
| Band middle (pos 500) | 6 | 10/10 (100 %) | 40/60 (66.7 %) | 84/140 (60.0 %) | 0/10 |
| Band middle (pos 500) | 8 | 10/10 (100 %) | 44/60 (73.3 %) | 111/138 (80.4 %) | 1/10 |

Confidence: **medium**. Ten seeds per cell is small. The 95 % intervals are about ±8 points on the championship battle rates (n ≈ 115–140) and ±11 on the all-halls rates (n = 60), so the band-middle championship difference (+20 points) is clear, while the halls (+7) and band-top (+6) differences are within noise. The first hall is not discriminating at these levels (100 % either way). These parties are a test setup (finals at fixed levels), not a modelled player.

**Reading.** Two more members help most where the player is under-levelled, in the long multi-battle stages (the championship heals between battles, but each battle is won by attrition across the roster). This is expected and **no test gate failed**, so nothing was retuned (as instructed).

Other sims. `npm test` (the whole Vitest suite, including `tests/sim/campaign`, `tests/sim/balance` and the competition sims) passes with `PARTY_MAX = 8`: 259 files, 4135 tests passed, 1 expected fail, 14 skipped. Those 14 skips were already on the base and none is new. The balance harness (`tools/balance`) does not read `PARTY_MAX` (the player already fields `PLAYER_TEAM_SIZE = 8` there), so its tables are unaffected by this change and were not regenerated.

## Checks

- `npm run typecheck`, `biome check`, `layers`, `purity`, `namescan`: pass. `biome` reports one info-level note in `tools/art-review/bakehash.mjs`. It is on the base and not an error.
- After `git merge origin/main` (one merge commit, no file changes): `npm run check` exit 0, with Vitest at 260 files, 4143 passed, 1 expected fail and 14 skipped (all on the base).
- e2e on desktop, phone-portrait and phone-landscape (`npm run build:e2e`, then `playwright test --trace off`): `battle/*`, `slice/*` (including the new `party8.spec.ts`), `screens/menu-w1`, `screens/slice-menu` and `saves` gave **143 passed, 0 failed**. The 46 skipped are those specs' own per-project `test.skip` conditions, and none is new. `endgame/*` and `screens/championship` gave 15 passed, 0 failed, 9 skipped (per-project). No timeout or fps gate was changed.
- `battle/offer.spec.ts` rewrites switch-k's review screenshots under `planning/switch-k/` when it runs. I restored them and did not commit them.

## Deferred

- The GDD's own text and the design docs are DOCFIX's. I found no planning doc that still says the party is six.
- Championship roster registration (§17 "up to eight selected roster members") and presets are CHAMP's and the team-presets work. The loop keeps no presets (`presets: false`).
- Placeholder staff team sizes (6) are left for CHAMP or ENDGAME.

## Integrator ruling needed

1. **Bench XP total grows with the party.** Each benched member takes 30 % of its own reward. With 8, one battle hands out 1 + 7 × 0.3 = 3.1 rewards' worth of XP, against 2.5 with 6. I kept the per-member reading, the closest to v0.12's text ("other creatures … receive a smaller share"). Whether the bench share should shrink with bench size is open (v0.12 leaves "exact share percentages" open).
2. **Downgrade.** The party slice keeps version 1, so a save with 7 or 8 members is refused by an older build's validator ("≤ 6"). Upgrades are fine. I did not bump the version, because a bump would force a no-op migration on every save, and older builds are not shipped. Please confirm.
3. **Lifted command panel in phone landscape.** While a party picker is open, the panel rises over the lower part of the field (by the overflow only, at most half of the space above it). This is a small UI-layout decision recorded here, for ui-ux to confirm. The alternative (a sideways-scrolling row) hides members off-screen.
4. **Test starts keep a party of three** (`TEST_PARTY_SIZE`), and NPC sizes are unchanged. The GDD sets no number for either.
