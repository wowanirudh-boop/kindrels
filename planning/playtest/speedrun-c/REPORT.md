# Speedrun C playtest report (FINAL)

Runner c. First region: Terrace (the travel desk offered it second; taken). Build: origin/main e43980ef, `speed=8`, Chromium 1280x720, keyboard plus clicks only. Only option changed: text speed to Instant.

**Outcome: I did not get past the first hall in ~2h40m of play. Result: Terrace Highlands, 0 crests, 0 of 8 horizons, team Brimbub L9, Nutgrub L8, Fenstilt L6. No championship or High Council content was reached, so nothing is reported on it.** Roughly 55 min of that was fighting my own automation (see bugs 3, 5, 9); the game still makes the first hall a wall.

## 1. Route and progress timeline (approx. real time from start)
- 0:00 Title, New game, look picker, Start (needed a mouse click first).
- 0:05 Prof. intro. Partner Brimbub (Fire/Poison) given.
- 0:10 to 0:30 Tutorial battle; 3 attempts to complete the tutorial capture (see 2).
- 0:30 to 0:40 Looking for the travel desk (~8 min lost). Terrace booked.
- 0:50 Barleygate to Stepvale (road east). Goal shown: "Win the crest at Stepvale Hall."
- 1:05 Stepvale Hall, trainer 1 (Track Runner Pim, 2 Kindrels). Lost, then won on 2nd try.
- 1:15 Trainer 2 (Harvest Hand Ysa, 3 Kindrels L5-8, no heal in between). Lost with 2 Kindrels L6-7 (-120 marks, sent to the Barleygate rest house).
- 1:20 to 2:00 Shop (5 orbs 500), grass grinding, caught Fenstilt.
- 2:00 Lost to Ysa a 2nd time and a 3rd attempt never happened; grinding to L9/8/6 until the stop.
- 2:40 Stopped. Shots 01 to 15 in `shots/`.

