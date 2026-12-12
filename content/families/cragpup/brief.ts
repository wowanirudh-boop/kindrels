import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cragpup'),
  version: 1,
  concept:
    'A rock seal of the delta breakwaters: a pebble-spotted grey pup whose nape grows a cap of beach stones, becoming a huge bull wearing a barnacle-crusted mantle of angular rock plates over its neck and shoulders.',
  inspiration: [
    'grey seal pups and the heavy, roman-nosed grey seal bulls of rocky coasts',
    'barnacle-crusted breakwater boulders and shingle beaches at low tide',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 3, regions: ['tidewater', 'fjord', 'sky-shelf'] },
  habitats: ['breakwaters below the tidal lighthouse', 'shingle spits of the delta mouth', 'fjord skerries'],
  plan: 'pinniped',
  motion: 'breathe idle with a slow chest heave; slam attack (the bull drops its plated neck like a boulder)',
  typeLogic:
    'Rock: the seal hauls out on stone so long that pebbles set into its hide; the angular plates carry the Rock cue in sand-grey stone.',
  palette: { base: '#968C84', second: '#EEE6D8', accent: '#C7B38C', extra: '#4A403C' },
  typeCueSlot: 'accent',
  shapeCues: { rock: 'angular faceted stone plates and pebble spots with flat bevels' },
  hook: 'angular stone plates set into the nape: a small pebble cap on the pup, a barnacled rock mantle on the bull',
  anchors: [
    'warm grey hide with sand-coloured pebble spots',
    'cream muzzle and belly with a dark nose',
    'clawed fore flippers with digit seams',
  ],
  eyes: 'wide (big, dark and wet) on the pup; keen and heavier-lidded on the bull; two, set forward above the muzzle',
  stages: [
    {
      formId: formId('cragpup'),
      name: 'Cragpup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a round, plump pup raised on its fore flippers with a cap of three pebble plates on the nape',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('cragruff'),
      name: 'Cragruff',
      stage: 2,
      from: formId('cragpup'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Cragmantle',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('cragmantle'),
      name: 'Cragmantle',
      stage: 3,
      from: formId('cragruff'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'a huge bull with a thick, raised neck and a long roman nose; the pebble cap spreads into a mantle of angular plates over neck and shoulders, crusted with barnacles (new feature)',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the hippo line (Cobblecalf) also carries stone plates; keep the seal low and tapering with flippers, plates only on the neck and shoulders.',
    'Archetypes avoided: a white seal with a horn on its head; a walrus with tusks; a sea lion balancing a ball. No horn, no tusks, no ice.',
    'The plates are faceted stone, never a shell or a cape; the pup keeps a round body so it never reads as a rock with a face.',
  ],
  nameNotes: 'Crag (rough rock) + pup; crag + mantle (the plated shoulders). Shared sound: "crag".',
  alternates: ['Shinglepup', 'Bouldbull'],
  lore: 'Fishers on the breakwater count the barnacles on a Cragmantle’s mantle to tell how many winters it has hauled out there.',
};
