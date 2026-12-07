/** Text reports for the stage-distinctness lint: every consecutive stage pair, with its features. */
import { chains, families } from './collect';
import { familyFlatness, STAGE_LINT, stagePairs } from './stages';

/** One row per consecutive stage pair: family, from, to, features, score, and the family's flag. */
export function stageTsv(): string {
  const rows = ['family\tfrom\tto\thIoU\tpose\tturn\tparts\taspect\ttone\tscore\tflag'];
  for (const f of families()) {
    if (f.arts.length < 2) continue;
    const pairs = stagePairs(f.arts, chains(f.brief));
    const flat = familyFlatness(pairs) > STAGE_LINT.threshold ? 'flat' : '';
    for (const p of pairs)
      rows.push(
        [
          f.id,
          p.from,
          p.to,
          p.hIoU.toFixed(3),
          p.pose.toFixed(3),
          p.turn.toFixed(1),
          p.parts.toFixed(3),
          p.aspect.toFixed(3),
          p.tone.toFixed(3),
          p.score.toFixed(3),
          flat,
        ].join('\t'),
      );
  }
  return rows.join('\n');
}

/** Families whose most alike consecutive pair scores above the threshold, flattest first. */
export function stageOffenders(): { family: string; score: number }[] {
  return families()
    .filter((f) => f.arts.length > 1)
    .map((f) => ({ family: f.id, score: familyFlatness(stagePairs(f.arts, chains(f.brief))) }))
    .filter((x) => x.score > STAGE_LINT.threshold)
    .sort((a, b) => b.score - a.score);
}
