import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ohmbarb'),
  version: 1,
  concept:
    'A plump pale-pink river catfish that senses and stings with charged barbels; it grows into a huge gulping catfish, or, in stagnant ruin cisterns, into a venom-spined one.',
  inspiration: [
    'electric catfish of slow tropical rivers (shocking organ, plump body, small adipose fin)',
    'venomous spined catfish of still pools (locking dorsal and pectoral spines)',
    'the glow of sparks jumping between two wires',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['canopy', 'iron-capital'] },
  habitats: [
    'river caves and mangrove river mouths of the Canopy Ruins',
    'vine-choked aqueducts and sinkhole pools',
    'stagnant ruin cisterns (Ohmspine only)',
    'Iron Capital flooded canals and factory outflow basins',
  ],
  plan: 'swimmer',
  motion: 'swim idle with a slow barbel sway; lunge attack (Ohmspine strikes with its spines)',
  typeLogic:
    'Normal: a soft, plain pink fish. Electric: its barbels carry the charge of an electric organ, shown as yellow spark tips and yellow lateral-line spots. Poison/water branch: still, fouled cistern water turns the fin spines into purple venom spines that drip acid green; it loses the sparks.',
  palette: {
    base: '#E2A9B4',
    second: '#F8EADF',
    accent: 'line: #F5CF2E (sparks); Ohmspine: #9A4CC8 (venom spines)',
    extra: 'line: #7B4C78 (plum fin edges, gape); Ohmspine: #B5D93A (acid drips)',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain rounded plump body with soft rounded fins',
    poison: 'tall purple spines and a serrated pectoral spike with acid-green drips',
  },
  hook: 'long fleshy barbels round a wide mouth; the main line tips its long pair with yellow sparks',
  anchors: [
    'pale shell-pink body with a cream belly and cream lips',
    'two-lobed tail with a dark trailing edge',
    'small adipose fin on the back and a gill seam behind the head',
    'yellow lateral-line spots (purple on Ohmspine)',
  ],
  eyes: 'round, small and set high on the broad head with yellow irises; Ohmspine has keen lidded eyes with acid-green irises',
  stages: [
    {
      formId: formId('ohmbarb'),
      name: 'Ohmbarb',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'electric'],
      change:
        'base: a plump catfish fry, mostly head, with a closed smile, two long spark-tipped barbels and a short chin barbel',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('ohmgulper'),
      name: 'Ohmgulper',
      stage: 2,
      from: formId('ohmbarb'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'electric'],
      change:
        'a deep heavy body and a huge open gulping mouth with tooth pads; the long barbel arches right over the head and crackles',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('ohmspine'),
      name: 'Ohmspine',
      stage: 2,
      from: formId('ohmbarb'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'water'],
      change:
        'a longer, sleeker body; the dorsal fin becomes three purple venom spines and the pectoral fin a serrated spike, both dripping acid green; the barbels droop and lose their sparks',
      anatomy: ['fins', 'tail', 'noLegs', 'stinger'],
      branchNote:
        'Regional branch (catalog slot ca-rb-04): reached only in Canopy Ruins when Ohmbarb levels up while resting in a stagnant ruin cistern.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other swimmers; the barbels and the two-lobed plum-edged tail keep it apart from round whale calves.',
    'Archetypes avoided: a fish that becomes a sea serpent (it stays a stout catfish); a flat brown whiskered mud fish with a blank face.',
    'No zigzag tail and no cheek circles: the electric cue lives only on the barbel tips and lateral spots.',
  ],
  nameNotes:
    'Catalog slot sh-2-55; form slots sh-2-55-a (Ohmbarb), sh-2-55-b (Ohmgulper), ca-rb-04 (Ohmspine). Ohm (electric unit) + barb (barbel); gulper for the gape; spine for the venom branch.',
  alternates: ['Ohmwhisk', 'Ohmfry'],
  lore: 'Fishers in the canals swear an Ohmgulper can tell a lie from the tremble of a line.',
};
