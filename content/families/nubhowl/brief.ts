import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nubhowl'),
  version: 1,
  concept:
    'A mahogany-plum howler monkey whose throat sac swells a little more each stage, until its howl shakes the canopy.',
  inspiration: [
    'howler monkey and its enlarged, bearded throat that amplifies its dawn call',
    'temple bells and resonating gongs hung in overgrown ruins',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 3, regions: ['canopy', 'sky-shelf', 'first-wilds'] },
  habitats: [
    'rainforest canopy',
    'overgrown ruins',
    'vine-choked aqueduct',
    'windswept cloud-forest ledges (sky-shelf)',
    'ancient old-growth forest (first-wilds)',
  ],
  plan: 'climber',
  motion: 'slow sway idle; pounce attack (Nubthunder slams)',
  typeLogic:
    'Normal: a plain, social canopy primate whose power is simply its voice; no element is needed for a howl that carries for miles.',
  palette: { base: '#9A3D52', second: '#3A2632', accent: '#E3A86E', extra: '#D9707E' },
  typeCueSlot: 'accent',
  shapeCues: { normal: 'plain rounds: a round head, a round inflated throat sac and a soft pear body' },
  hook: 'the inflated tawny throat sac with a plum beard hanging below it, bigger each stage',
  anchors: [
    'mahogany-plum fur with a crown tuft',
    'dark plum-black face, hands and feet',
    'long prehensile tail curled at the tip with a bare grip pad',
  ],
  eyes: 'round (stage 1) then stern with amber irises; a brow ridge line over the eyes; a jutting dark muzzle',
  stages: [
    {
      formId: formId('nubhowl'),
      name: 'Nubhowl',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'base: a big-headed infant sitting on its haunches, hands on the ground, a small throat sac',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('nubbellow'),
      name: 'Nubbellow',
      stage: 2,
      from: formId('nubhowl'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'walks on all fours with the tail arched high; the sac and beard swell; adds long flank fur hanging from the belly',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('nubthunder'),
      name: 'Nubthunder',
      stage: 3,
      from: formId('nubbellow'),
      cls: 'l',
      scale: 1,
      types: ['normal'],
      change:
        'sits up tall with its head thrown back mid-howl, mouth open; the sac becomes a huge resonant ruff; adds a shoulder mane',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other primates (the stone knuckle-walker Outcrag); Nubhowl stays plum-furred with the throat sac as its only hook, no armour.',
    'Archetypes avoided: a monkey with a fiery tail; a pig-nosed angry monkey with a fist pose; a long-armed monkey with a hand-shaped tail.',
    'The sac is anatomy (a throat pouch in a warm tan), never a worn bib or collar.',
  ],
  nameNotes:
    'Catalog slot sh-3-23; form slots sh-3-23-a (Nubhowl), sh-3-23-b (Nubbellow), sh-3-23-c (Nubthunder). Nub (small, a little knob of a throat) + howl; bellow; thunder. Shared sound: the call grows louder each stage.',
  alternates: ['Hootmonk', 'Hollerbeard'],
  lore: 'Ruin keepers say the old temple bells were cast to answer a Nubthunder at dawn.',
};
