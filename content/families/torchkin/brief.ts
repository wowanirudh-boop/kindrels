import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('torchkin'),
  version: 1,
  concept:
    'A long-necked forge beast whose neck vents furnace heat like a chimney; an ember mane runs down the neck and grows taller each stage.',
  inspiration: [
    'high-pass llamas and giraffes (long neck, banana ears, split hooves)',
    'foundry chimneys and riveted flue stacks',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['terrace', 'iron-capital'] },
  habitats: ['Iron Capital foundry yards', 'terrace kiln villages'],
  plan: 'longneck',
  motion: 'sway idle with the mane flickering; strike attack, the neck snapping down like a bellows',
  typeLogic:
    'Fire throughout: the heat lives in the neck. The ember mane and tail tip carry the fire cue; the throat glows as it grows; the final neck is armoured into a vented chimney with a flame crest.',
  palette: { base: '#D8642C', second: '#F5E1C0', accent: '#FFC23A', extra: '#3E3230' },
  typeCueSlot: 'accent',
  shapeCues: { fire: 'teardrop flame tongues along the neck mane, the tail tip and the crest' },
  hook: 'an ember mane of flame tongues running down the back of the long neck',
  anchors: [
    'rust-orange coat with a cream muzzle, throat and belly',
    'long banana-shaped ears',
    'soot-dark split hooves with a seam',
  ],
  eyes: 'gentle, long-lashed and calm, two, set high on a narrow head; amber-dark iris',
  stages: [
    {
      formId: formId('torchkin'),
      name: 'Torchkin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change: 'base: a fluffy calf with a short neck, a big head and a small ember mane',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('torchlope'),
      name: 'Torchlope',
      stage: 2,
      from: formId('torchkin'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'long legs and a long neck mid-stride; the mane climbs higher in longer tongues and a glowing vent seam opens down the throat',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('torchstack'),
      name: 'Torchstack',
      stage: 3,
      from: formId('torchlope'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'a much taller, upright chimney neck and a heavier chest; soot armoured scute plates down the throat with gold glowing seams; the mane climbs onto the head as a flame crest',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoofed long-necks; keep the flame mane on the neck only, never on the back or legs.',
    'Archetypes avoided: a flaming-maned pony or unicorn; a fire camel with humps; a fire giraffe with spots.',
    'No spots or patches on the coat; the vent rings are only on the final neck.',
  ],
  nameNotes: 'Torch + kin; torch + (ante)lope; torch + (chimney) stack. Shared "torch" root.',
  alternates: ['Tindrama', 'Tallflue'],
  lore: 'Foundry crews keep a Torchstack in the yard; on cold mornings the whole street warms its hands at its neck.',
};
