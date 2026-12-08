# Overworld characters: review (tracks C1, C1b, C1c)

All images were rendered from the code on `claude/C1c` (look sheets, faces and the campus shots re-rendered for C1c; the other world shots are from C1b), with E1's environment art (claude/E1)
merged in, so the world shots show the characters on E1's tiles. The 1× look sheets are the 2×
renders downsampled, which is how the camera shows the 2× bake at zoom 1; their labels are
only legible on the 2× sheets.

## Files

| File | What it shows |
|---|---|
| `looks-player-service-classes-townsfolk-{1x,2x}.png` | The 4 player presets, healer, shopkeeper, council, the 6 classes, then 4 authored townsfolk and 4 hash-varied townsfolk for each of the 8 regions and the hub. Each look is shown in 4 facings (down, left, right, up). |
| `looks-archetypes-cast-factions-{1x,2x}.png` | About 25 title archetypes, the 21 cast members, and the 13 factions (rank and file, then officer). |
| `looks-halls-{1x,2x}.png` | The 19 type templates and all 47 hall masters as the resolver dresses them from T24 data: type outfit and colours, the region's headwear and prop (C1b), and the rank cape. |
| `faces-1x.png`, `faces-1x-enlarged-6x.png` | The player and three NPCs (Fjord harbourmaster, Starwell sand trader, Tidewater boatwright) at zoom 1, as the camera shows the 2× bake. The second file enlarges that 6× with nearest-neighbour, to check that the eyes survive as two dark pixels. |
| `player-motion-{1x,2x}.png` | Every frame of the default player, one row per facing: 2 idle, 4 walk, 4 run. |
| `look-picker-{desktop,phone}.png` | The new-game look picker (track C1b) at 1280 × 720 and 390 × 844: the four player presets, front and side. The look sheets show the same four presets. |
| `world-hub-campus-professor-medic.png`, `world-hub-campus-shop-clerk.png` | C1c, after the blind playtest. The campus at 1280 × 720 in the real new-game intro: Professor Ashdown (wide hat, olive field coat) and the campus medic in the healer uniform; the shop clerk in the shopkeeper uniform at the counter and the travel-desk clerk in the clerk look. |
| `world-prop-*-2x.png` | Interaction points authored as NPCs, now drawn as props (C1b): the Sky Shelf lab core and venue gate, the Canopy loom inscription and survey tent. |
| `battle-portrait-{desktop,phone}.png` | The battle intro's trainer bust (C1b): a Starwell hall master on desktop, a councillor on phone portrait, both from the overworld look data with the rank cape. |
| `world-*-{1x,2x}.png` | In-game shots at zoom 1 (480 × 270) and zoom 2 (960 × 540): the Tidewater Stiltmoor hall (water master, hall trainers), Terrace ice caves (Continuum members), Sky Shelf lattice works (Ascendancy), Starwell oasis (a keeper; the Starwell trainer placements were not laid for the final shots), and Stiltmoor town (the boatwright). |

**How the hall, cave and lattice shots were taken.** They use the `?scene=slice` teleport, which
does not lay trainers; the campaign's play loop does. For these shots a temporary, uncommitted
patch laid the T24 placements over the areas. The town, oasis and prop shots show only the
authored NPCs and objects.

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
- **Leaders outrank trainers.** Every hall master wears the same long rank cape (type colour,
  regional trim). The council and champions wear it full length in a deep colour with gold, so a
  leader stands out from the hall's trainers at a glance.
- **Same-type hall masters differ across regions** (C1b). Each region marks its masters with its
  headwear and a carried prop, for example a straw hat and net in Tidewater and a sou'wester and
  lantern in Fjord. A unit test checks every same-type pair.
- **NPCs walk when a script moves them** (C1b), with the walk cycle and collision.
- **Interaction points are props** (C1b), in the environment kit's finish: a lab core, a gate, a
  carved stone, a tent and four more kinds. They sit naturally on E1's tiles.
- **Battle intro busts** (C1b) use the same look data as the overworld sprite, rank cape
  included, so a trainer is recognisable between the two.

- **Service roles are unmistakable** (C1c). Every healer wears one uniform: an ankle-length teal
  gown, a white apron, a coral belt and no headwear. Every shopkeeper wears another: a mustard
  shirt, a blue-and-white striped apron with a pocket, and a blue visor. Build, skin and hair vary
  per person, the uniform never does. Neither resembles Professor Ashdown, and unit tests check
  all three. The playtest's "three roles, one person" came from the old healer's white kerchief
  reading as white hair; it is gone.
- **Townsfolk vary** (C1c). Outside uniforms, each NPC swaps its trade's headwear and prop for one
  from its region's culture (or none) by a hash of its id. Of the 52 areas with three or more
  NPCs, 40 now have a distinct outfit, headwear and prop for every resident; in the rest, two
  residents share one, but still differ in colour, hair and build.
- **Faces have brows** (C1c), in the hair colour darkened, for expression at zoom 2.

**Weaknesses (honest)**
- **Masters of one region share their region's mark.** Within a region, type outfit and colour
  tell them apart.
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
- **Moved NPC positions are session-only.** They last while the area is on screen and are not
  saved.
- **A new interaction-point word needs a table line.** A prop is chosen by the id's last word.
- **Battle busts are soft on high-density phones.** The game canvas renders at CSS resolution.
