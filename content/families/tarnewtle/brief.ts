import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tarnewtle'),
  version: 2,
  concept:
    'A canal-sludge newt of the Iron Capital: warty plum skin with an oily sheen, lime poison glands along its back and behind its eyes. It grows into a huge loose-skinned hellbender; in the Canal Ward gardens, where plants clean the water, it grows over with moss and ferns instead.',
  inspiration: [
    'rough-skinned newts and efts (toxic skin, parotoid glands, big eyes)',
    'hellbenders (flat head, loose skin folds along the flanks, paddle tail)',
    'oil sheen on polluted canal water; moss and ferns on old canal walls',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 3,
    regions: ['tidewater', 'terrace', 'iron-capital'],
  },
  habitats: ['Iron Capital canals and sluices', 'Tidewater brackish ditches', 'Terrace paddy drains'],
  plan: 'saurian',
  motion: 'breathe idle (the throat pulses); lunge attack',
  typeLogic:
    'Poison: toxic skin and lime glands that ooze. Dark: it lurks in black canal sludge under bridges at night. The regional branch is grass: in clean garden water its skin feeds moss and ferns, and the glands go quiet.',
  palette: { base: '#4A3558', second: '#B8D85A', accent: '#8CE04A', extra: '#2A2033' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'staggered lime warts along a dorsal ridge, a parotoid gland behind the eye, toxic green spots',
    dark: 'deep plum skin with an oily sheen, dark hooked claws, a low lurking crouch',
    grass: 'a moss mantle over the back with a crest of fern fronds and sprouts',
  },
  hook: 'a low dorsal ridge studded with staggered lime poison warts, with a lime parotoid gland behind the eye (fern fronds on the garden branch)',
  anchors: [
    'deep plum warty skin with toxic green spots and a lime belly',
    'flat newt head with a lime parotoid gland behind the eye',
    'deep paddle tail and splayed clawed legs',
  ],
  eyes: 'round and big on the eft, lidded on the later stages; toxic green irises',
  stages: [
    {
      formId: formId('tarnewtle'),
      name: 'Tarnewtle',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'dark'],
      change:
        'base: a small eft propped up on straight forelegs, head held high, with big eyes, a short wart ridge on its back and the tail tip curled',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('tarslink'),
      name: 'Tarslink',
      stage: 2,
      from: formId('tarnewtle'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'dark'],
      change:
        'long and slinking with the head held low to the ground and the tail raised in a high warning arch over the back; the wart ridge runs from neck to tail and the first skin fold shows on the flank',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('tarwarden'),
      name: 'Tarwarden',
      stage: 3,
      from: formId('tarslink'),
      cls: 'l',
      scale: 1,
      types: ['poison', 'dark'],
      change:
        'a massive hellbender pressed flat to the ground on wide-splayed legs: loose wrinkled skin folds along the flanks, a higher wart ridge, and the broad flat head reared up in a wide gape with a heavy lower jaw',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('tarthicket'),
      name: 'Tarthicket',
      stage: 3,
      from: formId('tarslink'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'the same giant newt high-walking on straightened legs, tail trailing to the ground, grown over with a moss mantle; the gland crest becomes a crest of fern fronds, sprouts on the head',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Iron Capital only (regional branch): evolves while living in the Canal Ward garden water.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Zapsand (low lizard, but sandstone plates and a glass bolt); Sandsift line (no legs).',
    'Archetypes avoided: a smiling blue axolotl with gill fronds; a fire salamander with a flame tail; a frog. No external gills, no flame, no frills on the head.',
  ],
  nameNotes:
    'Tar + newt + -le (the plain Tarnewt reads as one syllable to the name checker); tar + slink; tar + warden; tar + thicket. All share the Tar- prefix.',
  alternates: ['Tarbender', 'Sludgeft', 'Tarmoss'],
  lore: 'Lock keepers leave the sluice gates to the Tarwarden at night; nothing that drinks from its canal comes back.',
};
