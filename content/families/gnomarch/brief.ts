import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gnomarch'),
  version: 1,
  concept:
    'The night beast of the sun-clock pillars: a colossal humped hyena-bear whose shoulder hump carries a slanted basalt gnomon; its shadow tells the hours.',
  inspiration: [
    'the sloping, heavy-shouldered build of hyenas and cave bears',
    'sundials and obelisk gnomons: a slanted blade and the hour lines its shadow sweeps',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the sun-clock pillars', 'the dune sea at night'],
  plan: 'heavy',
  motion: 'slow breathe idle; slam attack (the gnomon falls like a clock hand)',
  typeLogic:
    'Dark: it is the living shadow of the sun-clock, night-coloured, and walks only after the sun has set.',
  palette: { base: '#463A7A', second: '#EADFC4', accent: '#F0B43C', extra: '#221D33' },
  typeCueSlot: 'base',
  shapeCues: { dark: 'crescent-hooked claws and mane locks, a hooked gnomon blade, near-black indigo hide' },
  hook: 'a tall slanted faceted basalt gnomon blade rising from the shoulder hump, rimmed in gold',
  anchors: [
    'massive shoulder hump over a sloping back',
    'a sun-clock dial on the flank: an arc of gold hour ticks around a gold centre boss',
    'a thick bone-cream crescent mane around the neck',
    'bone-cream muzzle, belly, sabre fangs and hooked claws',
  ],
  eyes: 'glow, two, gold under a heavy brow ridge on a lowered head; a long muzzle with a dark nose and sabre fangs',
  stages: [
    {
      formId: formId('gnomlet'),
      name: 'Gnomroot',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dark'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('moundlord'),
      name: 'Moundlord',
      stage: 2,
      from: formId('gnomlet'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Gnomarch',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('gnomarch'),
      name: 'Gnomarch',
      stage: 3,
      from: formId('moundlord'),
      cls: 'colossal',
      scale: 1,
      types: ['dark'],
      change: 'single form: legendary',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy-plan beasts; the gnomon blade and hour lines are unique to it.',
    'Archetypes avoided: a dark wolf with a red mane; a bear with a ring on its chest; a black dog with horns and bone plates.',
    'The blade grows from the hump as bone, never as a worn object or a saddle.',
  ],
  nameNotes:
    'Slot sw-leg-01. Gnomon (the sundial blade) + -arch (ruler, also the arch of the shadow). Legendary: no shared family sound needed.',
  alternates: ['Gnomaw', 'Gloamdial'],
  lore: 'Pilgrims at the sun-clock pillars say the hours never end until Gnomarch lies down.',
};
