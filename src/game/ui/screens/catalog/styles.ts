/**
 * Styles for the Catalog and the Map (track T26), on the kit's paper-and-ink tokens with the
 * region accent. Injected once per document beside the shared screen sheet.
 */
const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

export const T26_CSS = `
/* Catalog */
.kr-cat .kr-screen__body{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-cat-summary{display:flex;flex-direction:column;gap:${dp(2)}}
.kr-cat-totals{margin:0;font-weight:800}
.kr-cat-region{margin:0}
.kr-cat-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:${dp(8)}}
.kr-root[data-kr-layout="portrait"] .kr-cat-filters{grid-template-columns:repeat(2,minmax(0,1fr))}
.kr-cat-filter{min-width:0}
.kr-cat-filter .kr-btn__label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.kr-cat-list{position:relative;overflow-y:auto;overscroll-behavior:contain;border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(8)};background:var(--kr-card);min-height:${dp(64 * 3)};contain:strict}
.kr-cat-list__inner{position:relative;width:100%}
.kr-cat-row{position:absolute;top:0;left:0;right:0;height:var(--kr-cat-row-h);cursor:pointer;border-bottom:1px solid var(--kr-paper-deep)}
.kr-cat-row[aria-selected="true"]{background:var(--kr-paper-deep);box-shadow:inset ${dp(5)} 0 0 var(--kr-accent)}
.kr-cat-row__body{display:flex;align-items:center;gap:${dp(10)};height:100%;padding:0 ${dp(12)};min-width:0}
.kr-cat-row__no{font-variant-numeric:tabular-nums;font-weight:800;color:var(--kr-ink-soft);min-width:${dp(36)}}
.kr-cat-row__name{font-weight:800;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kr-cat-row__body[data-status="unseen"] .kr-cat-row__name{color:var(--kr-ink-soft)}
.kr-cat-row__body[data-status="seen"] .kr-portrait :is(svg,img,canvas),.kr-cat-detail[data-status="seen"] .kr-cat-detail__head :is(svg,img,canvas){filter:brightness(0) opacity(.6)}
.kr-cat-row__types{display:flex;gap:${dp(4)};flex:none}
.kr-root[data-kr-layout="portrait"] .kr-cat-row__types{display:none}
.kr-cat-row__mark{flex:none;font-size:var(--kr-fs-xs);font-weight:800;min-width:${dp(52)};text-align:right;margin:0}
.kr-cat-row__mark[data-mark="caught"]{color:var(--kr-expertise)}
.kr-cat-row__mark[data-mark="caught"]::before{content:"● "}
.kr-cat-row[aria-selected="true"] .kr-cat-row__mark[data-mark="caught"]{color:var(--kr-ink)}
.kr-cat-row__mark[data-mark="seen"]{color:var(--kr-ink-soft)}
.kr-cat-row__mark[data-mark="seen"]::before{content:"○ "}
.kr-cat-blank{display:inline-block;flex:none;width:calc(var(--kr-dp) * var(--kr-size));height:calc(var(--kr-dp) * var(--kr-size));
  border-radius:${dp(12)};border:var(--kr-line-w) dashed var(--kr-line);background:var(--kr-paper)}
.kr-cat-pick__opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(${dp(150)},1fr));gap:${dp(8)}}
.kr-cat-pick__opts .kr-btn{justify-content:flex-start;text-align:left}
.kr-cat-detail{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-cat-detail__head{display:flex;gap:${dp(16)};align-items:center;flex-wrap:wrap}
.kr-cat-detail__id{display:flex;flex-direction:column;gap:${dp(4)};min-width:0}
.kr-cat-detail__id p{margin:0}
.kr-cat-detail__no{font-weight:800;color:var(--kr-ink-soft)}
.kr-cat-detail__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-xl)}
.kr-cat-detail__types{display:flex;gap:${dp(6)};flex-wrap:wrap}
.kr-cat-stats{border-collapse:collapse;width:100%;max-width:${dp(520)}}
.kr-cat-stats th{text-align:left;padding:${dp(2)} ${dp(8)} ${dp(2)} 0;width:${dp(52)}}
.kr-cat-stats__n{text-align:right;padding-right:${dp(10)};width:${dp(44)};font-variant-numeric:tabular-nums}
.kr-cat-stats__bar span{display:block;height:${dp(10)};border-radius:${dp(5)};background:var(--kr-ink-soft);width:calc(100% * var(--kr-fill))}
.kr-cat-text{margin:0;max-width:${dp(640)}}
.kr-cat-line{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${dp(4)}}
.kr-cat-line__step{display:flex;flex-direction:column;padding:${dp(6)} ${dp(10)};margin-left:calc(var(--kr-dp) * 18 * var(--kr-depth));border-left:${dp(4)} solid var(--kr-line);background:var(--kr-card);border-radius:${dp(6)}}
.kr-cat-line__step[data-current="1"]{border-left-color:var(--kr-accent)}
.kr-cat-habitats{margin:0;padding-left:${dp(18)}}
.kr-cat-caught{margin:0}
.kr-cat-detail__nav{display:flex;gap:${dp(8)};justify-content:space-between;margin-top:${dp(8)}}
.kr-cat-detail__nav .kr-btn{flex:1 1 0}

/* Map */
.kr-map .kr-screen__body{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-map-bar{display:flex;gap:${dp(8)};align-items:center;flex-wrap:wrap}
.kr-map-bar__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0;flex:1 1 auto}
/* The padding sits on the grid, not the scroller: a scroller's own padding is not part of its scroll width, so the last column's outline and pills were cut off (UX-W3). */
.kr-map-scroll{position:relative;overflow:auto;overscroll-behavior:contain;border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(10)};background:var(--kr-paper-deep);padding:0;min-height:0}
.kr-map-grid{position:relative;box-sizing:content-box;padding:${dp(14)};display:grid;gap:${dp(28)} ${dp(36)};grid-auto-columns:${dp(150)};grid-auto-rows:minmax(${dp(64)},auto);width:max-content}
.kr-map-lines{position:absolute;inset:0;pointer-events:none;overflow:visible}
.kr-map-lines line{stroke:var(--kr-line);stroke-width:${dp(3)};stroke-linecap:round}
.kr-map-lines line[data-known="0"]{stroke-dasharray:${dp(6)} ${dp(6)}}
.kr-map-node{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:${dp(2)};
  min-height:var(--kr-hit);padding:${dp(6)} ${dp(10)};border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(10)};background:var(--kr-card);color:var(--kr-ink);
  text-align:left;cursor:pointer;font:inherit;width:100%}
.kr-map-node__name{font-weight:800;line-height:1.15}
.kr-map-node__kind{font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-map-node[data-kind="town"],.kr-map-node[data-kind="hub"]{border-radius:${dp(18)};border-width:calc(var(--kr-line-w) * 2)}
.kr-map-node[data-kind="hall"],.kr-map-node[data-kind="venue"]{box-shadow:inset 0 ${dp(5)} 0 var(--kr-accent)}
.kr-map-node[data-kind="underground"]{background:var(--kr-paper)}
.kr-map-node[data-visited="0"]{border-style:dashed;background:var(--kr-paper)}
.kr-map-node[data-here="1"]{outline:${dp(4)} solid #e0a526;outline-offset:${dp(3)};background:#fff1c4;border-color:#8a5a10;box-shadow:0 0 0 ${dp(9)} rgba(224,165,38,0.28)}
.kr-map-here{font-size:var(--kr-fs-xs);font-weight:800;color:#1b1712;background:#e0a526;border-radius:${dp(999)};padding:0 ${dp(8)}}
.kr-map-here::before{content:'▼ '}
.kr-map-legend{margin:0}
.kr-map-travel{font-size:var(--kr-fs-xs);font-weight:800;color:var(--kr-accent);border:var(--kr-line-w) solid var(--kr-accent);border-radius:${dp(999)};padding:0 ${dp(8)};background:var(--kr-paper)}
.kr-map-ask{border:var(--kr-line-w) solid var(--kr-accent);border-radius:${dp(10)};padding:${dp(6)} ${dp(10)};margin-bottom:${dp(8)}}
.kr-map-ask p{margin:0}
.kr-map-ask__q{font-weight:800;font-size:var(--kr-fs-l)}
.kr-map-regions{display:grid;grid-template-columns:repeat(auto-fill,minmax(${dp(220)},1fr));gap:${dp(10)}}
.kr-map-region{display:flex;flex-direction:column;align-items:flex-start;gap:${dp(4)};padding:${dp(10)} ${dp(12)};min-height:var(--kr-hit);
  border:var(--kr-line-w) solid var(--kr-line);border-left:${dp(8)} solid var(--kr-region, var(--kr-accent));border-radius:${dp(10)};background:var(--kr-card);color:var(--kr-ink);text-align:left;font:inherit;cursor:pointer}
.kr-map-region__name{font-weight:800}
.kr-map-region__status{font-size:var(--kr-fs-s)}
.kr-map-region[aria-disabled="true"]{background:var(--kr-paper-deep);border-style:dashed;cursor:default}
/* UX1: open region cards read as buttons (the playtester took "Open" for a label). */
.kr-map-region{position:relative;padding-right:${dp(40)};padding-bottom:${dp(30)};border-bottom-width:${dp(4)};border-bottom-color:var(--kr-ink)}
.kr-map-region:not([aria-disabled="true"])::after{content:"View map ›";position:absolute;right:${dp(10)};bottom:${dp(8)};font-weight:800;font-size:var(--kr-fs-s);color:var(--kr-accent)}
.kr-map-region:not([aria-disabled="true"]):hover{background:#fff4dc;transform:translateY(${dp(-1)})}
.kr-map-region[aria-disabled="true"]{border-bottom-width:var(--kr-line-w)}
`;

const STYLE_ID = 'kr-t26-styles';

export function ensureT26Styles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement('style');
  el.id = STYLE_ID;
  el.textContent = T26_CSS;
  doc.head.append(el);
}
