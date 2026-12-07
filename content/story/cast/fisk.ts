/** Speaker Lenora Fisk: Speaker of Iron Capital’s Assembly; careful and tired, she finds her courage late and uses all of it. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('fisk'),
  name: 'Speaker Lenora Fisk',
  factionId: factionId('assembly'),
  portrait: 'portrait/fisk',
  role: 'regional-lead',
  home: 'iron-capital',
  appears: ['iron-capital'],
  summary:
    'Speaker of Iron Capital’s Assembly; careful and tired, she finds her courage late and uses all of it.',
  voiceNote:
    'Formal and procedural; "the Assembly notes". Dry about her own caution. When she decides, she speaks plainly.',
  epilogue: [
    'The lottery is over. The depots are schools now. Most of them.',
    'Kasimir drafts our rules. They all have reasons.',
  ],
  sampleLines: [
    ['The Assembly has noted the lottery. The Assembly notes a great many things.'],
    ['Bring me the ledger and the records, and I will read them aloud. All of them.'],
    ["The motion to censure the Marshal carries. I never thought I'd say that."],
  ],
};
