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

/* Map (MVP TownMapScene sage parchment canvas + side info panel + WoW-style quest pins, v0.81) */
.kr-shell__screen:has(.kr-map),.kr-shell .kr-screen.kr-map{background:#243240;background-color:#243240;color:#FFFDF8}
.kr-shell__screen:has(.kr-map){background-image:linear-gradient(var(--kr-accent),var(--kr-accent));background-size:100% ${dp(5)};background-repeat:no-repeat}
.kr-shell .kr-screen.kr-map .kr-screen__title{color:#FFFDF8}
.kr-shell .kr-screen.kr-map .kr-screen__head{border-bottom-color:rgba(255,255,255,.18)}
.kr-map .kr-screen__body{display:flex;flex-direction:column;gap:${dp(10)}}
.kr-map-bar{display:flex;gap:${dp(10)};align-items:center;flex-wrap:wrap}
.kr-map-bar__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0;color:#FFFDF8}
.kr-map-counts{margin:0;color:#CBD6E0;font-size:var(--kr-fs-s);font-weight:700;flex:1 1 auto}
.kr-map-goal{display:flex;align-items:center;gap:${dp(8)};padding:${dp(8)} ${dp(12)};border-radius:${dp(12)};
  background-color:#FFF4CF;color:#1F2D3A;border:${dp(2.5)} solid #1F2D3A;box-shadow:0 ${dp(3)} 0 rgba(12,20,28,.35);font-weight:800}
.kr-map-goal__text{flex:1;min-width:0}
.kr-map-qpin{display:inline-flex;align-items:center;justify-content:center;width:${dp(22)};height:${dp(22)};border-radius:50%;
  background-color:#FFD23F;color:#1F2D3A;border:${dp(2)} solid #1F2D3A;font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-s);flex:none}
.kr-map-qpin--goal{background-color:#F2B705}
.kr-map-stage{display:grid;grid-template-columns:minmax(0,1fr) ${dp(290)};gap:${dp(12)};align-items:stretch;min-height:${dp(380)}}
.kr-root[data-kr-layout="portrait"] .kr-map-stage{grid-template-columns:1fr}
@media (max-width:780px){.kr-map-stage{grid-template-columns:1fr}}
/* The padding sits on the grid, not the scroller: a scroller's own padding is not part of its scroll width (UX-W3). */
.kr-map-scroll{position:relative;overflow:auto;overscroll-behavior:contain;border:${dp(3)} solid #1F2D3A;border-radius:${dp(14)};
  background-color:#E4EFD6;background-image:radial-gradient(rgba(110,140,85,.12) 1px,transparent 1px);background-size:${dp(18)} ${dp(18)};
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.45),0 ${dp(4)} 0 rgba(12,20,28,.4);padding:0;min-height:${dp(320)}}
.kr-map-grid{position:relative;box-sizing:content-box;padding:${dp(22)};display:grid;gap:${dp(26)} ${dp(34)};grid-auto-columns:${dp(156)};grid-auto-rows:minmax(${dp(62)},auto);width:max-content}
.kr-map-lines{position:absolute;inset:0;pointer-events:none;overflow:visible}
.kr-map-lines line{stroke:#7A6A4A;stroke-width:${dp(5)};stroke-linecap:round}
.kr-map-lines line[data-known="0"]{stroke:#9E9680;stroke-width:${dp(3)};stroke-dasharray:${dp(6)} ${dp(6)}}
.kr-map-node{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:${dp(3)};
  min-height:var(--kr-hit);padding:${dp(7)} ${dp(11)};border:${dp(2.5)} solid #1F2D3A;border-radius:${dp(12)};
  background-color:#EEDBB3;color:#1F2D3A;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.32),0 ${dp(3)} 0 rgba(31,45,58,.28);
  text-align:left;cursor:pointer;font:inherit;width:100%}
.kr-map-node__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;line-height:1.15}
.kr-map-node__meta{display:flex;align-items:center;gap:${dp(6)};flex-wrap:wrap}
.kr-map-node__kind{font-size:var(--kr-fs-xs);font-weight:700;color:#473D2B}
.kr-map-node[data-kind="town"]{background-color:#1F6CC2;color:#FFFDF8;border-radius:${dp(14)}}
.kr-map-node[data-kind="town"] .kr-map-node__kind{color:#E1F0FF}
.kr-map-node[data-kind="hub"]{background-color:#186B66;color:#FFFDF8;border-radius:${dp(14)}}
.kr-map-node[data-kind="hub"] .kr-map-node__kind{color:#DDF7F5}
.kr-map-node[data-kind="hall"]{background-color:#8F4F00;color:#FFFDF8;box-shadow:inset 0 ${dp(5)} 0 #FFD23F,0 ${dp(3)} 0 rgba(31,45,58,.32)}
.kr-map-node[data-kind="hall"] .kr-map-node__kind{color:#FFEBC2}
.kr-map-node[data-kind="venue"]{background-color:#5D338F;color:#FFFDF8;box-shadow:inset 0 ${dp(5)} 0 #FFD23F,0 ${dp(3)} 0 rgba(31,45,58,.32)}
.kr-map-node[data-kind="venue"] .kr-map-node__kind{color:#EFE3FF}
.kr-map-node[data-kind="underground"]{background-color:#46515E;color:#FFFDF8}
.kr-map-node[data-kind="underground"] .kr-map-node__kind{color:#DCE4EC}
.kr-map-node[data-kind="route"]{border-radius:${dp(999)};padding:${dp(6)} ${dp(14)}}
.kr-map-node[data-visited="0"]{border-style:dashed;background-color:#D4CEBA;color:#1F2D3A;box-shadow:none}
.kr-map-node[data-visited="0"] .kr-map-node__kind{color:#3D454F}
.kr-map-node[data-goal="1"]{box-shadow:0 0 0 ${dp(3)} #F2B705,0 0 0 ${dp(6)} rgba(242,183,5,.32),0 ${dp(3)} 0 rgba(31,45,58,.3)}
.kr-map-node[data-here="1"]{outline:${dp(4)} solid #D93829;outline-offset:${dp(3)};box-shadow:0 0 0 ${dp(8)} rgba(217,56,41,.25),0 ${dp(3)} 0 rgba(31,45,58,.32)}
.kr-map-here{font-size:var(--kr-fs-xs);font-weight:800;color:#FFFDF8;background-color:#B8281D;border-radius:${dp(999)};padding:${dp(1)} ${dp(8)}}
.kr-map-here::before{content:'● '}
.kr-map-pins{position:absolute;top:${dp(-10)};right:${dp(-8)};display:inline-flex;gap:${dp(4)};z-index:2;pointer-events:none}
.kr-map-pin{display:inline-flex;align-items:center;justify-content:center;width:${dp(24)};height:${dp(24)};border-radius:50%;
  background-color:#FFD23F;color:#1F2D3A;border:${dp(2.5)} solid #1F2D3A;font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-s);
  box-shadow:0 ${dp(2)} 0 rgba(15,24,33,.45)}
.kr-map-pin--goal{background-color:#F2B705}
.kr-map-travel{font-size:var(--kr-fs-xs);font-weight:800;color:#1F2D3A;border:${dp(1.5)} solid #1F2D3A;border-radius:${dp(999)};padding:0 ${dp(7)};background-color:#FFFDF8}
.kr-map-info{display:flex;flex-direction:column;gap:${dp(8)};padding:${dp(12)} ${dp(14)};border:${dp(2.5)} solid #1F2D3A;border-radius:${dp(14)};
  background-color:#FFFBF2;color:#1F2D3A;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(4)} 0 rgba(12,20,28,.38)}
.kr-map-info__head{display:flex;align-items:center;justify-content:space-between;gap:${dp(8)};flex-wrap:wrap}
.kr-map-info__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0}
.kr-map-info__kind{font-size:var(--kr-fs-xs);font-weight:800;padding:${dp(2)} ${dp(8)};border-radius:${dp(999)};background-color:#E6DFD1;color:#1F2D3A}
.kr-map-info__state{margin:0;font-size:var(--kr-fs-s);font-weight:700;color:#4A5662}
.kr-map-info__quests{display:flex;flex-direction:column;gap:${dp(6)};padding:${dp(8)} ${dp(10)};border-radius:${dp(10)};background-color:#FFF4CF;border:${dp(2)} solid #D6A82A}
.kr-map-info__quest{margin:0;display:flex;align-items:flex-start;gap:${dp(6)};font-size:var(--kr-fs-s);color:#1F2D3A}
.kr-map-info__sub{margin:0;font-size:var(--kr-fs-s);line-height:1.35;color:#1F2D3A}
.kr-map-info__legend{margin:auto 0 0;padding-top:${dp(8)};border-top:1px solid #DDD4C2;font-size:var(--kr-fs-xs);font-weight:700;color:#4A5662}
.kr-map-ask{border:var(--kr-line-w) solid var(--kr-accent);border-radius:${dp(10)};padding:${dp(6)} ${dp(10)};margin-bottom:${dp(8)}}
.kr-map-ask p{margin:0}
.kr-map-ask__q{font-weight:800;font-size:var(--kr-fs-l)}
.kr-map-regions{display:grid;grid-template-columns:repeat(auto-fill,minmax(${dp(220)},1fr));gap:${dp(10)}}
.kr-map-region{display:flex;flex-direction:column;align-items:flex-start;gap:${dp(4)};padding:${dp(10)} ${dp(12)};min-height:var(--kr-hit);
  border:${dp(2.5)} solid #1F2D3A;border-left:${dp(8)} solid var(--kr-region, var(--kr-accent));border-radius:${dp(12)};background-color:var(--kr-card);color:var(--kr-ink);text-align:left;font:inherit;cursor:pointer}
.kr-map-region__name{font-weight:800}
.kr-map-region__status{font-size:var(--kr-fs-s)}
.kr-map-region[aria-disabled="true"]{background-color:#D8D2C5;color:#3A434D;border-style:dashed;cursor:default}
/* UX1: open region cards read as buttons (the playtester took "Open" for a label). */
.kr-map-region{position:relative;padding-right:${dp(40)};padding-bottom:${dp(30)};border-bottom-width:${dp(4)};border-bottom-color:var(--kr-ink)}
.kr-map-region:not([aria-disabled="true"])::after{content:"View map ›";position:absolute;right:${dp(10)};bottom:${dp(8)};font-weight:800;font-size:var(--kr-fs-s);color:var(--kr-accent)}
.kr-map-region:not([aria-disabled="true"]):hover{background-color:#fff4dc;transform:translateY(${dp(-1)})}
.kr-map-region[aria-disabled="true"]{border-bottom-width:${dp(2)}}
`;

const STYLE_ID = 'kr-t26-styles';

export function ensureT26Styles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement('style');
  el.id = STYLE_ID;
  el.textContent = T26_CSS;
  doc.head.append(el);
}
