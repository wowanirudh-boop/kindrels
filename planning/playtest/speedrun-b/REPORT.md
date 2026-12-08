# Speedrun B playtest report (INTERIM 1)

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
