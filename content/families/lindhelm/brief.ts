// Catalog slot: sh-1-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lindhelm'),
  version: 1,
  concept:
    'A long-necked sea-dragon that hauls out on fjord skerries on four broad flippers; its skull grows a steel-grey helm crest and a row of steel-tipped fin spines runs down its back.',
  inspiration: [
    'long-necked marine reptiles from the fossil record (neck and flippers only)',
    'old fjord sea-dragon tales and the brow guards of old iron helmets',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['fjord', 'sky-shelf'] },
  habitats: ['Fjord Isles outer skerries', 'Sky Shelf cloud lakes'],
  plan: 'longneck',
  motion: 'sways its long neck slowly and strikes down from above',
  typeLogic:
    'Dragon: a long serpentine neck, a ridge of dorsal fins and a swept crest spike. Metal: the brow blade and the spine tips are steel grey.',
  palette: { base: '#2F7A62', second: '#D7EAD0', accent: '#A3B4C0', extra: '#1D4A47' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'a long serpentine neck, a swept-back crest spike and a dorsal fin ridge',
    metal: 'steel-grey blades with straight edges and seams: the brow blade and the spine tips',
  },
  hook: 'a steel crest grown from the skull: a brow ridge swept back into a long blade',
  anchors: [
    'deep sea-green hide with a pale belly',
    'dark teal flippers with ray seams',
    'a row of dark fin spines with steel tips along the back and neck',
  ],
  eyes: 'stern, small and deep-set under the helm brow, steel-grey iris',
  stages: [
    {
      formId: formId('lindlet'),
      name: 'Lindbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dragon', 'metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'horns'],
    },
    {
      formId: formId('helmcrest'),
      name: 'Helmcrest',
      stage: 2,
      from: formId('lindlet'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'metal'],
      change: 'A developing crest and the emerging markings of Lindhelm',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'horns'],
    },
    {
      formId: formId('lindhelm'),
      name: 'Lindhelm',
      stage: 3,
      from: formId('helmcrest'),
      cls: 'xl',
      scale: 1,
      types: ['dragon', 'metal'],
      change:
        'single form: a heavy body on four flippers, a heavy body on four flippers, an upright neck rising from the chest to a big head with a steel brow blade, and a spined back',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Spirewhal (ice-horned whale) and Lancelk (steel tines); Lindhelm keeps a raised long neck and four flippers, no horn on the snout.',
    'Archetypes avoided: a blue long-necked ferry creature with a shell on its back; a lake monster with humps in the water.',
    'No shell and no saddle shape: the back carries only a low fin ridge.',
  ],
  nameNotes: 'Lind (an old word for a dragon) + helm.',
  alternates: ['Helmwyrm', 'Ringneck'],
  lore: 'Old ferrymen tapped their oars twice on the gunwale when a Lindhelm rose, and it would let the boat pass.',
};
