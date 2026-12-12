/**
 * The in-world menu's look (track UX1): tiles with icons, Kindrel rows with portraits, item rows
 * with descriptions, and the HUD's wallet and Menu button. Sizes are dp through `--kr-dp`, as in
 * the kit, so they follow the viewport and the text-size setting.
 */

const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

const stroke = (d: string, w = 2) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** 24×24 line icons for the menu tiles (original drawings). */
export const MENU_ICONS = {
  party: stroke(
    'M8.5 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6zM3 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 11a2.5 2.5 0 1 0 0-5M16.5 14c2.2.3 3.9 1.9 4.5 5',
  ),
  bag: stroke('M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2M9 12h6'),
  catalog: stroke('M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6'),
  map: stroke('M3 6l6-2l6 2l6-2v14l-6 2l-6-2l-6 2zM9 4v14M15 6v14'),
  options: stroke('M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4'),
  controls: stroke(
    'M7 6h10q3 0 4 6l1 5q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-5q1-6 4-6zM6 11h4M8 9v4M15 12h.1M18 10h.1',
  ),
  save: stroke('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'),
  chart: stroke('M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16'),
  door: stroke('M6 21V4h10v17M4 21h16M13 12h.01M16 4l3 2v15'),
  star: stroke('M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z'),
  /** The quest log (track TOWNLIFE-CORE): a scroll with lines. */
  quests: stroke(
    'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7M7 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zM9 9h7M9 13h7M9 17h4',
  ),
  /** Clean 3-bar menu glyph for the world HUD button (v0.81). */
  menu: stroke('M4 7h16M4 12h16M4 17h16', 2.4),
} as const;

