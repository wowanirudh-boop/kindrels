/**
 * Anchorrest: the Wardens' town (redrawn by track TOWNLIFE-sky-shelf). A garrison street: one
 * long, straight road west to east (Tethergreen to Meadow Steps), with the buildings that matter
 * lined up on its north side and facing it: the mending house, the Wardens' watch-house (it can
 * be entered: the sink ledger and the map table), a grand stair up the terrace cliff to
 * Starstone Hall, and the store. South of the road: the fenced drill yard, the sink posts (a row
 * of gauge posts that show how far the island has dropped; the post keeper's quest starts here)
 * and two homes on the rim walk.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'anchorrest',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Anchorrest',
  climate: 'plains',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^gggggggggggggggggggggggg^^^^^^^^^^',
    '^^^^^^^^^gggggggLLLLLLLLLLLLggggggg^^^^^^^^^',
    '^^^^^^^gggggggggLLLLLLLLLLLLggggggggT^^^^^^^',
    '^^^^^gggggggggggLLLLLLLLLLLLggggggggggg^^^^^',
    '^^^^ggggTgggggggLLLLLLDLLLLLgggggggggggg^^^^',
    '^^^ggggggggggggggg........ggggggggggggggT^^^',
    '^^gTggCCCCCCCCCCCCCjjjjjjCCCCCCCCCCCCCCggg^^',
    '^gggggggggggggggggg......gggggggggggggggggg^',
    '^ggggggggggHHHHHHHg......gggggggggggHHHHHgg^',
    '^ggggggggggHHHHHHHg......gggggggggggHHHHHgg^',
    '^ggggggggggHHHDHHHg......gggggggggggHHDHHggg',
    'g...........................................',
    '............................................',
    '............................................',
    '............................................',
    'gggggggggg..gggggggggggggggg.ggggggggggggggg',
    '^gggFFFFFF..FFFFFFgggggggggg.gggggggg.ggggg^',
    '^gggF............Fgggggggggg.gggggggg.ggggg^',
    '^gggF............FggggPgPgPg.gPgPgPgg.ggggT^',
    '^gggF............Fggg...............g.ggggg^',
    '^^TgF............Fggggggggggggggggggg.gggg^^',
    '^^^gF............FggggHHHHggggHHHHHgg.ggg^^^',
    '^^^^F............FgTggHHHHggggHHHHHgg.gg^^^^',
    '^^^^FFFFFFFFFFFFFFggggHDHHggggHHDHHgg.g^^^^^',
    '^^^^^^^ggggggggggggg...................^^^^^',
    '^^^^^^^^^TgggggggggggggggggggTggggg^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'hall-door', x: 22, y: 6, to: { areaId: 'starstone-hall', warpId: 'entrance' }, exit: 'down' },
    homeDoor('anchorrest', 14, 12),
  ],
  seams: [
    { edge: 'left', areaId: 'tethergreen', offset: 0, range: [12, 18] },
    { edge: 'right', areaId: 'meadow-steps', offset: 0, range: [12, 18] },
  ],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'warden-armourer', x: 41, y: 12, facing: 'down' },
    { kind: 'npc', id: 'post-keeper', x: 20, y: 20, facing: 'right' },
    pickup(2, 20, 'keen-orb', { qty: 2, hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 2, y: 12, text: 'Anchorrest. Starstone Hall: up the stair.' },
    { kind: 'sign', id: 'hall-sign', x: 17, y: 7, text: 'Starstone Hall: astra.' },
    { kind: 'npc', id: 'arrival-warden', x: 3, y: 12, facing: 'down' },
    { kind: 'sign', id: 'west-sign', x: 2, y: 17, text: 'West: Tethergreen and the university arch.' },
    {
      kind: 'sign',
      id: 'sink-posts-sign',
      x: 21,
      y: 19,
      text: 'The sink posts. Each was level with the last when it was set.',
    },
    { kind: 'sign', id: 'yard-sign', x: 12, y: 17, text: 'Wardens’ drill yard. Challengers welcome.' },
    { kind: 'npc', id: 'meadow-forager', x: 42, y: 17, facing: 'left' },
    { kind: 'npc', id: 'hall-student', x: 16, y: 7, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'stonemason', x: 18, y: 9, facing: 'right' },
    { kind: 'npc', id: 'kite-flyer', x: 26, y: 27, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'gondola-rigger', x: 40, y: 18, facing: 'up' },
    { kind: 'npc', id: 'orchard-gardener', x: 20, y: 24, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 5, y: 9 }, store: { x: 29, y: 9 } });
