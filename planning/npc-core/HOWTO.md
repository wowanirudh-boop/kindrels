# NPC-CORE: how to give NPCs a life

For region content authors. Every builder below is in `content/_lib` (content may import only
contracts and `_lib`). People's scripts go in the region's `world/scripts.ts`; objects go in the
area files. The region loader picks up every exported array of `interact` triggers from
`world/scripts.ts`, and every array named `*_QUESTS`. Tidewater has one working demo of each:
`TIDEWATER_NPC_LIFE` in `content/regions/tidewater/world/scripts.ts` (the Cradlewater shell
collector's gift, the harbour gossip's reactions, the float fisher's quest, the Glasswater Flats
camp medic), `world/quests.ts` (the quest), the skipping child's `wander` and the pickups on
Glasswater Flats, and `after` lines on the Flats trainers and Nell Garrow.

```ts
import { emote, hallWon, react, townsfolkFor, walk } from '../../../_lib/townsfolk';
import { pickup } from '../../../_lib/pickups';
import { sideQuest } from '../../../_lib/sideQuest';
const T = townsfolkFor('tidewater');
```

House rules (the region tests check them): boxes of 1–2 short lines, plain words; one trigger per
NPC (a gift, a quest giver or a reacting folk *is* that NPC's whole script); flags that a
`T.folk` reads are the region's own (`<region>-…`), a crest (`hallWon(id)`) or a quest flag.

## 1. Post-battle lines (`after` on a trainer)

A beaten trainer, talked to again, says its `after` line. Without one it repeats its `defeat`
line; a hall master without one names the next hall (or the championship venue after the last).
The generic "You beat me fair" line is gone.

```ts
{ id: 'tidewater-route-reed', name: 'Reed', /* … */
  defeat: ['Hah! My line snapped.'],
  after: ['The flats get deeper east. Bring a skiff before the mangrove.'] }
```

`tests/sim/npc-core/builders.test.ts` prints a warning listing, per region, every placed
trainer that still has no `after` (`npx vitest run tests/sim/npc-core --reporter=verbose`). Aim: every trainer gets one that is a tip, a hint or a bit of character.

## 2. Gift NPCs (`T.gift`) and heal folk (`T.healFolk`)

Gives once (flag `<region>-gift-<area>-<npc>`), then only says `after`. The game shows "You
received …". `when` holds the gift back until a flag holds (a crest, a quest).

```ts
T.gift('cradlewater', 'shell-collector', 'Shell collector', {
  before: [['You’re new! Every new student gets a gift from me.']],
  item: 'mending-salve', qty: 3,
  after: [['Salves heal on the road. The mending house heals for free.']],
  when: hallWon('tidewater-stiltmoor'),        // optional
}),
T.healFolk('glasswater-flats', 'flats-medic', 'Camp medic',
  ['Long walk? Let me see your team.'], ['All rested. Mind the mud.']),
```

`T.healFolk` heals without moving the respawn point (only mending houses set it).

## 3. Reacting NPCs (`react(...)`)

An ordered list: the first step is the default, each later one needs a `flag`, and the **last
step whose flag holds wins**. List them in story order. `emote` shows a mark before the lines;
`act` runs staged commands. The old `{ flag, before, after }` shape and plain boxes still work.

```ts
T.folk('cradlewater', 'harbour-gossip', 'Gossip', react(
  { lines: [['New face! Stiltmoor’s hall is across the water.']] },
  { flag: 'tidewater-guild-met', lines: [['You met Marsh? She pays in fish.']] },
  { flag: hallWon('tidewater-stiltmoor'), emote: '!', lines: [['Nell’s crest! Already?']] },
  { flag: 'tidewater-story-done', lines: [['The gates hold. You did that.']] },
)),
```

## 4. Side quests (`sideQuest`)

One fetch or deliver errand per region. The giver asks; an item appears on a route (or a person
there takes a delivery); the player goes back for a reward. While it runs, the goal pill shows
the step as "Side goal (quest): …" when the story has no step of its own.

```ts
export const FLOAT_QUEST = sideQuest('tidewater', {
  id: 'lucky-float', title: 'The lucky float',
  giver: { area: 'cradlewater', npc: 'float-fisher', speaker: 'Fisher' },
  ask: [['My lucky float drifted off to Glasswater Flats.', 'Could you find it?']],
  reminder: [['Any sign of my float? Look on the flats.']],
  find: { kind: 'item', area: 'glasswater-flats', x: 20, y: 9, item: 'lucky-float',
          label: 'Find the fisher’s float on Glasswater Flats.' },
  returnLabel: 'Take the float back to the fisher in Cradlewater.',
  thanks: [['My float! Take these.']], reward: { item: 'keen-orb', qty: 2 },
  after: [['The fish bite again. Must be the float.']],
});
export const TIDEWATER_QUESTS = [FLOAT_QUEST.quest];          // the loader reads *_QUESTS
export const TIDEWATER_QUEST_FOLK = [...FLOAT_QUEST.triggers];
// glasswater-flats.area.ts → objects: [ ..., FLOAT_QUEST.pickup ]
```

For a delivery use `find: { kind: 'talk', area, npc, speaker, lines, otherwise, deliver: itemId,
label }`: the giver hands `deliver` over, the person on the route takes it, and says `otherwise`
when no errand is open. The find item should be a `key` item, so it is kept, not used up; add
it to `content/items/keepsakes.ts`. Keep the quest in its own `world/quests.ts` so the area
file can import its `pickup` without importing the scripts.

## 5. Wandering NPCs (`wander` on an NPC object)

```ts
{ kind: 'npc', id: 'skipping-child', x: 12, y: 20, facing: 'up', wander: { radius: 2 } },
```

The NPC strolls one tile at a time, pausing 1.6–4.2 s, within `radius` tiles of its authored
tile (each axis). It never stands on a warp or gate, nor on a tile next to one, and holds still
during dialogue and scripts. A player who pushes into a wanderer for 0.3 s swaps places with it;
a tap only turns the player to face it (to talk). Never put `wander` on a trainer (sight lines)
or a quest/gift giver the player must find. Strolls are seeded by the save seed: the same save
replays the same walk.

## 6. Pickups (`pickup` in an area's objects)

```ts
objects: [
  pickup(14, 6, 'mending-salve'),                  // visible: walk onto it or inspect it
  pickup(30, 4, 'field-orb', { qty: 3 }),          // "Found Field Orb ×3."
  pickup(5, 18, 'keen-orb', { hidden: true }),     // not drawn; inspect the tile: "Something sparkles here…"
],
```

Each is taken once (`item-<area>-<id>-taken`). The id defaults to `<item>-<x>-<y>`. Put hidden
items where a curious player looks: dead ends, the foot of a statue, the end of a pier. Keep
visible items off doors and off the only path through grass.

## 7. Emotes and staged moments

`emote(actor, mark)`, `walk(actor, path)` and `face(actor, dir)` build commands for `react`'s
`act`, or for any script list. `'player'` is the player's actor id.

```ts
{ flag: 'tidewater-story-done', emote: '!', act: [walk('wren-alder', ['down', 'down']), face('wren-alder', 'left')],
  lines: [['There you are! Come and see the hatchlings.']] }
```

## Checks

`npm run check` runs the builder tests (`tests/sim/npc-core/`), the world-systems tests
(`src/game/world/systems/npcCore.test.ts`) and every region's tone and flag tests. The browser
test `tests/e2e/world/npc-core.spec.ts` talks to Tidewater's demo gift NPC.