## 2. Core gameplay
- Battle: readable and punchy, 3 to 8 turns per wild fight. The type tags (Strong / Even / Weak on each move card, e.g. "Strong" on Mandible Nip) and the "+3% vs Grass" XP-bar hint are clear and useful. It is a chore only when you must repeat a fight, because every action is ~4 presses (Fight, move, Enter, Enter).
- Move order puts status moves first. Fenstilt's default (first) move is Stare Down, a debuff; spamming "first move" gave -6 ATK and 0 damage. A new player who mashes Enter will do the same. The move card does say "Status" in the description bar.
- Tutorial: the text says to weaken then Capture, but Brimbub's Cinder Flick is "Strong" vs the Nutgrub and one-shots it, so you faint it and must retry. Capture at full HP failed twice; it worked at ~55% HP.
- Catching is worth it. Fenstilt was caught with the first orb at ~50% HP and a burn. It is the only way to have a 3rd team member before the first hall. Capture shows "Needs an orb" in grey when out of stock (good). No catch odds are shown anywhere.
- Levels and difficulty: the first hall is a wall. Two back-to-back trainers with no heal, and the second has 3 Kindrels at L5 to L8 vs my 2 starting Kindrels. Wild grass at L7-8 includes strong ones (Cuspecter L7 Metal/Ghost, Draftkite L8 Dragon/Burn; one KO'd my lead). Nothing tells you to grind or that a third team member is needed.
- Grinding: I estimate 20 to 30 more wild fights (L9/8/6 is still not enough), about 20 min, plus a ~6 min round trip per heal. I did not find a faster XP source.
- Money: fine. 120 marks per trainer, 870 marks after the first two. Orbs 100 each, 5 for 500; Salve 150. A loss costs 120 marks, so a failed hall attempt is -120 and ~6 min.
- Halls: unfair at first contact, for the reasons above. I cannot judge later halls.

## 3. Progression and navigation
- The "Next:" banner is good ("Win the crest at Stepvale Hall") and always visible. But there is a second line, "Story: head to Mistcloister", that points somewhere else and was never explained.
- Lost: travel desk ~8 min (hint "up the path, under the university" does not match the map; it is a counter beside the professor). Hall door ~2 min twice (a signboard sits in the walking column above the player, so walking straight up is blocked and you must sidestep). "Where is the barley grass" ~5 min (no signs; two stone-step ledges look climbable but are blocked).
- Menu > Map shows a node graph with "You are here" and dashed unexplored nodes. It is the best navigation aid; it is buried (Menu, Map). Region map (Regions button) is a list.
- All 8 regions say "levels 1-40" at the desk, so there is no order or difficulty hint.
- After a loss you wake at the Barleygate rest house, 2 maps from the hall (~4 min on foot). "The way back stays shut until this expedition is complete" appears every time you walk onto the left gate tile.

## 4. UI and UX
- Title: Enter did nothing until the canvas was clicked.
- Dialogue: Enter advances. Roughly 45 presses to the first free movement, and about 14 more for the first battle's setup.
- Battle menu: keyboard focus after dialogue is not on Fight; it lands on "Log" or on the player's info panel. Extra Enter then opens the Battle log or a Brimbub info modal and the fight silently stalls. Mouse clicks on tiles are reliable, keyboard is not.
- Shop: Escape does not close it (Back / Done by click only). The quantity picker ("1 for 100" / "5 for 500") shows no focus ring and Enter did not buy; a click did.
- Switch tile stays focusable but dashed when disabled ("No one to switch in"); fine. A fainted Kindrel's tile in the forced-switch list is dashed grey; good.
- Menu is clean: 8 big tiles, a summary card with marks, crests, horizons and "Next". Esc / Enter hints at the bottom. Good.
- Walking: 1 key press per tile; Shift-run is not mentioned in-game that I saw.
- NPCs in the 2-wide Barleygate/Stepvale roads block the way; there is no swap or push, and a run stops dead.
- Area-name banner and the battle log work. Number of presses: heal at the rest house = 10 to 12 Enters of dialogue (it repeats "Welcome to the rest house", then healed, then talk again if you press Enter once too many).

## 5. Bugs, with repro steps
1. Wrong text. After one of your Kindrels faints in a wild or trainer battle with a living partner, the prompt reads **"Send in a Kindrel for A."** instead of the fainted Kindrel's name. Repro: lose the lead to a wild Draftkite in Barley Terraces grass. Shot 13.
2. Travel desk choice list: ArrowRight then Enter does not choose (no focus ring); a click does.
3. Battle command focus after enemy turn / dialogue lands on Log or on the player panel (see 4). Repro: win a turn, press Enter 3 times blindly.
4. Shop does not close on Escape.
5. Title screen needs a canvas click before the keyboard works (headless Chromium; could be real).
6. Tutorial text vs a one-shot "Strong" move (see 2).
7. Healer re-triggers: pressing Enter once more at the end re-opens the healer dialogue ("Welcome to the rest house...").
8. Signboard in front of the Stepvale Hall door column blocks the approach; not a soft-lock, a sidestep fixes it.
9. Money display lagged once: after a hall loss the HUD showed 250 where I expected 130; I could not tell if the -120 was applied twice. Low confidence.

## 6. Pacing and fun
- Fun: the first wild fights, the first catch, the shop, the type hints, the area map. Visuals are charming; the sprites are readable at 1280x720.
- Dragged: the intro (~45 Enters), the tutorial retry, walking back after a defeat, and the grind needed before hall 1 (~35 min). The first hall is where a new player will stop.
- Nothing drags in a way that a hall-clear would not fix; I just never got there.

## 7. Top 15 issues, ranked by impact on a real player
1. First hall is a wall: two unhealed trainers back-to-back, the second with 3 Kindrels; no hint to grind or to catch a third Kindrel first.
2. A defeat costs 120 marks and ~4 min of walking, which makes retries slow.
3. Battle keyboard focus lands on Log/info panel; blind Enter stalls fights.
4. Status move listed first for some Kindrels (Stare Down on Fenstilt), so default play does nothing.
5. Tutorial capture contradicts the game: the "weaken it" text is easy to over-do with a Strong move; 3 attempts.
6. No guidance to the travel desk (~8 min lost for me).
7. "Send in a Kindrel for A." wrong text on forced switch.
8. Wild grass at L7-8 includes much stronger Kindrels (Cuspecter L7, Draftkite L8) in the first region.
9. Travel desk: all regions say "levels 1-40", so no difficulty order.
10. Shop: Escape does not close; quantity picker has no focus ring and Enter does not buy.
11. Signboard / NPCs block the narrow roads and hall approach.
12. Capture odds are never shown.
13. Second banner line "Story: head to Mistcloister" is unexplained and contradicts "Win the crest at Stepvale Hall".
14. Intro length / Enter count before first control (~45).
15. Map is two taps deep and the region view is a list, not a map; Shift-run is not taught.

Caveat: the grind bot (screenshot-pixel driven) stalled about 10 times; conclusions about difficulty come from 3 hall attempts plus wild fights, not from a clean clear.
