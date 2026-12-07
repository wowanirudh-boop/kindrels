// Catalog slot: sh-3-31; forms: jutpup=sh-3-31-a, jutmire=sh-3-31-b, jutfloe=sh-3-31-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jutpup'),
  version: 1,
  concept:
    'A mud-flat walrus that digs clams in cold tidal mud: tusks of clear ice that grow each stage, a mud-caked flat-bottomed body, a bristly whisker pad; the final wears a hexagonal ice-floe crust on its back.',
  inspiration: [
    'walruses (tusks, bristled muzzle pad, fore flippers that prop the chest)',
    'cold tidal mud flats and clam digging',
    'hexagonal pack-ice floes and frost-heaved mud',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 4,
    regions: ['starwell', 'tidewater', 'fjord', 'iron-capital'],
  },
  habitats: [
    'Starwell cold-night tidal mud by the salt coast',
    'Tidewater mud flats',
    'Fjord Isles ice shelves',
    'Iron Capital harbour mud',
  ],
  plan: 'pinniped',
  motion: 'breathe idle, heavy and slow; slam attack (it heaves its chest and tusks down)',
  typeLogic:
    'Ice: its tusks are clear ice and the final grows a hexagonal floe crust. Terra: it lives in tidal mud; its underside is caked with mud and its body sits flat on the ground like a mound.',
  palette: { base: '#A9C6D3', second: '#7A5E48', accent: '#DDF5FF', extra: '#F1E3CF' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'clear faceted ice tusks; hexagonal ice-floe plates on the final',
    terra: 'a flat-bottomed mound body resting on the ground, caked in brown mud',
  },
  hook: 'clear ice tusks that grow longer each stage',
  anchors: [
    'icy blue-grey hide with a brown mud-caked underside',
    'cream bristled whisker pad',
    'small wide eyes high on the head',
  ],
  eyes: 'wide, two, small and high on the head behind the whisker pad',
  stages: [
    {
      formId: formId('jutpup'),
      name: 'Jutpup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice', 'terra'],
      change: 'base: a round walrus pup with a big whisker pad, two short ice tusk nubs and a muddy belly',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('jutmire'),
      name: 'Jutmire',
      stage: 2,
      from: formId('jutpup'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'a long heavy body; the tusks grow to the ground and the mud cake climbs up its flanks in dried plates',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('jutfloe'),
      name: 'Jutfloe',
      stage: 3,
      from: formId('jutmire'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'terra'],
      change: 'a massive bull with long faceted tusks; a crust of hexagonal ice-floe plates covers its back',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a round white seal pup with a horn, and a big tusked walrus with a white moustache; this line is icy blue-grey with brown mud and clear ice tusks, no moustache.',
    'Not a turtle: the floe plates are flat hexagons lying on the back of a flippered body, never a dome reaching the ground.',
  ],
  nameNotes: 'Jut (tusks jut out) + pup; jut + mire (mud); jut + floe (ice floe).',
  alternates: ['Tuskmire', 'Floetusk'],
  lore: 'On cold nights a Jutfloe herd lies so still in the mud that the floe plates on their backs are mistaken for an ice field.',
};
