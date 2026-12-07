# Playtest: the Tidewater slice

Open the game's page with no parameters. The title offers **New game** and **Continue**
(Continue appears once a save exists).

## The loop

1. **New game** → you start on the university campus with **no Kindrel**, 1000 marks,
   5 Field Orbs, 3 Mending Salves and 1 Rekindle Spark. **Chapter 0** plays at once: four
   short scenes with Professor Ashdown and the five rivals, ending with your field kit. Your
   choices in the rivals' scene change how they regard you (saved, not yet shown anywhere).
2. **Travel desk** (the clerk at the counter north of the start) → book the Tidewater Delta
   expedition. The east gate opens.
3. **Your first partner**: walk through the east gate into Stiltmoor. Wren Alder greets you
   and the nursery's three young Kindrels come out: pick Brimbub, Dripseed or Puffwick (level 5).
   Until then no battle starts: the campus trainer asks you to come back with a partner.
4. **Wild battles**: walk through tall grass in the delta (Glasswater Flats, east of
   Stiltmoor). Fight, throw an orb (**Capture**), or **Run**. A catch joins your party (up to
   6; then storage). Wild battles pay no money.
5. **Trainers**: Tidewater's route and town trainers stand along the delta (the Stiltmoor
   boardwalk and the routes beyond). Talk to them to battle. A win pays the prize; a loss
   costs the same amount (never below 0). A beaten trainer stays beaten.
6. **Healing**: the campus medic (just left of the start) and the Stiltmoor healer (on the
   boardwalk near the gate) restore the party. Outside battle you can also use healing items
   from **Menu → Bag** at any time. If your party is beaten, you wake by the last healer you
   visited, healed.
7. **Saving**: the game saves after every battle, on every area change and from
   **Menu → Save**. Reload the page and press **Continue**. Saves live in this browser only
   (localStorage); clearing site data deletes them. A save from before chapter 0 existed (one
   with a starter already) loads straight into the world and skips chapter 0 and the offer.

## Regions

All eight regions are in the game: the five standard regions (Tidewater Delta, Terrace
Highlands, Starwell Desert, Fjord Isles, Canopy Ruins) and, once all five are complete, the
three advanced ones in order (Sky Shelf, Iron Capital, First Wilds). Every region has its own
wild tables, route and town trainers, faction trainers, halls, High Council and champion.

- **Travel**: the travel desk on the campus lists every region you can book now, with the
  level band it would get on first entry. Booking starts an expedition and opens that
  region's campus gate. While an expedition is under way you cannot book another or leave the
  region for good (the expedition lock); completed regions can be revisited when no
  expedition is under way. Entering a region's hub town makes it your respawn point.
- **Halls**: hall masters battle in the region's story order, and only with the Kindrels you
  caught (or were given) in that region. A win gives the hall's crest. Hall trainers battle
  like route trainers.
- **Championship**: once every hall of a region is won, the registrar at the region's venue
  signs you in (bracket, endurance stages, the High Council and the champion). Winning it
  completes the region and raises the band of the next one.
- **Test start (test builds only)**: open the game with
  `?test=1&region=<id>&k=<n>` and press **New game** to start inside a region: chapter 0 and
  the partner offer are skipped, k regions count as complete, the expedition is under way,
  you stand at the region's hub town with three Kindrels caught there at the middle of the
  band for k, plus the usual starting bag. Region ids: `tidewater`, `terrace`, `starwell`,
  `fjord`, `canopy`, `sky-shelf`, `iron-capital`, `first-wilds`. k is clamped so the region
  can be booked: 0 to 4 for a standard region, exactly 5, 6 or 7 for Sky Shelf, Iron Capital
  and First Wilds. Add `&spot=grass` to start in encounter grass, or `&spot=trainer` to start
  facing a placed trainer. `&seed=<n>` fixes the party and the battles.
- **Placeholder**: regions place no healers of their own yet (a beaten player wakes at the
  region's hub town, healed). The Fjord Isles' trainers are placed by area only, so the game
  stands them on a free tile it finds. The championship's final stage is the champion alone
  (the rivals join once the rivals runtime is wired), and nothing stops you leaving the venue
  mid-stage. There is no hall door screen: a hall battle uses your party's Kindrels caught in
  that region, in party order. Faction story battles that start from scenes are I7's.

## Controls

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Move | Arrow keys / WASD | Left stick / D-pad | Drag on the left side of the screen |
| Talk / confirm | Enter / Space / Z | A | A button |
| Back / cancel | Esc / Backspace / X | B | B button |
| Run | Shift (hold) | B (hold) | Run button (toggle) |
| Menu | Esc / M | Start | Menu button (top right) |

In battle, everything is on-screen buttons (tap or click), also reachable with the arrow
keys and Enter.

## What is placeholder

- **World**: flat colour tiles, a square for the player, still shapes for people.
- **Creatures**: the 12 pilot families stand in for the real Tidewater roster. Their names,
  types and art are the pilot's; **stats, learnsets, talent paths, capture resistance and
  evolution costs are generated placeholders** (`src/game/slice/catalog.ts`).
- **Healers**: two healers placed by the slice (campus and Stiltmoor), functional lines only.
- **Story**: chapter 0 and Tidewater's scenes play at their places, on plain dialogue boxes
  (no portraits, no staging). Rival beats inside scenes (rival slots) do not play yet, and
  clues and rival regard are saved but not shown. The offer's prompt line is the slice's.
- **Menus**: a plain party / bag / save menu; the real screens (T20) replace it. No shop,
  no evolution screen, no move or loadout editing, no storage box screen.
- **Art**: creature art is the style-v2 pilot; the battle field is a flat background.

## Known gaps

- One save slot, no export; no settings (difficulty is Normal, motion full).
- Evolution is not offered in the loop even when a Kindrel has enough EP.
- The clock is fixed at midday (no day/night change while playing).
- The Hush Charm and digging work as in the walk-through but have no menu entry.
- Items count for battle use from the bag; using one takes your action.
