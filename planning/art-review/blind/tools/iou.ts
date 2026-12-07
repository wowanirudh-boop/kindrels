import { families } from '/home/user/kindrels/tools/art-review/collect';
import { silhouetteIoU } from '/home/user/kindrels/src/engine/art-render';
export function run() { const fs = families(); const out: any[] = [];
  const reps = fs.flatMap((f) => f.arts.map((a) => ({ f: f.id, a })));
  for (let i = 0; i < reps.length; i++) for (let j = i + 1; j < reps.length; j++) { if (reps[i]!.f === reps[j]!.f) continue; const v = silhouetteIoU(reps[i]!.a as any, reps[j]!.a as any); if (v > 0.78) out.push([reps[i]!.a.formId, reps[j]!.a.formId, +v.toFixed(3)]); }
  return out.sort((x, y) => y[2] - x[2]); }
