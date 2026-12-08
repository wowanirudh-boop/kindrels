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
  save: stroke('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'),
  star: stroke('M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z'),
} as const;

export const SLICE_MENU_CSS = `
.kr-slice-dialog{width:min(94vw,${dp(640)})}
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
.kr-slice-tile>.kr-icon{grid-row:1/3;width:${dp(30)};height:${dp(30)};color:var(--kr-accent)}
.kr-slice-tile .kr-btn__label{font-size:var(--kr-fs-l);font-family:Fredoka,Nunito,sans-serif;font-weight:600}
.kr-slice-tile__sub{font-size:var(--kr-fs-s);font-weight:600;color:var(--kr-ink-soft)}
.kr-slice-tile:hover,.kr-slice-tile[data-kr-ring],.kr-slice-tile:focus-visible{background:#fff4dc;transform:translateY(${dp(-2)})}
.kr-slice-list{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-slice-note{margin:0;color:var(--kr-ink-soft);font-size:var(--kr-fs-s)}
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
