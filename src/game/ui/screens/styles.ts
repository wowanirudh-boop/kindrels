/**
 * The screens' style sheet, on the kit's tokens (paper and ink, the region accent in
 * `--kr-accent`). Sizes are dp through `--kr-dp`; text through the kit's `--kr-fs-*` scale.
 */
import { TOUCH_BAND_DP } from '../kit';

const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

export const SCREEN_CSS = `
.kr-root.kr-shell{position:fixed;inset:0;z-index:6;pointer-events:none}
.kr-shell__screens{position:absolute;inset:0;pointer-events:none}
.kr-shell__screen{position:absolute;inset:0;overflow:auto;pointer-events:auto;background:var(--kr-paper);
  background-image:linear-gradient(var(--kr-accent),var(--kr-accent));background-size:100% ${dp(5)};background-repeat:no-repeat}
.kr-shell__screen[hidden]{display:none}
.kr-shell .kr-screen{max-width:${dp(1180)};margin:0 auto}
.kr-shell .kr-screen__title{color:var(--kr-ink)}
.kr-shell .kr-screen__head{border-bottom-color:var(--kr-accent)}
.kr-muted{color:var(--kr-ink-soft);margin:0}
.kr-note{margin:0;padding:${dp(8)} ${dp(12)};border-left:${dp(4)} solid var(--kr-accent);background:var(--kr-card)}
.kr-warn{font-weight:800;color:var(--kr-danger)}
.kr-subhead{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-m);margin:${dp(8)} 0 ${dp(4)}}
.kr-row--end{justify-content:flex-end}
.kr-facts{display:grid;grid-template-columns:max-content 1fr;gap:${dp(4)} ${dp(12)};margin:0}
.kr-facts dt{font-weight:700}.kr-facts dd{margin:0}
.kr-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${dp(8)}}
.kr-list__row{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(6)} ${dp(12)};padding:${dp(8)};border:max(${dp(2)},var(--kr-line-w)) solid var(--kr-ink);border-radius:${dp(12)};background:var(--kr-card);box-shadow:0 ${dp(3)} 0 rgba(31,45,58,.14)}
.kr-list__label{font-weight:800;flex:1 1 ${dp(120)}}
.kr-list__desc{flex-basis:100%}
.kr-bag{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:${dp(12)};align-items:start}
.kr-bag__list .kr-btn{width:100%;justify-content:flex-start;text-align:left;gap:${dp(10)}}
.kr-bag__row{list-style:none}
.kr-bag__head{display:flex;align-items:center;gap:${dp(12)}}
.kr-bag__head>div{display:flex;flex-direction:column;gap:${dp(2)}}
.kr-item-icon{width:${dp(28)};height:${dp(28)};object-fit:contain;flex:none;filter:drop-shadow(0 1px 0 rgba(31,45,58,.25))}
.kr-item-icon--lg{width:${dp(52)};height:${dp(52)};padding:${dp(4)};border-radius:${dp(12)};background:#E4F3E2;border:${dp(2)} solid #C2DAC0}
.kr-bag__detail{display:flex;flex-direction:column;align-items:flex-start;gap:${dp(6)};padding:${dp(12)};border:max(${dp(2.5)},var(--kr-line-w)) solid var(--kr-ink);border-radius:${dp(14)};
  background-color:var(--kr-card);background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(10)}),var(--kr-paper-deep) calc(100% - ${dp(10)}),var(--kr-paper-deep) 100%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(4)} 0 rgba(31,45,58,.18);position:sticky;top:0}
.kr-bag__name{font-size:calc(1.15em)}
.kr-bag__desc{margin:0}
@media (max-width:560px){.kr-bag{grid-template-columns:1fr}.kr-bag__detail{position:static}}
.kr-filters{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-filters .kr-seg,.kr-shell .kr-seg{flex-wrap:wrap;max-width:100%}
.kr-pager{justify-content:center}

/* Region mark */
.kr-region-mark{display:inline-flex;align-items:center;justify-content:center;min-width:${dp(30)};height:${dp(22)};padding:0 ${dp(8)};
  border-radius:${dp(999)};font-weight:800;font-size:var(--kr-fs-xs);white-space:nowrap}

/* Shared dark-slate RPG shell for Team, Storage, Kindrel, Bag, Catalog (MVP style, v0.81+) */
.kr-shell__screen:has(.kr-screen--team),.kr-shell .kr-screen.kr-screen--team,
.kr-shell__screen:has(.kr-screen--rpg),.kr-shell .kr-screen.kr-screen--rpg{background:#243240;background-color:#243240}
.kr-shell__screen:has(.kr-screen--team),.kr-shell__screen:has(.kr-screen--rpg){background-image:linear-gradient(var(--kr-accent),var(--kr-accent));background-size:100% ${dp(5)};background-repeat:no-repeat}
.kr-shell .kr-screen.kr-screen--team,.kr-shell .kr-screen.kr-screen--rpg{max-width:${dp(1060)};color:#FFFDF8}
.kr-shell .kr-screen.kr-screen--team .kr-screen__title,.kr-shell .kr-screen.kr-screen--rpg .kr-screen__title{color:#FFFDF8}
.kr-shell .kr-screen.kr-screen--team .kr-screen__head,.kr-shell .kr-screen.kr-screen--rpg .kr-screen__head{border-bottom-color:rgba(255,255,255,.18)}
.kr-shell .kr-screen.kr-screen--team .kr-note,.kr-shell .kr-screen.kr-screen--rpg .kr-note{background-color:#2F4152;color:#E8F0F6;border-radius:${dp(10)};font-size:var(--kr-fs-s);border-left-color:var(--kr-accent)}
.kr-shell .kr-screen.kr-screen--team .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-muted{color:#CBD6E0}
.kr-shell .kr-screen.kr-screen--rpg .kr-panel .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-bag__detail .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-khead .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-cat-detail .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-cat-row .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-libmove .kr-muted,.kr-shell .kr-screen.kr-screen--rpg .kr-slot .kr-muted{color:#4A5662}
.kr-shell .kr-screen.kr-screen--team .kr-tabs__bar,.kr-shell .kr-screen.kr-screen--rpg .kr-tabs__bar{border-bottom-color:rgba(255,255,255,.18);gap:${dp(6)}}
.kr-shell .kr-screen.kr-screen--team .kr-tabs__tab,.kr-shell .kr-screen.kr-screen--rpg .kr-tabs__tab{color:#CBD6E0;border-radius:${dp(10)} ${dp(10)} 0 0}
.kr-shell .kr-screen.kr-screen--team .kr-tabs__tab[aria-selected="true"],.kr-shell .kr-screen.kr-screen--rpg .kr-tabs__tab[aria-selected="true"]{background-color:#334759;color:#FFFDF8;border-bottom-color:var(--kr-accent)}
.kr-shell .kr-screen.kr-screen--team .kr-list__row,.kr-shell .kr-screen.kr-screen--rpg .kr-list__row,.kr-shell .kr-screen.kr-screen--rpg .kr-panel,.kr-shell .kr-screen.kr-screen--rpg .kr-bag__detail,.kr-shell .kr-screen.kr-screen--rpg .kr-slot,.kr-shell .kr-screen.kr-screen--rpg .kr-libmove,.kr-shell .kr-screen.kr-screen--rpg .kr-tgraph,.kr-shell .kr-screen.kr-screen--rpg .kr-vlist,.kr-shell .kr-screen.kr-screen--rpg .kr-cat-detail,.kr-shell .kr-screen.kr-screen--rpg .kr-cat-row{color:var(--kr-ink)}
.kr-shell .kr-screen.kr-screen--rpg .kr-money{background-color:#2F4152;border-color:rgba(255,255,255,.24);color:#FFFDF8}
.kr-shell .kr-screen.kr-screen--rpg .kr-khead{background-color:var(--kr-card);color:var(--kr-ink);padding:${dp(12)} ${dp(14)};border:${dp(2.5)} solid var(--kr-ink);border-radius:${dp(14)};box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(4)} 0 rgba(12,20,28,.35)}
.kr-shell .kr-screen.kr-screen--rpg .kr-stage-art{background-color:#E4F3E2;border:${dp(2)} solid #C2DAC0}
.kr-shell .kr-screen.kr-screen--rpg .kr-exp-list,.kr-shell .kr-screen.kr-screen--rpg .kr-calc,.kr-shell .kr-screen.kr-screen--rpg .kr-filters{background-color:#2F4152;padding:${dp(10)} ${dp(12)};border-radius:${dp(12)};border:1px solid rgba(255,255,255,.14)}
.kr-shell .kr-screen.kr-screen--rpg .kr-exp__v{color:#FFFDF8}
.kr-shell .kr-screen.kr-screen--rpg .kr-field__label{color:#FFFDF8}
.kr-shell .kr-screen.kr-screen--rpg .kr-libmove .kr-field__label,.kr-shell .kr-screen.kr-screen--rpg .kr-panel .kr-field__label,.kr-shell .kr-screen.kr-screen--rpg .kr-bag__detail .kr-field__label{color:var(--kr-ink)}
.kr-shell .kr-screen.kr-screen--rpg .kr-seg__opt{color:var(--kr-ink)}
.kr-shell .kr-screen.kr-screen--rpg .kr-seg__opt[aria-checked="true"]{color:var(--kr-paper)}
.kr-team{display:grid;gap:${dp(12)};grid-template-columns:repeat(2,minmax(0,1fr))}
.kr-root[data-kr-layout="phoneLandscape"] .kr-team{grid-template-columns:repeat(2,minmax(0,1fr))}
.kr-root[data-kr-layout="portrait"] .kr-team{grid-template-columns:1fr}
.kr-tcard{display:flex;flex-direction:column;gap:${dp(8)};padding:${dp(10)} ${dp(12)};border:max(${dp(2.5)},var(--kr-line-w)) solid var(--kr-ink);border-radius:${dp(14)};
  background-color:var(--kr-card);color:var(--kr-ink);
  background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(8)}),var(--kr-paper-deep) calc(100% - ${dp(8)}),var(--kr-paper-deep) 100%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(4)} 0 rgba(12,20,28,.35);min-width:0}
.kr-tcard[data-dim="1"]{opacity:.55}
.kr-tcard[data-dim="1"] .kr-portrait{filter:grayscale(1)}
.kr-tcard--empty{align-items:center;justify-content:center;min-height:${dp(92)};border-style:dashed;color:var(--kr-ink-soft);box-shadow:none;background-image:none}
.kr-screen--team .kr-tcard--empty{background-color:#2A3A4A;border-color:rgba(255,255,255,.24);color:#B8C7D4;font-weight:700}
.kr-tcard__main{display:flex;align-items:center;gap:${dp(10)};min-height:var(--kr-hit);background:none;border:0;padding:0;text-align:left;cursor:pointer;border-radius:${dp(8)};min-width:0}
.kr-tcard .kr-portrait{background-color:#E4F3E2;border:${dp(2)} solid #C2DAC0;border-radius:${dp(12)}}
.kr-tcard__text{display:flex;flex-direction:column;gap:${dp(4)};min-width:0;flex:1}
.kr-tcard__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);display:flex;gap:${dp(6)};align-items:center;flex-wrap:wrap;min-width:0}
.kr-tcard__title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.kr-tcard__lv{font-family:Nunito,system-ui,sans-serif;font-size:var(--kr-fs-xs);font-weight:800;background-color:#E6DFD1;color:var(--kr-ink);padding:${dp(1)} ${dp(7)};border-radius:${dp(999)};white-space:nowrap}
.kr-tcard__types{display:flex;gap:${dp(4)};flex-wrap:wrap}
.kr-tcard__types .kr-type-chip{font-size:var(--kr-fs-xs);padding:${dp(1)} ${dp(7)}}
.kr-tcard .kr-btn{height:auto;min-height:var(--kr-touch-min,44px)}
.kr-tcard .kr-reason{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.2}
.kr-tcard__meta{display:flex;align-items:center;gap:${dp(6)};flex-wrap:wrap}
.kr-tcard__meta .kr-bar{flex:1 1 ${dp(120)};min-width:${dp(100)}}
.kr-tcard .kr-btn{white-space:nowrap;padding:${dp(4)} ${dp(10)};font-size:var(--kr-fs-s)}
.kr-tcard__extra{display:flex;gap:${dp(6)};flex-wrap:wrap}
.kr-tcard__extra .kr-btn{flex:1}
.kr-tcard__extra .kr-btn:not(.kr-btn--primary):not(.kr-btn--danger):not([aria-disabled="true"]){background-color:#EAE1D0;border:${dp(2)} solid #9A8F7E;box-shadow:0 ${dp(2)} 0 rgba(31,45,58,.18)}
.kr-ready-dot{display:inline-flex;align-items:center;padding:${dp(1)} ${dp(7)};border-radius:${dp(999)};background:var(--kr-ep);color:var(--kr-light);font-family:Nunito,system-ui,sans-serif;font-size:var(--kr-fs-xs);font-weight:800}
.kr-lead{background:var(--kr-accent);color:var(--kr-accent-ink);margin-right:${dp(2)}}
.kr-fainted{background:var(--kr-ink);color:var(--kr-paper)}
.kr-portrait__img,.kr-stage-art__img{display:block;width:100%;height:100%}
.kr-portrait__img svg,.kr-portrait__img img,.kr-stage-art__img img{display:block;width:100%;height:100%;object-fit:contain}
.kr-stage-art{display:inline-flex;align-items:center;justify-content:center;width:calc(var(--kr-dp) * var(--kr-frame));height:calc(var(--kr-dp) * var(--kr-frame));
  border-radius:${dp(14)};background:var(--kr-paper-deep);border:var(--kr-line-w) solid var(--kr-line);flex:none;overflow:hidden}
.kr-stage-art__img{width:calc(var(--kr-dp) * var(--kr-box));height:calc(var(--kr-dp) * var(--kr-box));max-width:100%;max-height:100%}

/* Kindrel */
.kr-khead{display:flex;gap:${dp(16)};align-items:center;flex-wrap:wrap}
.kr-khead__text{display:flex;flex-direction:column;gap:${dp(6)};flex:1 1 ${dp(220)}}
.kr-khead__text p{margin:0}
.kr-overview__cols{display:grid;gap:${dp(16)};grid-template-columns:repeat(auto-fit,minmax(min(100%,${dp(260)}),1fr))}
.kr-stats{border-collapse:collapse;width:100%;min-width:${dp(160)}}
.kr-stats th{text-align:left;padding:${dp(3)} ${dp(10)} ${dp(3)} 0;white-space:nowrap}
.kr-stats td.kr-stats__val{text-align:right;font-variant-numeric:tabular-nums;font-weight:800;padding:${dp(3)} ${dp(10)} ${dp(3)} 0;width:4ch}
.kr-stats td.kr-stats__barcell{width:100%;padding:${dp(3)} 0}
.kr-stats__track{display:block;height:${dp(10)};border-radius:${dp(999)};background:#E3DAC8;border:1.5px solid var(--kr-ink);overflow:hidden}
.kr-stats__fill{display:block;height:100%;border-radius:inherit;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.35)}
.kr-checklist ul,.kr-mini{list-style:none;margin:${dp(4)} 0;padding:0;display:flex;flex-direction:column;gap:${dp(2)}}
.kr-checklist li[data-ok="0"],.kr-mini li[data-ok="0"]{color:var(--kr-ink-soft)}
.kr-evo-ready{display:flex;flex-direction:column;gap:${dp(8)};margin-top:${dp(12)}}
.kr-slots{list-style:none;margin:0;padding:0;display:grid;gap:${dp(6)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(260)}),1fr))}
.kr-slot{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(8)};padding:${dp(6)} ${dp(10)};border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(8)};background:var(--kr-card);min-height:var(--kr-hit)}
.kr-slot[data-filled="0"]{border-style:dashed;color:var(--kr-ink-soft)}
.kr-slot__n{font-weight:800;color:var(--kr-accent)}
.kr-slot__name{flex:1;font-weight:700}
.kr-library{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${dp(6)}}
.kr-libmove{display:flex;flex-direction:column;gap:${dp(6)};padding:${dp(8)} ${dp(10)};border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(8)};background:var(--kr-card)}
.kr-libmove--unusable{background:var(--kr-paper-deep);color:var(--kr-ink-soft)}
.kr-libmove__head{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(8)}}
.kr-libmove__name{font-weight:800;flex:1 1 ${dp(120)}}
.kr-libmove__cost,.kr-slot__cost{font-variant-numeric:tabular-nums;font-size:var(--kr-fs-s)}
.kr-exp-list{list-style:none;margin:0;padding:0;display:grid;gap:${dp(4)} ${dp(16)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(300)}),1fr))}
.kr-exp{display:flex;align-items:center;gap:${dp(8)}}
.kr-exp .kr-type-chip{min-width:${dp(64)}}
.kr-exp .kr-bar{flex:1;min-width:${dp(80)}}
.kr-exp__v{min-width:5ch;text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.kr-calc{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-typestep{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(8)}}
.kr-calc__result{font-weight:800;font-size:var(--kr-fs-l);margin:0}

/* Talents */
.kr-talents__head{font-weight:800;margin:${dp(4)} 0}
.kr-tgraph{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(${dp(150)},1fr);gap:${dp(10)};overflow:auto;padding:${dp(6)};border-radius:${dp(12)};
  border:var(--kr-line-w) solid var(--kr-line);background:var(--kr-card);max-height:${dp(520)}}
.kr-tcol{display:flex;flex-direction:column;gap:${dp(6)};position:relative}
.kr-tcol::before{content:"";position:absolute;left:50%;top:${dp(34)};bottom:${dp(16)};width:${dp(3)};background:var(--kr-line);transform:translateX(-50%)}
.kr-tcol__head{font-weight:800;text-align:center;padding-bottom:${dp(4)};border-bottom:${dp(3)} solid var(--kr-accent);background:var(--kr-card);position:relative}
.kr-tcell{display:flex;gap:${dp(4)};justify-content:center;position:relative}
.kr-tnode{display:inline-flex;flex-direction:column;align-items:center;gap:${dp(2)};min-width:44px;min-height:44px;padding:${dp(4)};border-radius:${dp(10)};
  border:var(--kr-line-w) solid var(--kr-ink);background:var(--kr-paper);cursor:pointer;font-size:var(--kr-fs-xs);text-align:center;flex:1}
.kr-tnode--owned{background:var(--kr-accent);color:var(--kr-accent-ink);border-color:var(--kr-accent)}
.kr-tnode--locked{border-style:dashed;color:var(--kr-ink-soft)}
.kr-tnode[aria-selected="true"]{box-shadow:0 0 0 ${dp(3)} var(--kr-focus),0 0 0 ${dp(5)} var(--kr-focus-edge)}
.kr-tnode__glyph{font-size:var(--kr-fs-s)}
.kr-tlist{display:flex;flex-direction:column;gap:${dp(10)}}
.kr-tlist__group{display:flex;flex-direction:column;gap:${dp(6)}}

/* Evolution */
.kr-branches{display:grid;gap:${dp(12)};grid-template-columns:repeat(auto-fit,minmax(min(100%,${dp(300)}),1fr))}
.kr-branch{display:flex;flex-direction:column;gap:${dp(6)};padding:${dp(12)};border:${dp(2)} solid var(--kr-ink);border-radius:${dp(14)};background:var(--kr-card)}
.kr-branch__head{display:flex;gap:${dp(10)};align-items:center}
.kr-branch h2{font-size:var(--kr-fs-l)}
.kr-deltas{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(${dp(150)},1fr));gap:${dp(2)} ${dp(8)}}
.kr-delta{font-variant-numeric:tabular-nums}
.kr-delta--down{color:var(--kr-danger);font-weight:700}
.kr-delta--up{font-weight:700}
.kr-delta__glyph{display:inline-block;width:1.2em}
.kr-ep-surplus{font-weight:700}

/* Shell */
.kr-title{align-items:center;justify-content:center;gap:${dp(16)};text-align:center;min-height:100%}
.kr-title__name{font-size:var(--kr-fs-xxl);color:var(--kr-ink)}
.kr-title__sub{margin:0;color:var(--kr-ink-soft)}
.kr-title__menu{display:flex;flex-direction:column;gap:${dp(10)};width:min(100%,${dp(340)})}
.kr-steps{margin:0;font-weight:700;color:var(--kr-accent)}
.kr-looks,.kr-classes,.kr-diffs{display:grid;gap:${dp(8)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(180)}),1fr))}
.kr-classcard{display:flex;flex-direction:column;gap:${dp(4)}}
.kr-classcard p{font-size:var(--kr-fs-s)}
.kr-btn[aria-pressed="true"]::before{content:"✓";font-weight:800}
.kr-pause{display:grid;gap:${dp(8)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(200)}),1fr))}
.kr-money{display:flex;flex-wrap:wrap;gap:${dp(8)};align-items:center;padding:${dp(8)} ${dp(12)};border:var(--kr-line-w) dashed var(--kr-line);border-radius:${dp(8)}}
.kr-saveslot{display:flex;flex-direction:column;gap:${dp(6)};padding:${dp(10)};border:max(${dp(2.5)},var(--kr-line-w)) solid var(--kr-ink);border-radius:${dp(14)};
  background-color:var(--kr-card);background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(8)}),var(--kr-paper-deep) calc(100% - ${dp(8)}),var(--kr-paper-deep) 100%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.5),0 ${dp(4)} 0 rgba(31,45,58,.18)}
.kr-trainer-card{display:flex;flex-direction:column;gap:${dp(10)};padding:${dp(16)};border:${dp(3)} solid var(--kr-ink);border-radius:${dp(14)};
  background-color:var(--kr-card);background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(10)}),var(--kr-paper-deep) calc(100% - ${dp(10)}),var(--kr-paper-deep) 100%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.55),0 ${dp(5)} 0 rgba(31,45,58,.22);
  border-top:${dp(10)} solid var(--kr-accent);max-width:${dp(520)}}

/* HUD */
.kr-hud{position:absolute;left:0;right:0;top:0;pointer-events:none;z-index:var(--kr-z-hud)}
.kr-hud__bar{display:flex;align-items:flex-start;gap:${dp(8)};padding:max(var(--kr-safe-top),${dp(8)}) max(var(--kr-safe-right),${dp(10)}) 0 max(var(--kr-safe-left),${dp(10)})}
.kr-hud__left{display:flex;flex-direction:column;align-items:flex-start;gap:${dp(6)};flex:1;min-width:0}
.kr-hud__area{pointer-events:none;background-color:var(--kr-paper);background-image:linear-gradient(180deg,var(--kr-paper) 0%,var(--kr-paper) calc(100% - ${dp(6)}),var(--kr-paper-deep) calc(100% - ${dp(6)}),var(--kr-paper-deep) 100%);
  border:${dp(2.5)} solid var(--kr-ink);border-left:${dp(8)} solid var(--kr-accent);border-radius:${dp(12)};
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);
  padding:${dp(4)} ${dp(14)};font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l)}
.kr-hud__objective{pointer-events:auto;min-height:var(--kr-hit);display:flex;align-items:center;gap:${dp(6)};max-width:100%;
  background:var(--kr-paper);border:${dp(2)} solid var(--kr-ink);border-radius:${dp(12)};
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);padding:0 ${dp(12)};font-size:var(--kr-fs-s);font-weight:700;text-align:left;cursor:pointer;opacity:.96}
.kr-hud__objective-label{font-weight:800;color:var(--kr-accent)}
.kr-hud__menu{pointer-events:auto;position:relative;min-width:var(--kr-hit);min-height:var(--kr-hit);width:${dp(56)};height:${dp(56)};border-radius:${dp(14)};
  border:${dp(3)} solid var(--kr-ink);background:#4B5C6B;color:#FFFDF8;
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 44%,transparent 44%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.kr-hud__objective:active,.kr-hud__menu:active{transform:translateY(${dp(2)});box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.3),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(2)} 0 #15202B,0 ${dp(4)} ${dp(8)} rgba(10,16,22,.28)}
.kr-hud__dot{position:absolute;top:${dp(-4)};right:${dp(-4)};width:${dp(16)};height:${dp(16)};border-radius:50%;background:var(--kr-accent);border:${dp(2)} solid var(--kr-paper)}
.kr-hud__dot[hidden]{display:none}
.kr-hud__saving{pointer-events:none;align-self:center;font-size:var(--kr-fs-s)}
.kr-shell .kr-touch__menu{display:none}
.kr-shell[data-mode="title"] .kr-touch,.kr-shell[data-mode="title"] .kr-hud{display:none}
.kr-root[data-kr-layout="portrait"] .kr-hud{max-height:calc(100% - var(--kr-dp) * ${TOUCH_BAND_DP})}
`;

const STYLE_ID = 'kr-screen-styles';

export function ensureScreenStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = SCREEN_CSS;
  doc.head.append(style);
}
