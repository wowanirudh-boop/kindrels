/**
 * The Championship screen's style sheet, injected once per document on the kit's tokens (paper
 * and ink, the region accent). Sizes are dp through `--kr-dp`; text never below the kit's floor.
 */
const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

export const CHAMPIONSHIP_CSS = `
.kr-champ{display:flex;flex-direction:column;gap:${dp(12)};min-width:0}
.kr-champ-tracker{display:flex;flex-direction:column;gap:${dp(8)};padding:${dp(10)} ${dp(12)};background:var(--kr-card);
  border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(12)}}
.kr-champ-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:${dp(6)}}
.kr-champ-step{position:relative;display:flex;flex-direction:column;gap:${dp(2)};padding:${dp(10)} ${dp(18)} 0 0;
  border-top:${dp(4)} solid var(--kr-line);min-width:0}
.kr-champ-step[data-state="done"]{border-top-color:var(--kr-accent)}
.kr-champ-step[data-state="current"]{border-top-color:var(--kr-ink);border-top-style:dashed}
.kr-champ-step__label{font-weight:800;font-size:var(--kr-fs-s);overflow-wrap:anywhere}
.kr-champ-step__state{font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-champ-step[data-state="current"] .kr-champ-step__state{color:var(--kr-ink);font-weight:700}
.kr-champ-tick{position:absolute;right:0;top:${dp(-11)};width:${dp(14)};height:${dp(14)};transform:rotate(45deg);
  background:var(--kr-card);border:${dp(2)} solid var(--kr-line)}
.kr-champ-tick[data-state="done"]{background:var(--kr-accent);border-color:var(--kr-accent)}
.kr-champ-tick[data-state="current"]{border-color:var(--kr-ink)}
.kr-champ-meta{display:flex;flex-wrap:wrap;gap:${dp(6)}}
.kr-champ-chip{display:inline-flex;align-items:center;padding:${dp(2)} ${dp(10)};border-radius:${dp(999)};
  border:var(--kr-line-w) solid var(--kr-line);background:var(--kr-paper);font-size:var(--kr-fs-xs);font-weight:700}
.kr-champ-chip--done{background:var(--kr-accent);border-color:var(--kr-accent);color:var(--kr-accent-ink)}

.kr-champ-scout .kr-champ-scout__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0;overflow-wrap:anywhere}
.kr-champ-scout .kr-facts{font-size:var(--kr-fs-s)}
.kr-champ-scout .kr-panel__title{font-size:var(--kr-fs-m)}

/* Wide: the full bracket */
.kr-champ-wide{display:grid;grid-template-columns:minmax(0,${dp(260)}) minmax(0,1fr);gap:${dp(12)};align-items:start}
.kr-champ-side{display:flex;flex-direction:column;gap:${dp(12)};min-width:0}
.kr-champ-main{display:flex;flex-direction:column;gap:${dp(8)};min-width:0}
.kr-champ-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(8)}}
.kr-champ-toolbar .kr-muted{flex:1 1 ${dp(160)};font-size:var(--kr-fs-xs)}
.kr-champ-scroll{overflow:auto;min-width:0;height:clamp(${dp(260)},calc(100dvh - ${dp(260)}),${dp(1600)});
  border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(12)};background:var(--kr-paper);overscroll-behavior:contain}
.kr-champ-scroll[data-panning="1"]{border-color:var(--kr-accent);box-shadow:inset 0 0 0 ${dp(2)} var(--kr-accent)}
.kr-champ-bracket{--w:${dp(176)};--gap:${dp(6)};display:flex;gap:${dp(20)};padding:0 ${dp(12)} ${dp(12)};width:max-content;font-size:var(--kr-fs-s)}
.kr-champ-bracket[data-zoom="0"]{--w:${dp(148)};--gap:${dp(2)}}
.kr-champ-bracket[data-zoom="2"]{--w:${dp(220)};--gap:${dp(10)};font-size:var(--kr-fs-m)}
.kr-champ-col{display:flex;flex-direction:column;width:var(--w);flex:none}
.kr-champ-col__head{position:sticky;top:0;z-index:1;background:var(--kr-paper);padding:${dp(8)} 0 ${dp(6)};margin:0;
  font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-s);border-bottom:var(--kr-line-w) solid var(--kr-line)}
.kr-champ-col__body{display:grid;grid-template-rows:repeat(var(--rows),auto);row-gap:var(--gap);padding-top:${dp(8)};flex:1}
.kr-champ-col__body--final{display:flex;flex-direction:column;justify-content:center;gap:${dp(16)}}
.kr-champ-col__body--final .kr-champ-card{align-self:stretch}
.kr-champ-third{display:flex;flex-direction:column;gap:${dp(4)}}
.kr-champ-third__head{margin:0;font-weight:800;font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-champ-card{align-self:center;display:flex;flex-direction:column;border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(6)};
  background:var(--kr-card);overflow:hidden;min-width:0}
.kr-champ-card[data-player="1"]{border-color:var(--kr-accent);border-width:${dp(2)}}
.kr-champ-card[data-status="open"][data-player="1"]{box-shadow:0 0 0 ${dp(2)} var(--kr-accent)}
.kr-champ-card[data-status="pending"]{border-style:dashed}
.kr-champ-ent{display:flex;align-items:center;gap:${dp(6)};padding:${dp(3)} ${dp(8)};min-width:0}
.kr-champ-ent+.kr-champ-ent{border-top:1px solid var(--kr-paper-deep)}
.kr-champ-ent__name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kr-champ-ent[data-win="1"]{font-weight:800}
.kr-champ-ent[data-win="1"]::before{content:"";width:${dp(4)};align-self:stretch;background:var(--kr-accent);border-radius:${dp(2)};flex:none}
.kr-champ-ent[data-win="0"]{color:var(--kr-ink-soft);text-decoration:line-through}
.kr-champ-ent[data-you="1"]{background:var(--kr-paper-deep)}
.kr-champ-ent[data-empty="1"]{color:var(--kr-ink-soft);font-style:italic}
.kr-champ-bracket[data-reveal="1"] .kr-champ-ent[data-win]{animation:kr-champ-in var(--kr-dur-slow) ease-out both;animation-delay:calc(var(--col) * 180ms)}
@keyframes kr-champ-in{from{opacity:.25}to{opacity:1}}

/* Portrait and phone landscape: my path and round tabs */
.kr-champ-narrow{display:flex;flex-direction:column;gap:${dp(12)};min-width:0}
.kr-root[data-kr-layout="phoneLandscape"] .kr-champ-narrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:start}
.kr-champ-path{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${dp(6)}}
.kr-champ-path__step{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:${dp(2)} ${dp(8)};padding:${dp(6)} ${dp(10)};
  border-left:${dp(4)} solid var(--kr-line);background:var(--kr-paper);border-radius:${dp(4)}}
.kr-champ-path__step[data-result="won"]{border-left-color:var(--kr-accent)}
.kr-champ-path__step[data-result="open"]{border-left-color:var(--kr-ink);background:var(--kr-paper-deep)}
.kr-champ-path__round{font-weight:800}
.kr-champ-path__foe{grid-column:1;font-size:var(--kr-fs-s);overflow-wrap:anywhere}
.kr-champ-path__res{grid-row:1 / span 2;grid-column:2;font-weight:800;font-size:var(--kr-fs-s)}
.kr-champ-path__step[data-reveal="1"] .kr-champ-path__res{animation:kr-champ-in var(--kr-dur-slow) ease-out both;animation-delay:calc(var(--col) * 180ms)}
.kr-champ-pairs{list-style:none;margin:0;padding:0;display:grid;gap:${dp(6)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(220)}),1fr))}
.kr-champ-pairs .kr-champ-card{align-self:stretch}
.kr-champ .kr-tabs__tab{padding:0 ${dp(10)}}
`;

/** Adds the sheet once per document. */
export function ensureChampionshipStyles(doc: Document): void {
  if (doc.querySelector('style[data-kr="championship"]')) return;
  const el = doc.createElement('style');
  el.dataset.kr = 'championship';
  el.textContent = CHAMPIONSHIP_CSS;
  doc.head.append(el);
}
