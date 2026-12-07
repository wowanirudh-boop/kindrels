# Overworld characters: review (track C1)

All images were rendered from the code on `claude/C1`, with E1's environment art (claude/E1)
merged in, so the world shots show the characters on E1's tiles. The 1× look sheets are the 2×
renders downsampled, which is how the camera shows the 2× bake at zoom 1; their labels are
only legible on the 2× sheets.

## Files

| File | What it shows |
|---|---|
| `looks-player-service-classes-townsfolk-{1x,2x}.png` | The 3 player presets, healer, shopkeeper, council, the 6 classes, then 4 authored townsfolk and 4 hash-varied townsfolk for each of the 8 regions and the hub. Each look is shown in 4 facings (down, left, right, up). |
| `looks-archetypes-cast-factions-{1x,2x}.png` | About 25 title archetypes, the 21 cast members, and the 13 factions (rank and file, then officer). |
| `looks-halls-{1x,2x}.png` | The 19 type templates and all 47 hall masters as the resolver dresses them from T24 data. |
| `faces-1x.png`, `faces-1x-enlarged-6x.png` | The player and three NPCs (Fjord harbourmaster, Starwell sand trader, Tidewater boatwright) at zoom 1, as the camera shows the 2× bake. The second file enlarges that 6× with nearest-neighbour, to check that the eyes survive as two dark pixels. |
| `player-motion-{1x,2x}.png` | Every frame of the default player, one row per facing: 2 idle, 4 walk, 4 run. |
| `look-picker-{desktop,phone}.png` | The new-game look picker (track C1b) at 1280 × 720 and 390 × 844: the four player presets, front and side. These supersede the player row of the look sheets above, which show the earlier three presets (`player-a` then wore a cap and a track top; decisions C1 §14). |
| `world-*-{1x,2x}.png` | In-game shots at zoom 1 (480 × 270) and zoom 2 (960 × 540): the Tidewater Stiltmoor hall (water master, hall trainers), Terrace ice caves (Continuum members), Sky Shelf lattice works (Ascendancy), Starwell oasis (a keeper; the Starwell trainer placements were not laid for the final shots), and Stiltmoor town (the boatwright). |

**How the hall, cave and lattice shots were taken.** T24 trainers are not placed in the world
yet (track I6 is wiring that). For these shots a temporary, uncommitted patch laid the T24
placements over the areas. The town and oasis shots show only the NPCs on main.

The 2× look sheets are quantised to 256 colours to stay under 1 MB; the world shots and the
1× sheets are not.

## Judgment

**What works**
- **Reads as one family with the creatures.** The ink outline under the silhouette, a lit
  upper-left, and fine inner lines give the same finish. Figures read at 1×: you can tell
  head, outfit, headwear and carried items.
- **Regions read by culture at a glance.** Examples: straw hats and nets in Tidewater, ochre
  robes and rope coils in Terrace, headwraps and pale robes in Starwell, striped jerseys and
  yellow oilskins in Fjord, khaki and pith hats in Canopy, lab coats in Sky Shelf, overalls and
  peaked caps in Iron Capital, shawls and staffs in First Wilds.
- **Factions are told apart by colour pair and silhouette.** No emblems are used.
- **Variety comes cheap.** Hash-varied townsfolk (skin, hair, build, cloth colour) are mostly
  distinct. The unit test asserts more than 20 distinct looks for 40 ids in one region.
- **The walk cycle reads.** It is driven by distance, so it does not skate.

**Weaknesses (honest)**
- **Leaders outrank trainers.** Every hall master wears the same long rank cape (type colour,
  regional trim). The council and champions wear it full length in a deep colour with gold, so a
  leader stands out from the hall's trainers at a glance.
- **Same-type hall masters across regions are still near-twins under the cape.** The four fire
  masters, for example, differ only in trim colour, hair and skin. That meets the brief's
  minimum (distinct by type and philosophy), but a player who meets two fire masters sees the
  same costume. The fix is a per-region accessory or headwear for the master, about 47 small
  data entries.
- **Faces are minimal.** Two grid-aligned eyes and a mouth line. At zoom 1 the eyes stay two
  dark pixels on light and mid skin tones; on the darkest tones they are low-contrast (see
  `faces-1x-enlarged-6x.png`). There are no expressions or emote frames yet.
- **Profiles are narrow.** The side view is about 9 px wide at 1×. Characters with a
  backpack or cape read well; plain ones can look thin.
- **The Stiltmoor boatwright stands on a market-stall row.** In the town shot the figure
  overlaps E1's stall awning. This comes from the region data (its tile), not the renderer.
- **Some small extras blur at 1×.** The badge, the glasses on darker skin, and the goggles on
  the forehead. They read at 2×.
- **At zoom 1 the 2× bake is downsampled.** That makes it slightly soft. Zoom 2 and 3 (most
  screens) are crisp.
- **NPCs only stand, breathe and turn.** Walking NPCs need the script runtime's `moveActor`
  to drive the stage; the painter and sheets already support it.
- **Interaction points authored as NPCs stay markers.** An inscription or a terminal keeps the
  placeholder shape, which is not character art.
