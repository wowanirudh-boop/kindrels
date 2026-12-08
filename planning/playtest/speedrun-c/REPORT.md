# Speedrun C playtest report (INTERIM 2)

Runner c, first region Terrace (offered 2nd at the travel desk; taken). Build: origin/main e43980ef, `speed=8`. Text speed set to Instant in Options (only change). Keyboard + clicks only.

## 1. Route and progress timeline (approx. wall-clock from start)
- 0:00 Title -> New game -> look picker -> Start (needed a mouse click; see bugs).
- ~0:05 Prof. Ashdown intro, partner Brimbub (Fire/Poison) given without any starter choice shown to me.
- ~0:10 Practice catch with Theo (took 3 battles/10 min, see Core gameplay).
- ~0:30 Looking for the travel desk (lost ~8 min).
- ~0:40 Booked Terrace, walked west gate -> Barleygate -> east along road -> Stepvale (~0:50).
- Next goal shown: "Win the crest at Stepvale Hall."

## 2. Core gameplay (so far)
- Tutorial battle: Brimbub Lv5 vs Nutgrub Lv2. Tutorial says "weaken it, then Capture", but Cinder Flick (Strong) one-shots it -> "It fainted before you caught it" and you must redo. Capturing at full HP failed twice; capture at ~55% HP worked on 3rd orb. Six turns total for a tutorial.
- Move cards show type and Strong/Even tags, power, stamina cost. Good readable info.
- Enemy panel shows no numeric HP; player HP is numeric. Capture odds not shown anywhere.

## 3. Progression and navigation
- Travel desk hint "up the path, under the university" did not match the map: the desk is a counter on the plaza, behind the professor. ~8 min lost.
- Menu > Map is a list of 8 regions, not a map of where you are. No way to find the desk/gate from it.
- Every region reads "levels 1-40" at the desk, so no hint of order or difficulty.

## 4. UI and UX
- Initial Enter on the title screen did nothing until the canvas was clicked.
- Battle menu: after Enter-mashing through dialogue, focus lands on "Log", so extra Enters open a Battle log modal. Focus after Escape from a sub-panel is unpredictable (Switch, Capture).
- Disabled "Switch" is still focusable.
- Travel desk choice: Right + Enter did not select an option (no focus ring visible); a click worked.
- Walking is 1 key press per tile; no hold-to-run via scripted key presses (Shift is a hold).

## 5. Bugs (so far)
1. Travel desk choice list: after ArrowRight, Enter, no option selected and no focus ring visible. Click works.
2. Tutorial text ("weaken then capture") is contradicted by a one-shot kill; retry loop works but costs time.
3. Battle command focus defaults to Log after dialogue Enters.

## 6. Pacing and fun
- Intro dialogue is long (~45 Enter presses before the first free movement).

## 7. Top issues (partial)
1. Tutorial capture is hard to complete.
2. Travel desk location unclear.
3. Battle menu focus.

## Update at ~1h20m (interim 2)
- Reached Stepvale Hall. Pim (trainer 1: Ryefawn L6, Fieldbore L4) beaten on the 2nd try with Brimbub L6 + Nutgrub L4 (Brimbub fainted mid-fight, Nutgrub finished). First try lost (-120 marks).
- Trainer 2 (Dawnsprig L6 Grass/Water + 1 more) follows immediately with NO heal between fights; lost with a lone Nutgrub L6 (3 turns). A defeat sends you to the Barleygate rest house, 2 maps away from the hall (~4 min walk with Shift-run). Hall difficulty for a 2-Kindrel L6-7 team is a wall; needs grinding + catching first, and nothing tells you that.
- Area map (Menu > Map > shows a node graph with "You are here") is good, and was the first thing that told me Stepvale Hall hangs off Stepvale, not Barley Terraces. Menu "Map" line shows the current area name.
- Shop: Escape does not close the shop; Back/Done must be clicked. Quantity picker shows no focus ring; Enter on it did not buy. Clicking works.
- Battle focus bug confirmed: after enemy turn/dialogue, keyboard focus lands on "Log" or on the player's info panel; blind Enter spam opens the Battle log / Brimbub info modal and the fight stalls with no visible hint. My bot lost 10 minutes to this (three 40-turn stalls).
- NPCs block the only 2-wide road in Barleygate and Stepvale; no push/swap, so Shift-run stops dead on a wandering monk.
- Out of Field Orbs after the tutorial orb: wild battles show "Capture: Needs an orb" in grey; good message. Orbs 100 each / 5 for 500.
- Gleaner Tamo and Barley Farmer Gudrun give optional trainer fights in the grass: +120 marks each. Money is fine early (870 -> 990 after one hall win).

## Update at ~2h15m (interim 3)
- Still in Terrace, 0 halls won, 0 crests. Time sink: hall trainer 2 (Harvest Hand Ysa, 3 Kindrels L5-8) beat me twice with Brimbub L7-8 + Nutgrub L6-7 + Fenstilt L4-5. Each loss costs 120 marks and a ~4 min walk back from the Barleygate rest house, so a failed attempt costs about 6 min.
- Grinding needed before the first hall: yes, and the game never says so. The hall opens straight into two back-to-back trainers with no heal, at roughly +1-2 levels above anything you meet on the way.
- Wild Barley Terraces grass is not safe at L7-8: Cuspecter L7 (Metal/Ghost) and Draftkite L8 (Dragon/Burn) appear, and one wild Draftkite KO'd my lead. Good variety, but a wall for a first-region route.
- Capture works and is worth it: Fenstilt caught at ~50% HP on the first orb (4 turns total). Capture is the only way to get a third team member before the first hall.
- BUG (wrong text): forced-switch prompt after a faint reads "Send in a Kindrel for A." (placeholder letter instead of the Kindrel's name). Shot 13.
- BUG-ish: battle command focus after enemy turn is unreliable (see above), so Enter-only scripting stalls; mouse clicks on the tiles are reliable.
- A real player also meets: NPCs in the 2-wide road in Barleygate/Stepvale block you; a signboard sits directly in front of the hall door column so the natural "walk up" path is blocked and you must sidestep (lost ~1 min twice).
