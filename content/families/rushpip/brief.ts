// Catalog slot: sh-3-30 (sh-3-30-a, sh-3-30-b, sh-3-30-c, sk-rb-06)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rushpip'),
  version: 1,
  concept:
    'A sky-blue swift that nests under the gondola cars and lives on the wind; its scythe wings grow longer each stage until it can sleep aloft.',
  inspiration: [
    'alpine and common swifts: sickle wings, forked tails, tiny clinging feet, a wide gape',
    'gondola cables and the gusts that sweep between floating islands',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 4,
    regions: ['canopy', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['nests under gondola cars and cable pylons', 'open sky between islands'],
  plan: 'avian',
  motion: 'Rushpip bobs on its perch; the later stages hover and swoop',
  typeLogic:
    'Air: a bird that almost never lands; every stage is built around long scythe wings and a forked tail. The branch Rushdiver turns Water when it learns to dive through the gravity waterfall: its tail becomes a finned paddle.',
  palette: { base: '#6BA8DC', second: '#F2EEE2', accent: '#2E4170', extra: '#E3B341' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'long crescent scythe wings with dark navy primaries, and a forked tail',
    water: 'a teardrop diving body and a finned paddle tail with fin rays',
  },
  hook: 'long scythe-crescent wings with navy primaries that reach far past the tail',
  anchors: [
    'sky-blue back with a cream throat and chest',
    'small gold bill with a wide gape line',
    'forked tail',
  ],
  eyes: 'round, dark and alert, set high at the front of a flat-crowned head',
  stages: [
    {
      formId: formId('rushpip'),
      name: 'Rushpip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air'],
      change:
        'base: a round fledgling perched on tiny gold feet, its long scythe wings folded and crossing past a short forked tail',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('rushwing'),
      name: 'Rushwing',
      stage: 2,
      from: formId('rushpip'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change:
        'takes to the air: a slim torpedo body, one scythe wing up and one down mid-beat, a long forked tail',
      anatomy: ['beak', 'wings', 'legs', 'floating'],
    },
    {
      formId: formId('rushgale'),
      name: 'Rushgale',
      stage: 3,
      from: formId('rushwing'),
      cls: 'l',
      scale: 1,
      types: ['air'],
      change:
        'climbs steeply with both huge scythe wings raised in a crescent V; adds swept-back gale crest plumes; streamer tail',
      anatomy: ['beak', 'wings', 'legs', 'floating'],
    },
    {
      formId: formId('rushdiver'),
      name: 'Rushdiver',
      stage: 3,
      from: formId('rushwing'),
      cls: 'l',
      scale: 1,
      types: ['water'],
      change:
        'a deeper water-blue diver: folds its scythe wings back like a dart and plunges head first; the forked tail becomes a finned paddle',
      anatomy: ['beak', 'wings', 'legs', 'fins', 'floating'],
      branchNote:
        'Suggested condition: evolves from Rushwing when it levels up while flying through the gravity waterfall on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (avian, navy and white): Rushpip stays sky blue with a tiny bill; no banded beak.',
    'Archetypes avoided: a small blue swallow with a red face (no red anywhere); a storm bird with lightning feathers.',
    'Rushdiver must stay a bird: wings and bill kept, only the tail becomes finned.',
  ],
  nameNotes:
    'Rush (a rushing gust) + -pip (a small one); rush + wing; rush + gale; rush + diver (it dives the waterfall). Shared morpheme "rush".',
  alternates: ['Rushkit', 'Rushdart', 'Rushplunge'],
  lore: 'Gondola crews say a cable is safe while Rushpips nest under the car; they leave a day before a cable fails.',
};
