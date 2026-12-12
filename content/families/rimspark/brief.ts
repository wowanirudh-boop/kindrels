// Catalog slot: sk-x1-01 (sk-x1-01)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rimspark'),
  version: 1,
  concept:
    'A lodestone crab that clings to the rims of floating islands; its claws are blocks of magnetite that spark when they snap shut.',
  inspiration: [
    'rock crabs and their angular, faceted carapaces',
    'lodestone (natural magnetite) and iron filings standing up on a magnet',
    'a spark gap closing between two electrodes',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['island rims', 'the undersides of floating ledges'],
  plan: 'crustacean',
  motion: 'breathe idle (claws tick open and shut); strike attack (a snapping spark)',
  typeLogic:
    'Rock: an angular slate carapace of stone plates and claws of raw magnetite. Electric: the magnetite holds a charge, iron filings bristle on the claws and a yellow spark jumps when the pincers close.',
  palette: { base: '#5E7FA6', second: '#B4C6DC', accent: '#FFD84A', extra: '#3A3F4E' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a yellow spark jumping across the closing pincer gap; bristling iron-filing spikes',
    rock: 'an angular faceted stone carapace and blocky magnetite claws',
  },
  hook: 'two blocky magnetite claws raised high, a yellow spark between the pincer tips',
  anchors: [
    'slate-blue domed carapace ringed with short stone spikes',
    'charcoal magnetite block claws',
    'big eyes on stalks over pale mouthparts',
    'pale slate jointed legs',
  ],
  eyes: 'bead eyes on stalks with yellow irises; small mouthparts under the carapace rim',
  stages: [
    {
      formId: formId('rimvolt'),
      name: 'Rimvolt',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['electric', 'rock'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('flashrim'),
      name: 'Flashrim',
      stage: 2,
      from: formId('rimvolt'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'rock'],
      change: 'A developing crest and the emerging markings of Rimspark',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('rimspark'),
      name: 'Rimspark',
      stage: 3,
      from: formId('flashrim'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'rock'],
      change:
        'single form: a wide faceted crab on jointed legs, the near magnetite claw raised and sparking, the far claw low and guarding',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a crab carrying a shell or a rock on its back, and a crab with one giant hammer claw. Rimspark has two block claws of similar build and its carapace is the rock.',
    'No battery or magnet horseshoe shapes: the magnetite is raw angular stone.',
    'Archetypes avoided: a red river crab with bubbles; a crab with a hermit shell; a robot crab.',
  ],
  nameNotes: 'Rim (it lives on island rims) + spark.',
  alternates: ['Rimclaw', 'Rimlode'],
  lore: 'Gondola crews follow the sparks of Rimsparks along the island edges on foggy nights.',
};
