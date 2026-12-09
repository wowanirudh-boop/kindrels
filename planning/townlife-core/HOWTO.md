# TOWNLIFE-CORE: what region tracks can use

Shared support for owner direction v0.69 (design/GDD.md sections 4, 7 and 16). Everything here is additive: content written before it works unchanged. Import from `content/_lib` (index) or the named file.

## Quests with several steps: `questChain` (`content/_lib/quests.ts`)

A giver in town tells the local story and asks; the steps run in order; the player returns to the giver for the reward. Step kinds:

| Kind | What the player does | Notes |
|---|---|---|
| `talk` | Talks to someone | A run of `talk` steps is a talk chain (several towns, one quest). |
| `find` | Picks up an item that appears when the step opens | Put `chain.pickupsIn('<area>')` in that area's `objects`. |
| `deliver` | Hands someone an item | The giver's `carry` item, or one found in an earlier step. `missing` lines when it is not in the bag. |
| `show` | Shows someone a Kindrel | `match: { form?, family?, type? }`, every given field must match a party member. Runs the game's `townlife.showKindrel` command. |
| `escort` | Walks someone to a place | On entering `rect` of `area`, the escorted `actor` walks in (`stage.enter`), says `lines`, and walks off. The step is an `enterTile` beat, so it also counts as a route beat. |
| `flag` | Waits for a story flag | A won hall (`hallWon(id)`), a beaten trainer (`trainerBeaten(id)`), a cleared roadblock, a scene. |
| `battle` | Beats a trainer someone points to | Talking to them starts `battle { trainer }`; a loss keeps the step open (`lost` lines). Script-only trainers are fine. |
| `catch` | Catches a wild Kindrel someone points to | `wildBattle { form, level }`; caught closes it; with `winCounts`, beating it does too; fled or lost keeps it open (`escaped`). |

Exports, in `world/scripts.ts`:

```ts
export const NETS = questChain('tidewater', { id, title, story, giver, ask, reminder, steps, returnLabel, thanks, reward, after });
export const TIDEWATER_QUESTS = [NETS.quest];        // *_QUESTS: the quest definitions (quest log, goal line)
export const TIDEWATER_QUEST_FOLK = [...NETS.triggers]; // any array of interact triggers
export const TIDEWATER_BEATS = [...NETS.beats];      // *_BEATS: escort arrivals (and route beats, below)
```

- `story`: one line of the town's local story; the quest log shows it under the title.
- `offerWhen` / `before`: the giver offers the quest only once a flag holds.
- `carry`: an item handed over with the ask.
- Every person a chain names gets their whole script from the chain (giver included, even when the giver is also a step). Give them no other trigger.

## Route beats and roadblocks (`content/_lib/quests.ts`)

- `routeBeat(region, { id, area, rect?, when?, once?, actor?, lines, sets?, then? })`: a meeting or event on a route. Without `rect` it plays on entering the area; `actor` walks in and off for it; `sets` flags open quests or clear roadblocks; `then` adds commands (a `battle`, a `give`, a `quest` start).
- `roadblock(region, { id, area, rect, until, speaker, lines, back })`: until `until` holds, stepping on `rect` plays the lines and steps the player back one tile.
- Export both in an array whose name ends in `_BEATS` in `world/scripts.ts`. The region loader (`src/game/campaign/regions.ts`) reads `enterTile`, `enterArea` and `flag` triggers from `*_BEATS` only; interact triggers stay where they were.

## People who arrive or step aside: NPC `when` (`src/contracts/area.ts`)

An NPC object may carry `when: '<flag expression>'`. It is drawn, blocks and can be talked to only while the expression holds. A guard on a path with `when: '!tidewater-road-open'` steps aside once the flag is set; a visitor with `when: 'tidewater-quest-x-started'` arrives with the quest. The world checks (`floodFill`) treat such an NPC as gone, so a roadblock guard does not make an area "unreachable". Not with `wander`. Props (NPC ids ending in `crate`, `board`, `statue`, …) honour `when` too.

## Quest items: `keepsakes` (`content/_lib/quests.ts`)

```ts
// content/regions/tidewater/world/keepsakes.ts
export const TIDEWATER_KEEPSAKES = keepsakes('tidewater', [
  { id: 'tidewater-torn-mesh', name: 'Torn Mesh', description: 'A ragged scrap of net, cut clean.' },
]);
```

Key items, kept and never used up. The content registry reads every module of the region folder (not `*.area.ts`, not tests), so no edit to `content/items` is needed. Ids must start with the region id.

## Mending houses and stores of their own (`content/_lib/interiors.ts`)

`mendingHouseArea` and `storeArea` take a `style`:

```ts
mendingHouseArea({ town, regionId, name, style: {
  plan: 'long-hall',             // ready plans below, or your own InteriorPlan
  floor: 'interior-planks',      // tile keys for floor, wall and mat
  props: [{ id: 'net-crate', x: 1, y: 9 }],
  signs: [{ id: 'tide-table', x: 9, y: 3, text: 'High tide at dusk.' }],
  notice: 'Rest is free. Nets mended on market days.',
} })
```

- Ready mending-house plans: `classic` (the old room), `long-hall`, `wide-hall`, `garden`, `hearth`. Store plans: `classic`, `aisles`, `market`, `corner`.
- Furnishing characters for your own plans (`FURNISHING`): `r` rug, `B` bench, `c` crates, `p` pillar, `h` hearth, `t` table, `l` planter, `L` lamp, `d` drape, plus the classic `W f m k Q P S D`.
- Counter rules (`checkInteriorPlan`, run when the area is built; a broken plan fails to load): one door `D` in the last row; the keeper in a gap of a straight counter, two or more tiles each side, running to a wall or solid fitting at both ends; open floor in front, reachable from the door; nobody can get behind the counter; nobody stands on the door step or the counter front; every person can be walked up to.
- More people: a plan with more `folk` spots than the fixed ids gets `visitor-3`, `visitor-4`… (store: `shopper-2`…); pass that many `folk` lines to `T.mendingHouse` / `T.store` (`serviceFolkIds`).
- The ids inside stay the shared ones (`SERVICE_NPCS`, `SERVICE_DOOR`, `SERVICE_ENTRANCE`), so `T.mendingHouse` and `T.store` triggers, the heal, the respawn and the coach work unchanged.

## Service buildings outside: other footprints, other roofs

- `withServices(town, { care: { x, y, w: 7, h: 3 }, store: { x, y, w: 4, h: 5 } })`: any footprint of at least 3 × 2 (default 5 × 4). The door is the middle of the front row (left of middle on an even width); the roof keeps the service colour (red mending house, blue store) so the buildings stay recognisable.
- House roof keys for the town legend, one colour each: `roof-slate`, `roof-turf`, `roof-tile`, `roof-thatch`, `roof-copper` (`content/art/environment/materials.ts`).

## The quest log

Menu → Quests (`src/game/slice/questLog.ts`, drawn in `src/game/slice/menu.ts`): each quest under way with its giver ("From Net mender, Stiltmoor"), its local story, the steps done and the current one; finished quests below. It reads the `*_QUESTS` definitions: give each quest a `giver` (`questChain` and `sideQuest` do) and, for chains, a `story`.

## The checks

`tests/sim/townlife/` (see `STATUS.md` for enforcement). A region fixing offenders may lower the matching count in `tests/sim/townlife/config.ts` (`BASELINE`) in the same pull request.
