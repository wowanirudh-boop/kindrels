# Playtest: the Tidewater slice

Open the game's page with no parameters. The title offers **New game** and **Continue**
(Continue appears once a save exists).

## The loop

1. **New game** → pick a first Kindrel (Brimbub, Dropod or Puffwick). You start on the
   university campus with 1000 marks, 5 Field Orbs, 3 Mending Salves and 1 Rekindle Spark.
2. **Travel desk** (the clerk at the counter north of the start) → book the Tidewater Delta
   expedition. The east gate opens.
3. **Wild battles**: walk through tall grass in the delta (Glasswater Flats, east of
   Stiltmoor). Fight, throw an orb (**Capture**), or **Run**. A catch joins your party (up to
   6; then storage). Wild battles pay no money.
4. **Trainers**: Wren (sparring student, east side of the campus green) and Pell (delta angler,
   on the Stiltmoor boardwalk). Talk to them to battle. A win pays the prize; a loss costs the
   same amount (never below 0). A beaten trainer stays beaten.
5. **Healing**: the campus medic (just left of the start) and the Stiltmoor healer (on the
   boardwalk near the gate) restore the party. Outside battle you can also use healing items
   from **Menu → Bag** at any time. If your party is beaten, you wake by the last healer you
   visited, healed.
6. **Saving**: the game saves after every battle, on every area change and from
   **Menu → Save**. Reload the page and press **Continue**. Saves live in this browser only
   (localStorage); clearing site data deletes them.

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
- **Trainers and healers**: two stand-in trainers and two healers placed by the slice
  (`src/game/slice/world.ts`), functional lines only. No halls, story or rivals yet.
- **Menus**: a plain party / bag / save menu; the real screens (T20) replace it. No shop,
  no evolution screen, no move or loadout editing, no storage box screen.
- **Art**: creature art is the style-v2 pilot; the battle field is a flat background.

## Known gaps

- One save slot, no export; no settings (difficulty is Normal, motion full).
- Evolution is not offered in the loop even when a Kindrel has enough EP.
- The clock is fixed at midday (no day/night change while playing).
- The Hush Charm and digging work as in the walk-through but have no menu entry.
- Items count for battle use from the bag; using one takes your action.
