// Catalog slot: sh-1-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lockantler'),
  version: 1,
  concept:
    'An iron-grey elk of the fjord birchwoods whose antlers grow as straight steel lances and whose shoulders are shingled with riveted plates.',
  inspiration: [
    'bull elk and moose of northern forests (long legs, a heavy shoulder hump, a throat bell)',
    'jousting lances and riveted iron plate',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'sky-shelf'],
  },
  habitats: ['birch forests above the fjords', 'iron-red bog meadows', 'mountain passes'],
  plan: 'ungulate',
  motion: 'breathes with a slow head toss; lunges antlers first',
  typeLogic:
    'Metal: straight-edged steel tines with ring bands, bevelled riveted plates on the shoulders; the coat stays a living iron-grey fur.',
  palette: { base: '#7E8EA3', second: '#3C4554', accent: '#D3DCE6', extra: '#C2953E' },
  typeCueSlot: 'accent',
  shapeCues: { metal: 'straight lance tines with ring bands; bevelled shoulder plates with brass rivets' },
  hook: 'antlers grown as straight steel lances, tines all pointing forward like a couched charge',
  anchors: [
    'iron-grey coat with a slate mane and legs',
    'riveted steel plates shingled over the shoulder hump',
    'a heavy elk muzzle and a throat bell',
  ],
  eyes: 'stern, set high under the antler bases',
  stages: [
    {
      formId: formId('lockcalf'),
      name: 'Lockcalf',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('keytine'),
      name: 'Keytine',
      stage: 2,
      from: formId('lockcalf'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'A developing crest and the emerging markings of Lockantler',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('lockantler'),
      name: 'Lockantler',
      stage: 3,
      from: formId('keytine'),
      cls: 'l',
      scale: 1,
      types: ['metal'],
      change:
        'single form: a tall bull elk with lance antlers lowered half-forward and riveted shoulder plates',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line are woolly pack-yaks with slate ledges; Lockantler is sleek, long-legged and its hook is the antlers.',
    'Archetypes avoided: a reindeer with a glowing nose; a deer with crystal or tree antlers; a stag with a flaming mane.',
    'No riding gear or harness: the plates are its own scales.',
  ],
  nameNotes: 'Lock (riveted, locked plates) + antler; the antlers grow as lances.',
  alternates: ['Tinestag', 'Ironmoose'],
  lore: 'Smiths in the fjord forges keep shed Lockantler tines; no hammer has ever bent one.',
};
