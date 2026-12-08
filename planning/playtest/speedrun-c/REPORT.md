# Speedrun C playtest report (INTERIM 1)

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
