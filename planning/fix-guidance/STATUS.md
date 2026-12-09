# FIX-GUIDANCE status

Branch `claude/fix-guidance`, from `main` c9126585 with `claude/no-grind` (7466d005) merged for the recommended hall level (its function is reused, not copied).

Source: speedrun reports on `claude/speedrun-canopy`, `claude/speedrun-iron-capital`, `claude/speedrun-starwell`. Decisions: `planning/DECISIONS.md` (five FIX-GUIDANCE rows).

## Done
1. **Hall local-capture rule.** On entering a hall whose crest is not won, the lobby says the master's main type, the recommended level, "Only Kindrels caught in the <region> may battle the master: you have N.", and the juniors' rule ("The hall's other trainers will battle any of your Kindrels." — checked: junior battles are kind `trainer`, the whole party fights). When N is under the master's team size: a warning, how many local Kindrels wait in storage, and up to three areas to catch in (with a wild type strong against the master). The master's challenge repeats the rule and the warning after NO-GRIND's "Hall record:" line. Code: `src/game/campaign/hallGuidance.ts` (pure), `src/game/campaign/hallLobby.ts` (triggers, command, catch places). Tests: `tests/sim/campaign/hallGuidance.test.ts`, `tests/e2e/slice/guidance.spec.ts`.
2. **Readiness in "Next:".** The hall goal's detail starts "Ready? <Type> master; recommended level N. Eligible: n of m (catch more in the <region>)." Only the goal text changed (`src/game/story/goal.ts`, `goalData.ts`); FIX-PROGRESS's direction and distance code is untouched.
3. **Jargon.** `src/game/slice/glossary.ts`: EP, ST, CP, Call, settling in, capture chance, Run chance, lead; one line each, shown once per save at first use (battle notes in `src/game/battle/notes.ts`, EP as a toast), and Menu → Glossary.
4. **Party lead.** "Lead" chip on the first able Kindrel and a one-line note on the party screen; the lead is the first battle-start note.
5. **Class pick.** Choice buttons read "<Class>: <plain summary>"; the confirm page gives a jargon-free description; the offer explains Calls and CP before the choice (`src/game/slice/classOffer.ts`).
6. **Capture odds.** Labels are the band of the real formula's chance for that orb and foe, with the %: Low < 25%, Fair 25–54%, Good ≥ 55% (`src/game/battle/odds.ts`). The catch tutorial's highlight is the Move least likely to knock the foe out, and Capture is focused once the foe is at or under half HP. Sim over every region and first partner: `tests/sim/battle/odds.test.ts`.
7. **Run chance.** The Run button shows "N% to get away" (50% + 25% per failed try) or "Sure to get away: you look faster".

## Integrator follow-ups (speedrun-fjord, -tidewater, -first-wilds)
Done here:
- Loss lines after the master (fjord 5, tidewater 1): trainers on the roads and in the hall give far more XP than wild Kindrels; the types strong against the master's type; the local count when short-handed.
- Type warning (fjord 6): the lobby names the types strong against the master's type and those with no effect on it ("Normal moves have no effect on Ghost Kindrels.").
- Hall care (tidewater 2, first-wilds 2): the lobby says the steward heals after each junior win and the master's battle allows at most 2 items.
- Roster rule (first-wilds 1): count in the lobby and before the challenge; short-handed, "Challenge the master anyway?" (Challenge now / Not yet).

speedrun-terrace (done here):
- Side goal (1): a story step whose place the player already stands in reads "you are in <place>: talk to the people here" instead of "head to <place>".
- Settling (2): the "Settling in" first-use note shows the first time the Switch button is locked by it (after a faint too).
- Wake town (3): the hall lobby says "If you lose, you wake at the last mending house you visited. Visit the one in <town> first to wake up here." while the hall town's mending house is not the respawn point. Said in the lobby rather than on entering the town (towns are TOWNLIFE's); the rule itself is the owner's question.
- Evolution (4): the first crest of the game adds "Tip: evolving is the biggest jump in strength…" after the crest grade.

Belongs to other tracks (the reply to the integrator session could not be sent: it needs a trusted device):
- fjord 1, fjord 2, tidewater 3, tidewater 4, first-wilds 3: tracker path, direction, step count and "Right here" text (FIX-PROGRESS).
- fjord 3, the mid-road Hut mender is never signposted: TOWNLIFE-* or FIX-PROGRESS.
- fjord 4, evolution readiness: a toast already exists (`announceEvolvable`, present in 9e8795e5; 2.5 s), and the party card shows "Can evolve". A longer notice would be FIX-DIALOGUE's. Here: EP first-use note and Glossary entry.
- fjord 7, road trainers look like townsfolk: LEADERS-* or TOWNLIFE-*.

## Checks
- `npm run check`: everything passes except `tests/sim/no-grind/no-grind.test.ts` (below). A few slow sims (set-pieces, endgame facilities, champion8, budget) time out only while the e2e suite runs alongside; alone they pass.
- e2e, full suite on the final build: 532 passed, 224 skipped (the specs' own per-project skips), 0 failed, at desktop, phone portrait and phone landscape. This track's spec: `tests/e2e/slice/guidance.spec.ts` (hall lobby and challenge, Next readiness, capture and run odds, term notes, lead marker, glossary).
- Sims: `tests/sim/campaign/hallGuidance.test.ts`, `tests/sim/battle/odds.test.ts` (every region's practice catch, every first partner), `tests/sim/slice/glossary.test.ts`, class pick in `tests/sim/slice/class.test.ts`.

## Known issue (not this track's)
- `tests/sim/no-grind/no-grind.test.ts` "arrival-level check" fails on main + claude/no-grind (terrace-saltstair: 13 over the ace, limit 12). It fails without any of this track's changes: main's TOWNLIFE terrace changes moved the natural XP flow. Left for NO-GRIND or the integrator; not loosened here.

## Not done / limits
- The capture % uses the HP and stamina shares the screen shows (whole percents), so it can differ from the engine's exact odds by a fraction of a point.
- Foe Speed for the Run line is an estimate from the view; when the estimate is wrong, the line can say "Sure" where the engine rolls the chance, or the reverse. The wording says "you look faster" for that reason.
- The hall interior signs in Iron Capital still read only "<Name> Hall." (content owned by LEADERS-*); the lobby names the type itself.
