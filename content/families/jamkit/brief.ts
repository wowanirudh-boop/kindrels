// Catalog slot: sh-3-31; forms: jamkit=sh-3-31-a, jamgnaw=sh-3-31-b, jamlodge=sh-3-31-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jamkit'),
  version: 2,
  concept:
    'A frost beaver of the cold tidal creeks that dams them with ice and mud: clear ice incisors, a flat mud-dark paddle tail, frost-tipped fur; the adult sits up to gnaw ice blocks and the giant carries a lodge of frozen mud and willow sticks on its back.',
  inspiration: [
    'beavers (paddle tail, orange chisel incisors, sitting up to gnaw, lodges of sticks and mud)',
    'the extinct giant beaver of the ice age, the size of a bear',
    'ice jams and frozen mud dams on winter creeks',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 4,
    regions: ['starwell', 'tidewater', 'fjord', 'iron-capital'],
  },
  habitats: [
    'Starwell cold-night creeks by the salt coast',
    'Tidewater mud flats and dams',
    'Fjord Isles ice-jammed streams',
    'Iron Capital harbour sluices',
  ],
  plan: 'quadruped',
  motion: 'breathe idle; the kit pounces, the adult strikes with its incisors, the giant slams',
  typeLogic:
    'Ice: its incisors are clear ice, its fur is frost-tipped, and it gnaws and stacks ice blocks. Terra: it digs and packs river mud; its paws and paddle tail are mud-dark and the giant carries a lodge of frozen mud on its back.',
  palette: { base: '#6F8FA0', second: '#3B2F2B', accent: '#DDF6FF', extra: '#B9895C' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'two clear faceted ice incisors; frost tufts along the back; an ice block (adult) and ice shards in the lodge (giant)',
    terra: 'mud-dark paws and paddle tail; a mound of frozen mud and sticks on the giant’s back',
  },
  hook: 'clear ice incisors that grow into chisels',
  anchors: [
    'frost blue-grey fur with pale frost tufts on the back',
    'a broad flat mud-dark paddle tail with scale seams',
    'small round ears and a blunt muzzle with a dark nose',
  ],
  eyes: 'round on the kit, keen on the adult, stern on the giant; dark iris',
  stages: [
    {
      formId: formId('jamkit'),
      name: 'Jamkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice', 'terra'],
      change: 'base: a round kit on all fours, two small ice incisors, a flat paddle tail lying behind',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jamgnaw'),
      name: 'Jamgnaw',
      stage: 2,
      from: formId('jamkit'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'sits upright on its big hind feet and paddle tail, forepaws raised to gnaw an ice block; longer incisors',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jamlodge'),
      name: 'Jamlodge',
      stage: 3,
      from: formId('jamgnaw'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'a bear-sized giant on all fours, head low and forward with long chisel incisors; a lodge of frozen mud, willow sticks and ice shards is built on its back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Concept repeats avoided: not a walrus or seal (Kragtitan, Lazepup, Gusherpup); not the wolverine (Kryokit) or the musk ox (Quarrox).',
    'Archetypes avoided: a buck-toothed cartoon beaver with a hard hat or tools; no worn items, the lodge is mud and sticks it builds.',
    'Not a turtle: the lodge is a ragged mound with sticks poking out, on a furry body standing on four legs.',
  ],
  nameNotes: 'Jam (an ice jam, a dam) + kit (a young beaver); jam + gnaw; jam + lodge.',
  alternates: ['Damgnaw', 'Floekit'],
  lore: 'Creek folk say a Jamlodge never sleeps in the lodge it builds: it carries its first one on its back and builds the next for its kits.',
};
