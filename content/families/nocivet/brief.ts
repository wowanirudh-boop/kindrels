import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nocivet'),
  version: 2,
  concept:
    'A smoke-grey night-canopy genet whose pale flank spots wax into silver-white crescent moons; at the last stage it sits up like a watcher on a branch and its silver-banded tail coils into a full moon.',
  inspiration: [
    'genets and civets: long low body, pointed snout, tall ears, long banded tail',
    'moon phases: a spot, a crescent, a full circle',
    'a cat-sized hunter sitting motionless on a high branch, watching the forest floor by moonlight',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['night canopy branches', 'hollow trunks'],
  plan: 'quadruped',
  motion:
    'breathe idle with a tail sway (Nocivet), sway idle (Shadivet, Umbrivet); pounce (Nocivet) and lunge (Shadivet, Umbrivet)',
  typeLogic:
    'Dark: a smoky nocturnal ambusher with crescent markings and a hooked tail. Psychic joins at the last stage, when the tail closes round a pale full-moon disc and the eyes glow lilac.',
  palette: { base: '#5D586C', second: '#C4BED0', accent: '#EEF1F8', extra: '#A47CC8' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'silver-white crescent-moon flank marks on smoke-grey fur and a tail that hooks up over the back',
    psychic:
      'the tail coiled into a full circle round a pale moon disc with a lilac crescent; glowing lilac eyes',
  },
  hook: 'a long silver-banded tail that rises in a hook and finally coils round a full moon behind a sitting genet',
  anchors: [
    'smoke-grey fur with lavender-grey underparts, lip and spots',
    'tall rounded ears with pale insides',
    'spots that become silver-white crescents; a silver-banded tail',
  ],
  eyes: 'big round night eyes with lilac irises at stage 1, keen at stage 2, glowing lilac at stage 3',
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
        'long, low stalking body with a pointed snout; the spots become silver-white crescents; longer tail hook',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('umbrivet'),
      name: 'Umbrivet',
      stage: 3,
      from: formId('shadivet'),
      cls: 'l',
      scale: 1,
      types: ['dark', 'psychic'],
      change:
        'sits up on its haunches with the head high and a pale throat ruff; the silver-banded tail is raised behind and coils into a full circle round a pale moon disc',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other dark quadrupeds and the upright masked genet thief; keep the banded tail and the sitting moon-coil pose as the hook, never a flame or a scythe.',
    'Archetypes avoided: a sleek black cat or fox standing tall with glowing yellow or gold rings on its ears, legs and tail (here the coat is smoke-grey, the markings silver-white crescents, no rings on ears or legs, and the final form sits); a red-tufted dark fox; a black panther with a jewel.',
    'No forehead marks and no gold or yellow on the coat: the moon motif lives on the flanks, the haunch and the tail only.',
  ],
  nameNotes: 'Nocturnal + civet; shadow + civet; gloaming + civet. Shared "-ivet" ending.',
  alternates: ['Moonet', 'Duskgenet'],
  lore: 'Canopy folk count the crescents on a Shadivet to tell its age, one per moon it has hunted under.',
};
