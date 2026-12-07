// Catalog slot: ic-x3-07 (forms ic-x3-07-a, ic-x3-07-b, ic-x3-07-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('scrapmutt'),
  version: 1,
  concept:
    'A foundry terrier with a coat of wiry steel-wool curls and a row of brass rivet bosses along its spine that grow into bevelled plates.',
  inspiration: [
    'wire-haired working terriers and their bearded muzzles',
    'riveted boiler plate and the brass boss heads on foundry doors',
    'a broad mastiff guarding a yard gate',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['foundry yards', 'scrap heaps by the canals', 'capital wards back alleys'],
  plan: 'quadruped',
  motion:
    'Scrapmutt and Stampmutt bob with the tail up and lunge; Sentrymutt breathes heavily and slams with its plated shoulders',
  typeLogic:
    'Metal for the riveted spine and steel-wool coat; Normal for a plain, loyal working dog with nothing elemental about it.',
  palette: { base: '#7D8DA0', second: '#EFE4CB', accent: '#C9A040', extra: '#3B3F4C' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'round brass rivet bosses with ring seams, growing into straight-edged bevelled plates',
    normal: 'a plain, rounded dog body with soft wiry tufts',
  },
  hook: 'a row of brass rivet bosses along the spine, ringed at stage 1 and 2, bevelled plates at stage 3',
  anchors: [
    'steel blue-grey wiry coat with curl seams and a spiky belly fringe',
    'cream bearded muzzle with a charcoal nose',
    'upright pointed ears and an upright stub tail',
  ],
  eyes: 'keen with brass irises under wiry brows; alert, a little stubborn',
  stages: [
    {
      formId: formId('scrapmutt'),
      name: 'Scrapmutt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'normal'],
      change: 'base: a square little terrier with a big bearded head and three ringed rivet bosses',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('stampmutt'),
      name: 'Stampmutt',
      stage: 2,
      from: formId('scrapmutt'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'normal'],
      change: 'a lean, long-legged working dog mid-stride; the bosses run from neck to tail; adds wiry brows',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('sentrymutt'),
      name: 'Sentrymutt',
      stage: 3,
      from: formId('stampmutt'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'normal'],
      change:
        'a broad, low mastiff with a heavy jowled beard; the bosses have grown into bevelled plates and a plate guards each shoulder',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the slate-ridged yak also carries a row of back plates; keep these round rivets and bevelled plates, never a stepped ridge.',
    'Archetypes avoided: a small brown fox with a cream ruff; a mechanical robot dog; a dog with a spiked collar.',
    'No collar, tag or harness: the plates grow out of the coat.',
  ],
  nameNotes:
    'Scrap + mutt; stamp (press stamping) + mutt; sentry + mutt. Shared "-mutt" ending ties the line.',
  alternates: ['Rivetcur', 'Bossbark'],
  lore: 'Foundry crews leave the yard gate unlocked when a Sentrymutt sleeps across it.',
};
