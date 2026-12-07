import { defineArt } from '../../../../../content/_lib';
import { FIXTURE_PROVENANCE } from '../../provenance';

const art = (formId: string) =>
  ({
    formId,
    familyId: 'reed-pup',
    plan: 'quadruped',
    size: { cls: 's', scale: 1 },
    palette: { base: '#6a8f4e', second: '#e8dcb0', accent: '#2f5d7a' },
    pieces: [{ id: 'body', bone: 'body', z: 1, prims: [{ k: 'ellipse', d: [0, 0, 40, 24], fill: 'base' }] }],
    eyes: { style: 'round', at: [[20, -10]], size: 4 },
    sockets: {
      ground: [0, 24],
      center: [0, 0],
      head: [20, -10],
      mouth: [28, -4],
      cast: [20, -20],
      status: [0, -30],
    },
    motion: { idle: 'breathe', tempo: 1, amp: 1, attack: 'pounce' },
    anatomy: ['jaws', 'legs', 'tail'],
    hook: 'reed-blade ears',
    provenance: { ...FIXTURE_PROVENANCE, method: 'code-vector' },
  }) as const;

export const ART = defineArt({ ...FIXTURE_PROVENANCE, method: 'code-vector' }, [
  art('reed-pup'),
  art('reed-hound'),
]);
