# Speedrun B playtest report (INTERIM 3)

Runner b. First region requested: Canopy. Build: `origin/main` e43980ef, `npm run build:e2e`, `?test=1&speed=8` (only test param). Chromium 1280x720, keyboard + mouse clicks on visible UI only.
Screenshots: `shots/` (JPEG, 1280x720).

## 1. Route and progress timeline (real time since first New Game)

| Real time | Milestone |
|---|---|
| 0:00 | Title -> New game -> look picker (Look 1) -> Meridian hub intro, partner Brimbub assigned |
| ~0:08 | Practice catch with Theo (Nutgrub), travel desk. Desk lists 5 expeditions incl. Canopy Ruins, so Canopy was offered first as asked |
| ~0:11 | Arrived Mossgate (Canopy Ruins). Goal: win crest at Rootfall Hall |
| ~0:15 | Fernroot Trail grass: first wild fights, caught Mulchip |
| ~0:20 | First hall attempt at 5 HP: whiteout. Respawn at Mossgate, healed, 120 marks fee |
| ~0:25 | Rootfall Hall: 3 trainers + leader (Briony Marrow). Crest 1 won, +1200 marks |
| ~0:35 | New goal "Win the crest at Pyramid Hall" (story says Highbough). Heading east on Fernroot Trail, trainers every ~10 tiles |

State at interim: 1 crest, 3 Kindrels (Brimbub L7 Fire/Poison, Nutgrub L6 Bug, Mulchip L5 Bug), 2920 marks, 4 bag item types.

## 2-7. (To be completed in later commits; see notes below)

### Notes so far (to be organised)
- Title screen: "Enter to begin" prompt does nothing until the canvas has been clicked once. First Enter is ignored.
- Look picker: Enter on a card only selects it; Start must be reached via arrows or clicked. Enter on card 1 does not start.
- Travel desk: the first Down arrow after the choice list opens is swallowed (needed 3 presses for 2 rows).
- Dialogue is long; ~60 Enter presses for the Meridian intro. Typewriter text needs two presses per line (skip, advance).
- Battle: stray Arrow presses while animations play move focus onto the HP card / Log button; a following Enter then opens the Battle log instead of Fight. Easy to lose control.
- After a trainer dialog ends, an extra Enter opens the battle log (focus starts on Log).
- Mashing Enter through a trainer encounter silently picks default moves; a 5 HP Brimbub walked into a hall fight. No warning when the party is hurt.
- Healer (Mossgate rest house) is far from the Rootfall Hall (about a minute each way). Whiteout heals + teleports for 120 marks, so losing is the cheapest heal.
- Move cards show Strong / Even / No effect, power and stamina: very good.
- Call menu (Analyse / Focus / Rally / Withdraw) shows only CP costs, no descriptions.

### Interim 2 additions (~0:55 real time)
- ~0:25 Rootfall Hall cleared (3 trainers + leader Briony Marrow, Grass/Bug/Metal team, Brimbub L7 Fire/Poison carried it; Fire = "Strong" vs Grass/Metal). Reward 1200 marks + crest 1.
- ~0:30 to 0:50: Fernroot Trail east to Pyramid Hall (Rock/Psychic/Dark/Dragon/Ghost trainers L3-L9, every ~10 tiles; every trainer line-of-sight triggers). Caught Fieldbore (Terrain) and Rushpip (Air) in yellow grass, 2/2 captures on first Capture, one Capture also tried and the wild Kindrel "Escaped" once.
- ~0:50 Pyramid Hall: trainer Anouk L7-9 beaten with a full team, leader (Rock, 5 Kindrels L10+, Marblenip/Mossnip...) wiped my team: Brimbub (Fire/Poison) is "Weak" with both moves vs Rock, only Fieldbore's Mud Fling hit "Strong".
- WHITEOUT COST: first loss cost 120 marks, second loss cost 1200 marks (2920 -> 1720). Whiteout fee looks proportional to total money and is large; no warning shown before the fight.
- Level curve: Hall 1 was beatable at L7-9. Hall 2 leader fields L10 x5 vs my L8-10; this is a real wall, grinding needed. Wild grass spawns are L3-5 (Fieldbore 4-5, Rushpip 3), too weak to level a L8 team.
- UI note: tapping enemy card in battle opens an info drawer with known moves/type bonus (revealed by Analyse). Good. But in the Switch submenu Up/Left can land focus on the enemy card, and Enter opens the drawer.
- Whiteout teleport + heal puts you at the Mossgate healer, a ~1.5 min run from Pyramid Hall.

### Interim 3 additions (~1:45 real time)
- ~0:55-1:25 Grind attempt: wild Kindrels in Canopy grass are L3-5 but hit a L9-10 team hard (a L4 Onyxcoil took Nutgrub 22->2 HP and needed 11 turns with Rushpip). XP bars move ~10-15% per fight at 5 levels above the wild mon. About 2-3 fights per full heal. Grinding L10 -> L12 costs on the order of 10+ minutes and several healer round trips. Not fun.
- Found the Rootfall shop only after ~15 minutes: it is a building with stall awnings NE of the junction; the long striped market stall in the middle of Rootfall is decoration and does nothing. Shop (same stock/prices in Highbough): Field Orb 100, Mending Salve 150, Clearwater Drops 150; bulk "5 for 750". Mending Salve healed ~7-10 HP only (2 -> 9 HP on Nutgrub). Healer is free and heals everyone fully; healers are the white-cap NPC beside each town's rest house.
- Whiteout fee: losing to a hall leader cost 1200 marks (= the leader's reward), losing to ordinary trainers cost 120. Fee is shown nowhere before the fight. Whiteout heals + teleports to the last healer (Mossgate for me, even from Highbough 2 minutes away).
- Highbough (town east of Pyramid Hall, 3 min walk) is reachable WITHOUT beating Pyramid Hall. Map shows Pyramid Hall as a branch off Lianaway and a second 'Unexplored hall' + route + town east of Highbough. The Next tracker still says "Win the crest at Pyramid Hall" while story says "head to Highbough".
- Defeated trainers keep standing in 1-2 tile roads (Mabry, Nell, Ivo, Jory ...) and block walking; every trip needs detours. Auto-walk detour script was needed.
- Escape toggles the Menu (second Escape reopens it), so over-pressing Escape in overworld reopens the menu.
- Shop: first Enter on Field Orb does nothing visible after Arrow; clicking with the mouse worked reliably. Quantity pick is a nice 1 / 5 bulk.
- Options screen only has type hints, text speed, volume/mute. No difficulty setting. I set text speed to Fast/Instant via arrows (arrows change the value while a segment is focused).
- Battle UI: Command row order Fight/Switch/Bag/Capture/Run/Call + Log button; focus wraps; the focus often starts on Log after intro text if any arrow was pressed, so a blind Enter opens the Battle log drawer.
- Party screen has no reorder/summary; Brimbub (partner) gets pulled to the front after switching so party order silently reshuffles.
- Move descriptions only show when a move is highlighted; the stamina mechanic (10 stamina per move out of 100) is only shown on the info drawer.
