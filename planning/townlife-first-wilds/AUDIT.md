# TOWNLIFE First Wilds: audit (2026-12-08)

Base: `main` at 9e8795e. Scope: `content/regions/first-wilds/` (6 towns, 8 routes, 3 landmarks,
3 caverns, 5 halls, 12 service interiors). Each finding names the files that show it. Verdict:
**real**, **partly real** or **not real here**.

## 1. Most towns have the same layout: real (3 of 6 towns are one template, a fourth shares its frame)

- `reedmouth.area.ts` and `rootgather.area.ts` are the same map in two palettes:
  - hall block 13 wide at x 16–28, y 2–6, door at (22, 6) in both;
  - a 7 × 4 house at (4, 6)–(10, 9) and a 7 × 4 house at (34, 7)–(40, 10) in both;
  - a full-width east–west road on rows 15–17, a short north spur at x 21–23 rows 8–11, and a
    plaza that starts at column 17/18 on row 12;
  - services stamped on row 11 (Reedmouth x 28 and 36, Rootgather x 10 and 29), the hall watcher
    at (25/26, 10), the keeper at (19, 15), the town sign at (4, 14), the spawn at (2, 16), and
    the town trainer at (22, 18) facing down.
- `emberroot.area.ts` uses the same frame: hall block 13 wide on the north side (x 18–30), the
  full-width road on rows 15–17, a 11-wide plaza in the centre (x 19–29), houses in the four
  corners, the town sign at (4, 14), the trainer at (24, 19) facing down.
- `stonecircle.area.ts` has the same full-width road on rows 15–17 and the centre plaza, with a
  north–south road added (x 22–24). Its standing stones are scattered single tiles, not a circle,
  so its namesake does not read as a landmark.
- `wayhearth.area.ts` (road along the top third, the hot spring) and `mirror-lake.area.ts` (the
  lake filling the west half) are already distinct shapes. Both still use the generic `H` house
  blocks with flat `r` roofs.
- Every town uses one house tile (`H`, `house`), one roof (`r`), and solid, non-enterable houses
  (`NOTES.md`, "Weak spots": "houses are solid blocks with roofs").

## 2. Towns and the travel between them are boring, no story on the way: real for 6 of 8 routes

- Story scenes play only at hook areas (`story/hooks.ts`): Emberroot, the First Nest,
  Stonecircle, the Fossil Cliffs, the Origin Tree, the World Arena and three town arrivals. No
  scene plays on a route.
- Route trainers (`trainers/routes.ts`) stand in a straight line on every route: x ≈ 15, 30, 45
  (or 14/28/42, 12/24/36), all on rows 17–20, all facing left. Their intros are generic
  ("The road east is long. Prove you can walk it.") and none mentions the fleet, the Order, the
  nest or anything that happens in the region.
- Each route has exactly one traveller (`world/scripts.ts`, "Travellers on the routes"), whose
  two lines are directions and item tips; only the Cinderfall hiker reacts to anything (the
  first crest).
- Faction presence on routes: the Greatroot picket (one trainer, `trainers/factions.ts`) and
  the Heartwood drill column (three trainers in a row). Cinderfall Road, Dawnstep Plain,
  Rimewind Pass, Glacier Steps, Redrock Mesa and Brackwater Estuary carry no event, no faction
  scene, no roadblock reason and no side area with a purpose.
- Traversal gates have reasons only in signs ("Climb it."), not in the world.

## 3. Battle intro: not this track's (BATTLE-INTRO).

## 4. Building layouts identical, inside and out: real

- All 12 service interiors are the shared template: each `*-mending-house.area.ts` and
  `*-store.area.ts` is a one-line call to `mendingHouseArea` / `storeArea`
  (`content/_lib/services.ts`), so every mending house is the same 13 × 10 room with the same
  spring, mat and two visitors, and every store the same room with the same shelves.
- All five hall interiors have the same 16 × 14 plan: replacing the floor digit and the pillar
  letter makes `stonecircle-hall`, `mirror-lake-hall`, `reedmouth-hall` and `rootgather-hall`
  byte-identical to `emberroot-hall` (checked with `diff`).
- No home, guild room or landmark can be entered: the only interiors in the region are the 12
  service rooms and the 5 halls.
- Exteriors: every building outside the services is the same `H` block with an `r` roof; the
  services are the shared 5 × 4 footprint (the footprint itself is CORE's and stays).

## 5. No quests, no town stories that lead to quests: real

- One side quest in the whole region: "The quiet apprentice" (Stonecircle → Fossil Cliffs),
  `world/scripts.ts` `APPRENTICE_QUEST`. Wayhearth, Emberroot, Mirror Lake, Reedmouth and
  Rootgather have no quest; the gifts (`FIRST_WILDS_NPC_LIFE`) are hand-outs, not stories.
- Towns have flavour (the Old Hearth, the Star Watch, the Listening Root, "Boats: none at
  present"), but none of it turns into something the player can do.

## 6. Learning from the genre's mainline games (applied, not copied)

What those games do that the Wilds lack, in general terms only: towns built around one
landmark that explains them; a short local errand in nearly every town; at least one event on
each route (someone in trouble, a faction blocking a path, a hidden pocket off the road);
trainers who talk about where they are; houses you can walk into, where people live.

## Limits found while auditing (engine, not content)

- An NPC cannot appear or vanish on a flag (`AreaObjectSource` npc has no `when`), so a person
  who is "missing" or "comes home" cannot move for good, and a roadblock person cannot step
  aside. Quests and beats below are designed around this; the change is listed under "Needs
  from CORE" in `STATUS.md`.
- No script command checks the party for a form or type, so "show me a Kindrel" quests use a
  scripted wild encounter (`wildBattle`, whose `caught` branch exists) instead.
