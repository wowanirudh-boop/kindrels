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
.kr-map-stage{display:grid;grid-template-columns:minmax(0,1fr) ${dp(300)};gap:${dp(12)};align-items:stretch;flex:1 1 auto;min-height:${dp(430)}}
.kr-root[data-kr-layout="portrait"] .kr-map-stage{grid-template-columns:1fr;min-height:0}
@media (max-width:780px){.kr-map-stage{grid-template-columns:1fr}}
.kr-map-scroll{position:relative;overflow:auto;overscroll-behavior:contain;border:${dp(3)} solid #1F2D3A;border-radius:${dp(14)};
  background-color:#E4EFD6;background-image:radial-gradient(rgba(105,138,78,.14) 1px,transparent 1px);background-size:${dp(20)} ${dp(20)};
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.45),0 ${dp(4)} 0 rgba(12,20,28,.4);padding:0;min-height:${dp(360)}}
.kr-map-grid{position:relative;width:100%;height:100%;min-height:${dp(360)};overflow:hidden}
.kr-map-lines{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;overflow:hidden}
.kr-map-road-casing{stroke:#7A6A4A;stroke-width:${dp(8)};stroke-linecap:round;fill:none}
.kr-map-road-casing[data-known="0"]{stroke:#B5AD99;stroke-width:${dp(6)}}
.kr-map-lines line{stroke:#F2E3BD;stroke-width:${dp(4)};stroke-linecap:round}
.kr-map-lines line[data-known="0"]{stroke:#D8D1BF;stroke-width:${dp(2.5)};stroke-dasharray:${dp(5)} ${dp(5)}}
/* Compact MVP icon nodes: transparent 44px hit target centered at (left, top), small game icon inside */
.kr-map-node{position:absolute;z-index:1;transform:translate(-50%,-50%);
  width:var(--kr-hit);height:var(--kr-hit);padding:0;margin:0;border:0;background:transparent;
  display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:50%}
.kr-map-dot{position:relative;display:inline-flex;align-items:center;justify-content:center;
  width:${dp(16)};height:${dp(16)};border-radius:50%;border:${dp(2.5)} solid #1F2D3A;
  background-color:#D9B77A;color:#FFFDF8;font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:${dp(12)};
  box-shadow:0 ${dp(2)} 0 rgba(31,45,58,.32);transition:transform 120ms ease}
.kr-map-node:hover .kr-map-dot,.kr-map-node:focus-visible .kr-map-dot{transform:scale(1.18)}
.kr-map-node[data-kind="town"] .kr-map-dot{width:${dp(30)};height:${dp(30)};border-radius:${dp(8)};background-color:#3B8EEA;
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.3),0 ${dp(3)} 0 rgba(31,45,58,.38)}
.kr-map-node[data-kind="hub"] .kr-map-dot{width:${dp(26)};height:${dp(26)};border-radius:${dp(8)};background-color:#1E7D78;
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.28),0 ${dp(3)} 0 rgba(31,45,58,.38)}
.kr-map-node[data-kind="hall"] .kr-map-dot{width:${dp(24)};height:${dp(24)};border-radius:${dp(6)};background-color:#D68910;
  box-shadow:inset 0 ${dp(3)} 0 #FFD23F,0 ${dp(3)} 0 rgba(31,45,58,.38)}
.kr-map-node[data-kind="venue"] .kr-map-dot{width:${dp(26)};height:${dp(26)};border-radius:${dp(6)};background-color:#6E3FA3;
  box-shadow:inset 0 ${dp(3)} 0 #FFD23F,0 ${dp(3)} 0 rgba(31,45,58,.38)}
.kr-map-node[data-kind="underground"] .kr-map-dot{width:${dp(20)};height:${dp(20)};border-radius:${dp(5)};background-color:#707B88}
.kr-map-node[data-visited="0"] .kr-map-dot{background-color:#B0A895;color:#1F2D3A;box-shadow:0 ${dp(1.5)} 0 rgba(31,45,58,.25)}
.kr-map-node[data-kind="route"][data-visited="0"] .kr-map-dot{width:${dp(13)};height:${dp(13)}}
/* White cross inside fast-travelable towns (matching MVP Haven mark) */
.kr-map-cross{position:relative;width:${dp(12)};height:${dp(12)};display:block}
.kr-map-cross::before,.kr-map-cross::after{content:"";position:absolute;background:#FFFDF8;border-radius:${dp(1)}}
.kr-map-cross::before{left:${dp(4.5)};top:0;width:${dp(3)};height:${dp(12)}}
.kr-map-cross::after{top:${dp(4.5)};left:0;width:${dp(12)};height:${dp(3)}}
/* Floating map label with crisp parchment halo (MVP TownMapScene style) */
.kr-map-lbl{position:absolute;top:calc(50% + ${dp(17)});left:50%;transform:translateX(-50%);white-space:nowrap;pointer-events:none;
  font-family:Nunito,system-ui,sans-serif;font-weight:800;font-size:${dp(11.5)};color:#1F2D3A;line-height:1.1;
  text-shadow:-1.5px -1.5px 0 #F6F9EE,1.5px -1.5px 0 #F6F9EE,-1.5px 1.5px 0 #F6F9EE,1.5px 1.5px 0 #F6F9EE,0 0 3px #F6F9EE}
.kr-map-node[data-visited="0"] .kr-map-lbl{color:#4B535C;font-size:${dp(10.5)}}
/* Golden objective ring + WoW-style ! quest pin */
.kr-map-node[data-goal="1"] .kr-map-dot{box-shadow:0 0 0 ${dp(3)} #F2B705,0 0 0 ${dp(6)} rgba(242,183,5,.38),0 ${dp(3)} 0 rgba(31,45,58,.35)}
.kr-map-pins{position:absolute;top:${dp(-4)};right:${dp(-4)};display:inline-flex;gap:${dp(2)};z-index:3;pointer-events:none}
.kr-map-pin{display:inline-flex;align-items:center;justify-content:center;width:${dp(20)};height:${dp(20)};border-radius:50%;
  background-color:#FFD23F;color:#1F2D3A;border:${dp(2)} solid #1F2D3A;font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:${dp(12)};
  box-shadow:0 ${dp(2)} 0 rgba(15,24,33,.45)}
.kr-map-pin--goal{background-color:#F2B705}
/* Bouncing red teardrop "You are here" map pin (MVP TownMapScene) */
.kr-map-here{position:absolute;bottom:calc(50% + ${dp(14)});left:50%;transform:translateX(-50%);width:${dp(18)};height:${dp(18)};
  border-radius:50% 50% 50% 0;background-color:#E8483B;border:${dp(2.5)} solid #1F2D3A;
  transform-origin:center;transform:translateX(-50%) rotate(-45deg);pointer-events:none;z-index:4;
  box-shadow:0 ${dp(2)} 0 rgba(15,24,33,.4);animation:kr-pin-bob 1s ease-in-out infinite}
.kr-map-here::after{content:"";position:absolute;inset:${dp(4)};border-radius:50%;background:#FFFDF8}
@keyframes kr-pin-bob{0%,100%{transform:translateX(-50%) translateY(0) rotate(-45deg)}50%{transform:translateX(-50%) translateY(${dp(-4)}) rotate(-45deg)}}
@media (prefers-reduced-motion:reduce){.kr-map-here{animation:none}}
.kr-map-info{display:flex;flex-direction:column;gap:${dp(8)};padding:${dp(12)} ${dp(14)};border:${dp(2.5)} solid #1F2D3A;border-radius:${dp(14)};
  background-color:#FFFBF2;color:#1F2D3A;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(4)} 0 rgba(12,20,28,.38);overflow-y:auto}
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