export const SLICE_MENU_CSS = `
.kr-slice-dialog{width:min(94vw,${dp(640)})}
.kr-slice-dialog--wide{width:min(98vw,${dp(1040)})}
.kr-slice-dialog--wide .kr-chart__wrap{max-height:min(66vh,${dp(600)})}
.kr-slice-dialog--menu{width:min(96vw,${dp(940)});background:#f4efe6;isolation:isolate}
.kr-slice-backdrop{position:absolute;left:50%;top:50%;width:100vw;height:100vh;object-fit:cover;transform:translate(-50%,-50%);z-index:-1;pointer-events:none;opacity:.06}
.kr-scrim:has(.kr-slice-dialog--menu) .kr-scrim__shade{background:rgba(27,23,18,.35)}
.kr-slice-menu__cols{display:grid;gap:${dp(14)};grid-template-columns:minmax(${dp(250)},1fr) 2fr;align-items:start}
@media (max-width:720px){.kr-slice-menu__cols{grid-template-columns:1fr}}
.kr-card{display:flex;flex-direction:column;gap:${dp(8)};padding:${dp(14)};border-radius:${dp(14)};background:#2b3352;color:#f4efe6;
  border:var(--kr-line-w) solid #1b1712;box-shadow:0 ${dp(4)} 0 rgba(27,23,18,.4)}
.kr-card__title{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-xl);margin:0 0 ${dp(4)}}
.kr-card__head{display:flex;align-items:baseline;justify-content:space-between;gap:${dp(8)};flex-wrap:wrap;margin:0 0 ${dp(4)}}
.kr-card__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-xl);margin:0;overflow-wrap:anywhere}
.kr-card__where{opacity:.8;font-weight:700}
.kr-card__row{display:flex;justify-content:space-between;align-items:center;gap:${dp(8)};font-weight:700}
.kr-card__label{opacity:.75;font-size:var(--kr-fs-s);text-transform:uppercase;letter-spacing:.05em}
.kr-card__value{font-variant-numeric:tabular-nums}
.kr-card__badges{display:inline-flex;gap:${dp(4)};flex-wrap:wrap;justify-content:flex-end}
.kr-card__badges>i{display:inline-block;width:${dp(16)};height:${dp(18)};background:rgba(244,239,230,.22)}
.kr-card__badges--hex>i{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.kr-card__badges--hex>i.on{background:#ffd23f}
.kr-card__badges--dot>i{width:${dp(12)};height:${dp(12)};border-radius:50%}
.kr-card__badges--dot>i.on{background:#ffb45e}
.kr-card__team{display:flex;gap:${dp(6)};flex-wrap:wrap;padding-top:${dp(4)}}
.kr-card__team .kr-portrait{background:rgba(244,239,230,.9)}
.kr-card__goal{margin-top:${dp(4)};padding:${dp(8)} ${dp(10)};border-radius:${dp(10)};background:#ffd23f;color:#1b1712;font-weight:700;font-size:var(--kr-fs-s)}
.kr-slice-controls{display:flex;flex-wrap:wrap;gap:${dp(16)};justify-content:center;align-items:center;font-size:var(--kr-fs-s);font-weight:700;color:var(--kr-ink-soft)}
.kr-slice-controls .kr-keyhint[data-device="touch"]{display:none}
.kr-chart__wrap{overflow:auto;max-height:min(60vh,${dp(520)})}
.kr-chart{border-collapse:collapse;font-size:var(--kr-fs-s)}
.kr-chart th,.kr-chart td{border:1px solid var(--kr-line);padding:${dp(2)};text-align:center}
.kr-chart thead th{position:sticky;top:0;background:var(--kr-paper)}
.kr-chart tbody th{position:sticky;left:0;background:var(--kr-paper)}
.kr-chart__col .kr-type-chip{writing-mode:vertical-rl;transform:rotate(180deg)}
.kr-chart__cell{width:${dp(30)};height:${dp(26)};font-weight:800}
.kr-chart__cell--strong{background:#dff3e3;color:#14622c}
.kr-chart__cell--weak{background:#fbecd2;color:#7a4a00}
.kr-chart__cell--none{background:#f8dede;color:#8a1c1c}
.kr-chart__corner{font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-slice-menu{display:flex;flex-direction:column;gap:${dp(12)}}
.kr-slice-strip{display:flex;align-items:center;justify-content:space-between;gap:${dp(8)};padding:${dp(6)} ${dp(10)};
  border-radius:${dp(12)};background:var(--kr-paper-deep);border:var(--kr-line-w) solid var(--kr-line)}
.kr-slice-strip__party{display:flex;gap:${dp(6)};flex-wrap:wrap}
.kr-slice-strip__party .kr-portrait{background:var(--kr-card)}
.kr-slice-strip__marks{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
.kr-slice-tiles{display:grid;gap:${dp(10)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(230)}),1fr))}
.kr-btn.kr-slice-tile{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;justify-items:start;align-items:center;
  column-gap:${dp(12)};row-gap:0;padding:${dp(10)} ${dp(14)};min-height:${dp(64)};text-align:left;border-radius:${dp(12)};
  transition:transform var(--kr-dur-fast) ease-out,background-color var(--kr-dur-fast)}
.kr-slice-tile>.kr-icon{grid-row:1/3;width:${dp(40)};height:${dp(40)};padding:${dp(7)};border-radius:${dp(12)};color:#fff;background:var(--tile,var(--kr-accent));box-shadow:0 ${dp(3)} 0 rgba(27,23,18,.35)}
.kr-btn.kr-slice-tile{border-bottom-width:${dp(4)}}
.kr-slice-tile .kr-btn__label{font-size:var(--kr-fs-l);font-family:Fredoka,Nunito,sans-serif;font-weight:600}
.kr-slice-tile__sub{font-size:var(--kr-fs-s);font-weight:600;color:var(--kr-ink-soft)}
.kr-slice-tile:hover,.kr-slice-tile[data-kr-ring],.kr-slice-tile:focus-visible{background:color-mix(in srgb,var(--tile,#ffd23f) 14%,#fffaf0);transform:translateY(${dp(-2)})}
.kr-slice-list{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-control-list{margin:0}
.kr-control-list>div{display:flex;align-items:center;justify-content:space-between;gap:${dp(8)};padding:${dp(6)} ${dp(4)};border-radius:${dp(6)};scroll-margin-block:${dp(6)}}
.kr-control-list>div:nth-child(odd){background:var(--kr-paper-deep)}
.kr-control-list dd{margin:0;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:${dp(5)}}
.kr-glossary{margin:0;max-height:min(64vh,${dp(560)});overflow:auto;padding-right:${dp(4)}}
.kr-glossary dt{font-weight:700;margin-top:${dp(8)}}
.kr-glossary dd{margin:${dp(2)} 0 0 0}
.kr-quests{display:flex;flex-direction:column;gap:${dp(10)};max-height:min(64vh,${dp(560)});overflow:auto;padding-right:${dp(4)}}
.kr-quest{border:1px solid rgba(27,23,18,.18);border-radius:${dp(10)};padding:${dp(10)} ${dp(12)};background:rgba(255,255,255,.55)}
.kr-quest__title{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0 0 ${dp(2)};overflow-wrap:anywhere}
.kr-quest__giver{margin:0;font-size:var(--kr-fs-s);color:var(--kr-ink-soft)}
.kr-quest__story{margin:${dp(4)} 0 0;font-size:var(--kr-fs-s);font-style:italic}
.kr-quest__steps{list-style:none;margin:${dp(6)} 0 0;padding:0;display:flex;flex-direction:column;gap:${dp(3)}}
.kr-quest__step{display:flex;gap:${dp(6)};align-items:baseline;overflow-wrap:anywhere}
.kr-quest__step--done{color:var(--kr-ink-soft);text-decoration:line-through}
.kr-quest__step--now{font-weight:700}
.kr-quests__head{margin:${dp(4)} 0 0;font-size:var(--kr-fs-m);font-weight:700}
.kr-quests__done{margin:0;list-style:none;padding-left:${dp(4)};font-size:var(--kr-fs-s);color:var(--kr-ink-soft)}
.kr-slice-note{margin:0;color:var(--kr-ink-soft);font-size:var(--kr-fs-s)}
.kr-btn.kr-slice-menubtn{background:#2B3A48;color:#FFFDF8;border:${dp(2.5)} solid #1F2D3A;border-radius:${dp(12)};
  padding:${dp(6)} ${dp(12)};gap:${dp(8)};font-family:Fredoka,Nunito,sans-serif;font-weight:600;
  background-image:linear-gradient(180deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.16) 44%,transparent 44%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.3)}
.kr-btn.kr-slice-menubtn:hover{background-color:#344759}
.kr-btn.kr-slice-menubtn:active:not([aria-disabled="true"]){transform:translateY(${dp(2)});box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.3),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(2)} 0 #15202B,0 ${dp(4)} ${dp(8)} rgba(10,16,22,.28)}
.kr-slice-menubtn .kr-slice-keyhint .kr-keyhint__glyph{background:#18232E;border-color:#101820;color:#F5F8FA;opacity:1;box-shadow:inset 0 ${dp(1)} 0 rgba(255,255,255,.25),0 ${dp(2)} 0 #101820;text-shadow:none}
.kr-slice-wallet{margin:0;font-weight:800}
.kr-slice-kindrel{display:flex;gap:${dp(12)};align-items:center;padding:${dp(8)} ${dp(10)};border-radius:${dp(12)};
  background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-line)}
.kr-slice-kindrel--fainted{opacity:.7}
.kr-slice-kindrel--fainted .kr-portrait{filter:grayscale(1)}
.kr-slice-kindrel__body{flex:1;min-width:0;display:flex;flex-direction:column;gap:${dp(4)}}
.kr-slice-kindrel__head{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(6)}}
.kr-slice-kindrel__name{font-size:var(--kr-fs-l);font-family:Fredoka,Nunito,sans-serif;font-weight:600}
.kr-slice-kindrel__lv{font-weight:800;font-variant-numeric:tabular-nums}
.kr-slice-kindrel__hp{display:flex;align-items:center;gap:${dp(8)}}
.kr-slice-kindrel__hp .kr-bar{flex:1}
.kr-slice-kindrel__hpnum{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:var(--kr-fs-s)}
.kr-slice-kindrel__more{display:flex;flex-direction:column;gap:${dp(6)};margin-top:${dp(2)}}
.kr-slice-kindrel__xp{display:flex;align-items:center;gap:${dp(8)}}
.kr-slice-kindrel__xp .kr-bar{flex:1}
.kr-slice-kindrel__xp .kr-bar__track{height:${dp(6)}}
.kr-slice-kindrel__xplabel{font-size:var(--kr-fs-xs);font-weight:800;color:#2f6fae}
.kr-slice-kindrel__actions{display:flex;flex-wrap:wrap;gap:${dp(6)};align-items:center}
.kr-slice-kindrel__actions .kr-btn{min-height:${dp(38)};padding:${dp(2)} ${dp(12)};font-size:var(--kr-fs-s)}
.kr-slice-kindrel__slot{font-weight:800;font-size:var(--kr-fs-s);color:var(--kr-ink-soft);margin-right:auto}
.kr-slice-kindrel .kr-portrait,.kr-slice-kindrel__name{cursor:pointer}
.kr-slice-kindrel{align-items:flex-start}
.kr-slice-moves{display:flex;flex-wrap:wrap;gap:${dp(4)}}
.kr-slice-move{font-size:var(--kr-fs-xs);font-weight:800;padding:${dp(1)} ${dp(8)};border-radius:${dp(999)};
  border-left:${dp(5)} solid var(--kb-type,var(--kr-line));background:color-mix(in srgb,var(--kb-type,#ccc) 15%,var(--kr-card))}
.kr-slice-empty{margin:0;padding:${dp(16)};text-align:center;font-weight:700;border:var(--kr-line-w) dashed var(--kr-line);border-radius:${dp(12)}}
.kr-slice-detail__top{display:flex;gap:${dp(14)};align-items:center}
.kr-slice-detail__top .kr-slice-kindrel__body{gap:${dp(8)}}
.kr-slice-detail__h{margin:${dp(4)} 0 0;font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l)}
.kr-slice-movecard{padding:${dp(8)} ${dp(12)};border-radius:${dp(10)};border:var(--kr-line-w) solid var(--kr-line);
  border-left:${dp(7)} solid var(--kb-type,var(--kr-line));background:color-mix(in srgb,var(--kb-type,#ccc) 10%,var(--kr-card))}
.kr-slice-movecard__head{display:flex;flex-wrap:wrap;gap:${dp(8)};align-items:center}
.kr-slice-movecard p{margin:${dp(4)} 0 0}
.kr-slice-fainted{background:var(--kr-ink);color:var(--kr-paper)}
.kr-slice-item{display:flex;align-items:center;gap:${dp(12)};padding:${dp(8)} ${dp(10)};border-radius:${dp(12)};
  background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-line)}
.kr-slice-item__text{flex:1;min-width:0;display:flex;flex-direction:column;gap:${dp(2)}}
.kr-slice-item__head{display:flex;gap:${dp(8)};align-items:baseline}
.kr-slice-item__count{font-weight:800;font-variant-numeric:tabular-nums}
.kr-slice-item__desc{font-size:var(--kr-fs-s);color:var(--kr-ink-soft)}
.kr-slice-keyhint{display:inline-flex}
.kr-slice-keyhint .kr-keyhint__glyph{font-size:var(--kr-fs-xs);padding:0 ${dp(4)};border:${dp(1.5)} solid currentColor;border-radius:${dp(4)};opacity:.75}
.kr-slice-keyhint .kr-keyhint[data-device="touch"]{display:none}
.kr-area-banner{position:absolute;left:50%;top:max(var(--kr-safe-top,0px),${dp(12)});transform:translateX(-50%);text-align:center;max-width:70vw;
  padding:${dp(8)} ${dp(22)};border-radius:${dp(12)};background:rgba(27,23,18,.86);color:#f4efe6;
  border-bottom:${dp(4)} solid var(--kr-accent);font-family:Fredoka,Nunito,sans-serif;pointer-events:none;
  animation:kr-area-in 2600ms ease-out forwards}
.kr-area-banner__name{font-size:var(--kr-fs-xl);font-weight:600;line-height:1.1}
.kr-area-banner__region{font-size:var(--kr-fs-s);opacity:.8;font-family:Nunito,sans-serif;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
@keyframes kr-area-in{0%{opacity:0;transform:translate(-50%,${dp(-20)})}12%{opacity:1;transform:translate(-50%,0)}82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,0)}}
.kr-slice-goal{position:absolute;right:calc(var(--kr-safe-right,0px) + 8px);top:calc(var(--kr-safe-top,0px) + 70px);max-width:min(46vw,${dp(360)});
  padding:${dp(6)} ${dp(12)};border-radius:${dp(10)};background:rgba(244,239,230,.94);color:#1b1712;font-weight:700;font-size:var(--kr-fs-s);
  border-left:${dp(4)} solid var(--kr-accent);pointer-events:none}
.kr-slice-goal[hidden]{display:none}
.kr-encounter{position:absolute;inset:0;pointer-events:none;z-index:20;background:#fff;animation:kr-enc-flash 620ms steps(1,end) forwards}
.kr-encounter::after{content:"";position:absolute;inset:0;background:#1b1712;clip-path:circle(0% at 50% 50%);animation:kr-enc-iris 620ms ease-in forwards}
.kr-encounter--reduced{animation:kr-fade-in 220ms ease-out forwards;background:#1b1712}
.kr-encounter--reduced::after{display:none}
.kr-encounter--out{transition:opacity 420ms ease-out;opacity:0!important}
@keyframes kr-enc-flash{0%{opacity:.9}12%{opacity:0}24%{opacity:.9}36%{opacity:0}48%{opacity:.85}60%,100%{opacity:1;background:transparent}}
@keyframes kr-enc-iris{0%,50%{clip-path:circle(0% at 50% 50%)}100%{clip-path:circle(75% at 50% 50%)}}
@keyframes kr-fade-in{from{opacity:0}to{opacity:1}}
.kr-heal-glow{position:absolute;inset:0;pointer-events:none;z-index:20;background:radial-gradient(circle,rgba(190,255,214,.85),rgba(120,220,170,.35) 60%,transparent);
  animation:kr-heal 1200ms ease-out forwards}
@keyframes kr-heal{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.kr-area-banner{animation-name:kr-fade-only}.kr-slice-tile{transition:none}}
@keyframes kr-fade-only{0%{opacity:0}10%{opacity:1}85%{opacity:1}100%{opacity:0}}
`;
