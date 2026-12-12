import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('chimarrow'),
  version: 2,
  concept:
    'A ghost shark of the flooded catacombs: a pale chimaera that glides on wide wing-like fins, stares with huge reflective eyes over a blunt rabbit-like snout, carries a venomous violet spine before its dorsal fin and trails a long rat-tail that frays into curling wisp.',
  inspiration: [
    'chimaeras (ghost sharks and ratfish): huge glassy eyes, a blunt rabbit-like snout, wing-like pectoral fins, a venomous dorsal spine and a whip-thin rat tail',
    'the wavy dark lateral-line canals that marble a chimaera head and flank',
    'will-o-the-wisp mist curling over flooded crypt water',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['flooded catacombs', 'dark reed mazes at dusk'],
  plan: 'swimmer',
  motion: 'slow gliding swim, sculling with the wing fins; lunges spine-first',
  typeLogic:
    'Poison: a venomous violet spine stands at the front of the dorsal fin. Ghost: pale silvery skin, glowing reflective eyes, no legs, and a rat-tail that frays into curling wisps.',
  palette: { base: '#DCD6E8', second: '#8F80B4', accent: '#A23FD6', extra: '#463A63' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'a tall violet venom spine leading the dorsal fin',
    ghost: 'a whip-thin tail that frays into three curling wisps; pale, glowing-eyed, floating',
  },
  hook: 'a tall violet venom spine at the front of its dorsal fin',
  anchors: [
    'pale silvery-lilac skin with dark wavy lateral lines',
    'big blunt head with a rounded rabbit-like snout',
    'wide dusky-lilac wing fins and a rat-tail that frays into wisps',
  ],
  eyes: 'glow, two, very large and reflective, set high on the blunt head; violet irises that shine like a deep-sea eye',
  stages: [
    {
      formId: formId('ashkit'),
      name: 'Ashkit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison', 'ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'noLegs', 'stinger', 'floating'],
    },
    {
      formId: formId('charmaw'),
      name: 'Embermaw',
      stage: 2,
      from: formId('ashkit'),
      cls: 's',
      scale: 1,
      types: ['poison', 'ghost'],
      change: 'A developing crest and the emerging markings of Chimarrow',
      anatomy: ['fins', 'tail', 'noLegs', 'stinger', 'floating'],
    },
    {
      formId: formId('chimarrow'),
      name: 'Chimarrow',
      stage: 3,
      from: formId('charmaw'),
      cls: 's',
      scale: 1,
      types: ['poison', 'ghost'],
      change:
        'single form: a gliding ghost shark with huge reflective eyes, wing fins, a violet venom spine and a wisp-frayed rat-tail',
      anatomy: ['fins', 'tail', 'noLegs', 'stinger', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other ghost swimmers (Tombcarp, a veil-tailed carp); Chimarrow has no veil fins or scales, only smooth skin, wing fins, a spine and a whip tail.',
    'Archetypes avoided: a candle, lamp or chandelier with a face or flame; a mushroom ghost; a toothy shark with a crescent tail.',
    'No flame anywhere: the glow is in the eyes, the ghost cue is the frayed wisp tail.',
  ],
  nameNotes:
    'Kept from the earlier lamp concept; it no longer fits the ghost shark (suggested renames for the owner: Chimarrow, Ratghast).',
  alternates: ['Chimarrow', 'Ratghast'],
  lore: 'Crypt divers who meet two pale shining eyes in the flooded vaults back away slowly: a Chimarrow turns its venom spine only on whatever follows it.',
};
