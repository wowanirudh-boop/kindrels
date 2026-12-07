// Catalog slot: ic-x3-04 (forms ic-x3-04-a, ic-x3-04-b, ic-x3-04-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sparkflue'),
  version: 3,
  concept:
    'A forge monitor lizard that lives in the foundry flues: it gulps air into a pleated throat pouch and pumps it like a bellows to fan the banked coals along its back.',
  inspiration: [
    'monitor lizards and their inflatable throat (gular) pouches',
    'a blacksmith’s leather bellows and a banked forge fire with glowing seams',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'foundries and their flue chambers',
    'smokestack bases in the capital wards',
    'the geothermal field (hinterland)',
  ],
  plan: 'saurian',
  motion: 'breathe idle (the pouch swells and glows); lunge attack, Smeltflue slams',
  typeLogic:
    'Fire: it keeps a coal bed burning on its own back and blows on it with its bellows throat; at the final stage the coals flare into flame scutes.',
  palette: { base: '#8E8995', second: '#EDE3D3', accent: '#F07A2A', extra: '#FFD24A' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop flame-tip scales along the spine over glowing ember seams; a crest of flame scutes at the final stage',
  },
  hook: 'a pleated ember dewlap hanging from the jaw, glowing yellow between its folds like a forge bellows',
  anchors: [
    'slender pale ash-grey hide with a cream belly',
    'banked-coal back scales with ember seams',
    'the glowing pleated throat pouch',
  ],
  eyes: 'keen with ember irises (stern on the final stage); no brows; jaw seam and a nostril',
  stages: [
    {
      formId: formId('sparkflue'),
      name: 'Sparkflue',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change:
        'base: a juvenile monitor basking belly-down on the warm flue floor, elbows and knees cocked up, head lifted on a short neck and the tail curled on the ground; a small pleated ember dewlap and a coal-scaled back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('scorchflue'),
      name: 'Scorchflue',
      stage: 2,
      from: formId('sparkflue'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'rears up in the monitor tripod stance on its hind legs and tail, clawed forelegs raised, neck high and the pouch blown up; a glowing flue vent rises on the snout (it puffs ash when it breathes) and the forked tongue flicks',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('smeltflue'),
      name: 'Smeltflue',
      stage: 3,
      from: formId('scorchflue'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'heavy and long-bodied, the chest reared up on straight thick forelegs and the long neck raised so the head is held high, ready to charge; the coals flare into a crest of flame scutes along the back and the throat pouch is blown up huge and glowing',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: an orange upright lizard with a flame on its tail tip. This line is pale ash grey, sprawling on four legs, and its tail tip is plain; the fire is in the throat and the back.',
    'Archetypes avoided: a salamander made of lava; a lizard with a chimney on its back (the vents are nostrils, the pouch is skin).',
    'Roster: Mantlegrip (a near-black, massive, blunt-headed basalt monitor with a honeycomb of molten seams); this line is pale ash grey and slender, long-necked, and its hook is the glowing throat pouch.',
  ],
  nameNotes: 'Spark/scorch/smelt + flue (a chimney duct), the forge chain in order of heat.',
  alternates: ['Bellowskink', 'Cinderwatt'],
  lore: 'Foundry hands leave a flue cracked open at night; a Sparkflue in it keeps the forge banked till dawn.',
};
