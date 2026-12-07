import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('purlgob'),
  version: 1,
  concept:
    'A waterfall-climbing goby of the gravity waterfall that falls up: a stout fish that grips wet stone with a sucker disc of fused belly fins and inches upstream, growing into a heavy lungfish-like climber with a tall fin sail.',
  inspiration: [
    'waterfall-climbing gobies that inch up cliffs on a sucker disc of fused pelvic fins',
    'lungfish and their fleshy lobed fins',
    'the purl of water running over stone',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the gravity waterfall that falls up', 'wet stone ledges and splash pools on the low islands'],
  plan: 'swimmer',
  motion: 'slow swim idle, settling on its disc; lunge attack (Purlspout slams)',
  typeLogic:
    'Water: a fish of the up-falling waterfall, with fan fins, a rounded tail fan and long curving lines; it climbs by clinging, never by flying.',
  palette: { base: '#2E9C9A', second: '#F1E6C8', accent: '#A6E6DC', extra: '#EE8748' },
  typeCueSlot: 'base',
  shapeCues: {
    water:
      'fins, drops and long curves: fan fins with rays, a tall curved sail and a rounded tail fan in teal',
  },
  hook: 'a tall rayed sail fin with a coral eyespot on a stout goby that sits on a round sucker disc',
  anchors: [
    'teal body with a cream belly and coral spots',
    'eyes set high on top of a big round head with puffy cheeks',
    'a cream sucker disc under the chest',
    'pale aqua fins with rays and a coral eyespot on the sail',
  ],
  eyes: 'round, set close together on top of the head (a goby’s high eyes), coral irises; a wide lipped mouth',
  stages: [
    {
      formId: formId('purlgob'),
      name: 'Purlgob',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change: 'base: a stout big-headed goby on its sucker disc with a small rounded sail fin and an eyespot',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('purlgill'),
      name: 'Purlgill',
      stage: 2,
      from: formId('purlgob'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'tilts head-up as if climbing the waterfall; the sail grows tall with spines, and the gill covers open into frilled gill fans',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('purlspout'),
      name: 'Purlspout',
      stage: 3,
      from: formId('purlgill'),
      cls: 'l',
      scale: 1,
      types: ['water'],
      change:
        'a heavy lungfish-like climber: the sail runs the whole back, and the pectoral fins become fleshy lobed fins that brace it on the stone',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Never a sea serpent or a dragon: the body stays a stout, short fish with a big round head, no long neck, no horns, no whiskers and no coils.',
    'Nearest roster forms: Narwee and Spirewhal (swimmer). Purlgob is a big-headed goby with its eyes on top, sitting on a sucker disc under a sail fin, not a smooth whale.',
    'Archetypes avoided: a carp that leaps a waterfall and becomes a dragon; a flat-faced fish with a crown fin and a face like a gem.',
  ],
  nameNotes: 'Purl (water running over stone) + goby; purl + gill; purl + spout.',
  alternates: ['Pebblegob', 'Plungoby', 'Purlfin'],
  lore: 'Children on the low islands race Purlgob up the gravity waterfall; the fish always wins, because it only ever has to climb down.',
};
