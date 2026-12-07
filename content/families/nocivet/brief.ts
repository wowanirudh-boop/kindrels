import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nocivet'),
  version: 1,
  concept:
    'A night-canopy genet whose pale flank spots wax into crescent moons; its ringed tail coils into a full moon at the last stage.',
  inspiration: [
    'genets and civets: long low body, pointed snout, tall ears, long banded tail',
    'moon phases: a spot, a crescent, a full circle',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['night canopy branches', 'hollow trunks'],
  plan: 'quadruped',
  motion: 'breathe idle with a tail sway; pounce (Nocivet) and lunge (Shadivet, Gloamivet)',
  typeLogic:
    'Dark: a nocturnal ambusher with crescent markings and a hooked tail. Psychic joins at the last stage, when the tail closes into a circle and the eyes glow lilac.',
  palette: { base: '#3A3350', second: '#CFC5DC', accent: '#E9C35E', extra: '#A47CC8' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'gold crescent-moon flank spots and a tail that hooks up over the back',
    psychic: 'the tail coiled into a full circle; lilac glowing eyes and lilac-tipped mane',
  },
  hook: 'a long pale-ringed tail that rises in a hook and finally coils into a full moon-circle',
  anchors: [
    'plum-charcoal fur with pale lavender underparts and lip',
    'tall rounded ears with lilac insides',
    'spots that become gold crescents',
  ],
  eyes: 'big round night eyes with gold irises at stage 1, keen at stage 2, glowing lilac at stage 3',
  stages: [
    {
      formId: formId('nocivet'),
      name: 'Nocivet',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change: 'base: a big-eared genet kitten with pale spots and a ringed tail curling up',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('shadivet'),
      name: 'Shadivet',
      stage: 2,
      from: formId('nocivet'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'long, low stalking body with a pointed snout; the spots become gold crescents; longer tail hook',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('gloamivet'),
      name: 'Gloamivet',
      stage: 3,
      from: formId('shadivet'),
      cls: 'l',
      scale: 1,
      types: ['dark', 'psychic'],
      change:
        'stands tall with the head raised; adds a lilac-tipped dorsal mane; the gold-ringed tail coils into a circle',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other dark quadrupeds; keep the ringed tail as the hook, never a flame or a scythe.',
    'Archetypes avoided: a black fox with a gold ring on the forehead; a red-tufted dark fox; a black panther with a jewel.',
    'No forehead marks: the moon motif lives on the flanks and the tail only.',
  ],
  nameNotes: 'Nocturnal + civet; shadow + civet; gloaming + civet. Shared "-ivet" ending.',
  alternates: ['Moonet', 'Duskgenet'],
  lore: 'Canopy folk count the crescents on a Shadivet to tell its age, one per moon it has hunted under.',
};
