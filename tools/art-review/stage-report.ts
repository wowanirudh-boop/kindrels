/** Text reports for the stage-distinctness lint: every consecutive stage pair, with its features. */
import { chains, families } from './collect';
import { finalPairs } from './finals';
import { doc, esc, icon } from './pages';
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

/**
 * A compact stage sheet for a comma-separated list of families: one row per family, each stage at
 * 120 px, then the 48 px icons, then the 48 px silhouettes, with the family's stage score.
 */
export function stageSheet(list: string): string {
  const want = list.split(',').filter(Boolean);
  const byId = new Map(families().map((f) => [f.id, f]));
  const rows = want.map((id) => {
    const f = byId.get(id);
    if (!f) return `<div class="r"><b>${esc(id)}</b> (missing)</div>`;
    const score = f.arts.length > 1 ? familyFlatness(stagePairs(f.arts, chains(f.brief))) : 0;
    const names = f.brief.stages.map((s) => `${s.name} ${s.types.join('/')}`);
    const cards = f.arts.map((a, i) => `<span class="c">${icon(a, 120)}<i>${esc(names[i] ?? '')}</i></span>`);
    return `<div class="r"><div class="m"><b>${esc(id)}</b><br>stage score ${score.toFixed(2)}${
      score > STAGE_LINT.threshold ? ' (flat)' : ''
    }</div>${cards.join('')}<span class="c"><span class="i">${f.arts.map((a) => icon(a, 48)).join('')}</span><span class="i">${f.arts
      .map((a) => icon(a, 48, { sil: true }))
      .join('')}</span></span></div>`;
  });
  return doc(
    'stages',
    rows.join(''),
    '.r{display:flex;align-items:flex-end;gap:6px;border-bottom:1px solid #ccc;padding:4px 0}.m{width:120px;font-size:11px}.c{display:inline-flex;flex-direction:column;align-items:center;font-size:10px}.c i{font-style:normal}.i{display:flex;gap:2px}',
  );
}

/** One row per evolution chain: stage 1 against the final, with the final-consistency features. */
export function finalTsv(): string {
  const rows = [
    'family\tfirst\tfinal\tbaseA\tbaseB\tbase\tdom\tmean\tbones\tparts\tplan\tlimbsA\tlimbsB\tpostureA\tpostureB\tlimbKeep\tlimbDelta\ttypedBranch\tbroken',
  ];
  for (const f of families()) {
    if (f.arts.length < 2) continue;
    for (const p of finalPairs(f.arts, chains(f.brief), f.brief.stages))
      rows.push(
        [
          f.id,
          p.first,
          p.final,
          f.arts.find((a) => a.formId === p.first)?.palette.base,
          f.arts.find((a) => a.formId === p.final)?.palette.base,
          p.base.toFixed(1),
          p.dom.toFixed(1),
          p.mean.toFixed(1),
          p.bones.toFixed(2),
          p.parts.toFixed(2),
          p.plan,
          p.limbsA,
          p.limbsB,
          p.postureA,
          p.postureB,
          p.limbKeep.toFixed(2),
          p.limbDelta,
          p.typedBranch ? 'branch' : '',
          p.broken ? 'broken' : '',
        ].join('\t'),
      );
  }
  return rows.join('\n');
}

/** Families with at least one chain whose final breaks from stage 1. */
export function finalOffenders(): string[] {
  return families()
    .filter(
      (f) => f.arts.length > 1 && finalPairs(f.arts, chains(f.brief), f.brief.stages).some((p) => p.broken),
    )
    .map((f) => f.id);
}
