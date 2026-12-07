"""Calibration of the stage-distinctness lint (tools/art-review/stages.ts) on blind review B1.

Usage: python3 stages-calibrate.py <family-scores.tsv> <pairs.tsv>
  family-scores.tsv: planning/art-review/blind/family-scores.tsv (branch claude/B1)
  pairs.tsv: `node tools/art-review/run.mjs stages x` on B1's commit 3533f3e (stages-b1-pairs.tsv)
Labels: B1's same_stage_flag per multi-form family. Constraint: no family at the accepted bar flagged.
"""
import csv
import sys

K = ['hIoU', 'pose', 'turn', 'parts', 'aspect', 'tone']
BAR = {'scrapmutt', 'velkit', 'wardnub', 'wobfin', 'elmsprig', 'echolet', 'nutgrub', 'puffwick', 'shagling'}
W = {'pose': 3, 'turn': 0, 'parts': 0.5, 'aspect': 0.25, 'tone': 0}  # STAGE_LINT weights

lab = {r['family']: r['same_stage_flag'] == 'yes'
       for r in csv.DictReader(open(sys.argv[1]), delimiter='\t') if int(r['forms']) > 1}
pairs = {}
for r in csv.DictReader(open(sys.argv[2]), delimiter='\t'):
    f = {k: float(r[k]) for k in K}
    s = f['hIoU'] - W['pose'] * f['pose'] - W['turn'] * f['turn'] / 90 - W['parts'] * f['parts'] \
        - W['aspect'] * f['aspect'] - W['tone'] * f['tone']
    pairs.setdefault(r['family'], []).append(s)
score = {f: sum(v) / len(v) for f, v in pairs.items() if f in lab}
bar = max(score[f] for f in BAR if f in score)
print(f'flattest bar family scores {bar:.3f}')
best = None
for t in sorted(set(score.values())):
    if t < bar:
        continue
    tp = sum(1 for f in score if score[f] > t and lab[f])
    fp = sum(1 for f in score if score[f] > t and not lab[f])
    fn = sum(1 for f in score if score[f] <= t and lab[f])
    if tp and (best is None or 2 * tp / (2 * tp + fp + fn) > best[0]):
        best = (2 * tp / (2 * tp + fp + fn), t, tp, fp, fn)
f1, t, tp, fp, fn = best
print(f'best bar-safe threshold {t:.3f}: precision {tp/(tp+fp):.3f} recall {tp/(tp+fn):.3f} F1 {f1:.3f} '
      f'(tp {tp} fp {fp} fn {fn})')
for t in (0.275,):
    tp = sum(1 for f in score if score[f] > t and lab[f])
    fp = sum(1 for f in score if score[f] > t and not lab[f])
    fn = sum(1 for f in score if score[f] <= t and lab[f])
    print(f'shipped threshold {t}: precision {tp/(tp+fp):.3f} recall {tp/(tp+fn):.3f} (tp {tp} fp {fp} fn {fn})')
