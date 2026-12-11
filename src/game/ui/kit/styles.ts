/** The kit's style sheet. Sizes are dp through `--kr-dp`; touch targets never drop below 44 CSS px. */

const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;
const fs = (n: number): string => `max(13px, calc(var(--kr-dp) * ${n} * var(--kr-text)))`;
const hit = 'max(44px, calc(var(--kr-dp) * 44))';

export const KIT_CSS = `
.kr-root{position:relative;font-family:Nunito,system-ui,sans-serif;color:var(--kr-ink);font-size:${fs(16)};line-height:1.35;
  --kr-fs-xs:${fs(12)};--kr-fs-s:${fs(14)};--kr-fs-m:${fs(16)};--kr-fs-l:${fs(20)};--kr-fs-xl:${fs(26)};--kr-fs-xxl:${fs(34)};
  --kr-hit:${hit};--kr-line-w:calc(var(--kr-dp) * var(--kr-border));-webkit-tap-highlight-color:transparent}
.kr-root *,.kr-root *::before,.kr-root *::after{box-sizing:border-box}
:where(.kr-root) button{font:inherit;color:inherit}
.kr-root h1,.kr-root h2{font-family:Fredoka,Nunito,sans-serif;font-weight:600;margin:0}
.kr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.kr-icon{width:1.25em;height:1.25em;flex:none}
.kr-root [data-kr-ring],.kr-root :focus-visible{outline:none;
  box-shadow:0 0 0 ${dp(2)} var(--kr-focus-edge),0 0 0 ${dp(5)} var(--kr-focus),0 0 0 ${dp(7)} var(--kr-focus-edge)}
.kr-root :focus:not(:focus-visible):not([data-kr-ring]){outline:none}
.kr-root [aria-disabled="true"]{cursor:not-allowed}

/* Layout */
.kr-screen{display:flex;flex-direction:column;min-height:100%;background:var(--kr-paper);
  padding:max(var(--kr-safe-top),${dp(8)}) max(var(--kr-safe-right),${dp(12)}) max(var(--kr-safe-bottom),${dp(12)}) max(var(--kr-safe-left),${dp(12)})}
.kr-screen__head{display:flex;align-items:center;gap:${dp(12)};padding-bottom:${dp(8)};border-bottom:var(--kr-line-w) solid var(--kr-line)}
.kr-screen__title{font-size:var(--kr-fs-xl);flex:1}
.kr-screen__actions{display:flex;gap:${dp(8)};flex-wrap:wrap}
.kr-screen__body{flex:1;padding-top:${dp(12)};display:flex;flex-direction:column;gap:${dp(16)}}
.kr-panel{background-color:var(--kr-card);background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(10)}),var(--kr-paper-deep) calc(100% - ${dp(10)}),var(--kr-paper-deep) 100%);
  border:max(${dp(2.5)},var(--kr-line-w)) solid var(--kr-ink);border-radius:${dp(14)};padding:${dp(16)};display:flex;flex-direction:column;gap:${dp(12)};
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28)}
.kr-panel__title{font-size:var(--kr-fs-l)}
.kr-grid{display:grid;gap:${dp(12)};grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(var(--kr-dp) * var(--kr-grid-min))),1fr));align-items:start}
.kr-row{display:flex;flex-wrap:wrap;gap:${dp(8)};align-items:center}

/* Buttons */
.kr-btn,.kr-icon-btn,.kr-text,.kr-kcard{min-height:var(--kr-hit);min-width:var(--kr-hit);border-radius:${dp(12)};cursor:pointer;
  border:max(${dp(2.5)},var(--kr-line-w)) solid var(--kr-ink);background:var(--kr-card);color:var(--kr-ink)}
.kr-btn,.kr-icon-btn{box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);
  transition:transform var(--kr-dur-fast),box-shadow var(--kr-dur-fast),filter var(--kr-dur-fast)}
.kr-btn:hover:not([aria-disabled="true"]),.kr-icon-btn:hover:not([aria-disabled="true"]){filter:brightness(1.04);transform:translateY(${dp(-1)})}
.kr-btn:active:not([aria-disabled="true"]),.kr-icon-btn:active:not([aria-disabled="true"]){transform:translateY(${dp(2)});
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.3),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(2)} 0 #15202B,0 ${dp(4)} ${dp(8)} rgba(10,16,22,.28)}
.kr-btn{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:${dp(4)} ${dp(8)};padding:${dp(6)} ${dp(16)};font-weight:700;position:relative;overflow:hidden}
.kr-btn--primary{background:var(--kr-accent);border-color:var(--kr-ink);color:var(--kr-accent-ink);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 44%,transparent 44%);
  text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.28);font-family:Fredoka,Nunito,sans-serif;font-weight:600}
.kr-btn--danger{background:var(--kr-danger);border-color:var(--kr-ink);color:var(--kr-light);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 44%,transparent 44%);
  text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.28);font-family:Fredoka,Nunito,sans-serif;font-weight:600}
.kr-btn--ghost{border-color:transparent;background:transparent;box-shadow:none}
.kr-btn--ghost:hover:not([aria-disabled="true"]){background:rgba(31,45,58,.08);filter:none;transform:none}
.kr-btn--ghost:active:not([aria-disabled="true"]){transform:none;box-shadow:none}
.kr-btn[aria-disabled="true"],.kr-kcard[aria-disabled="true"],.kr-text[aria-disabled="true"]{background:var(--kr-paper-deep);border-style:dashed;border-color:var(--kr-ink-soft);color:var(--kr-ink);box-shadow:none}
.kr-reason{flex-basis:100%;font-size:var(--kr-fs-xs);font-weight:700;color:var(--kr-ink-soft);text-shadow:none;font-family:Nunito,system-ui,sans-serif}
.kr-btn .kr-reason{color:inherit}
.kr-icon-btn{display:inline-flex;align-items:center;justify-content:center;padding:${dp(6)}}
.kr-icon-btn[aria-disabled="true"]{border-style:dashed;background:var(--kr-paper-deep);box-shadow:none}

/* Fields */
.kr-field{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(6)} ${dp(12)}}
.kr-field__label{flex:1 1 ${dp(120)};font-weight:700}
.kr-toggle{display:inline-flex;align-items:center;gap:${dp(8)};min-height:var(--kr-hit);min-width:var(--kr-hit);background:none;border:0;cursor:pointer;padding:0 ${dp(4)};border-radius:${dp(8)}}
.kr-toggle__track{width:${dp(44)};height:${dp(24)};border-radius:${dp(999)};background:var(--kr-paper-deep);border:var(--kr-line-w) solid var(--kr-ink);position:relative}
.kr-toggle__knob{position:absolute;top:50%;left:${dp(3)};width:${dp(16)};height:${dp(16)};border-radius:50%;background:var(--kr-ink);transform:translateY(-50%);transition:left var(--kr-dur-fast)}
.kr-toggle[aria-checked="true"] .kr-toggle__track{background:var(--kr-accent)}
.kr-toggle[aria-checked="true"] .kr-toggle__knob{left:${dp(23)};background:var(--kr-accent-ink)}
.kr-seg{display:inline-flex;border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(8)};overflow:hidden;cursor:pointer}
.kr-seg__opt{min-height:var(--kr-hit);min-width:var(--kr-hit);display:inline-flex;align-items:center;justify-content:center;padding:0 ${dp(12)};background:var(--kr-card)}
.kr-seg__opt+.kr-seg__opt{border-left:var(--kr-line-w) solid var(--kr-ink)}
.kr-seg__opt[aria-checked="true"]{background:var(--kr-ink);color:var(--kr-paper);font-weight:700}
.kr-seg__opt[aria-checked="true"]::before{content:"✓";margin-right:${dp(6)}}
.kr-slider{display:inline-flex;align-items:center;gap:${dp(12)};min-height:var(--kr-hit);min-width:${dp(200)};touch-action:none;cursor:pointer;border-radius:${dp(8)};padding:0 ${dp(8)}}
.kr-slider__track{position:relative;flex:1;height:${dp(8)};border-radius:${dp(4)};background:var(--kr-paper-deep);border:1px solid var(--kr-line)}
.kr-slider__fill{position:absolute;inset:0 auto 0 0;background:var(--kr-accent);border-radius:inherit}
.kr-slider__thumb{position:absolute;top:50%;width:${dp(22)};height:${dp(22)};border-radius:50%;background:var(--kr-card);border:${dp(3)} solid var(--kr-ink);transform:translate(-50%,-50%)}
.kr-slider__value{min-width:3ch;text-align:right;font-variant-numeric:tabular-nums}
.kr-stepper{display:inline-flex;align-items:center;border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(8)};background:var(--kr-card)}
.kr-stepper__btn{min-height:var(--kr-hit);min-width:var(--kr-hit);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.kr-stepper__value{min-width:4ch;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}
.kr-text{display:inline-flex;align-items:center;justify-content:space-between;gap:${dp(8)};padding:0 ${dp(12)};min-width:${dp(180)};text-align:left}
.kr-text__value--empty{color:var(--kr-ink-soft);font-style:italic}
.kr-hold__fill{position:absolute;inset:0;background:var(--kr-dark);opacity:.35;transform:scaleX(0);transform-origin:left}
.kr-hold__hint{flex-basis:100%;font-size:var(--kr-fs-xs);font-weight:400}
.kr-hold>*:not(.kr-hold__fill){position:relative}

/* Tabs and lists */
.kr-tabs{display:flex;flex-direction:column;gap:${dp(8)}}
.kr-tabs__bar{display:flex;gap:${dp(4)};border-bottom:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(8)} ${dp(8)} 0 0;cursor:pointer;flex-wrap:wrap}
.kr-tabs__tab{min-height:var(--kr-hit);min-width:var(--kr-hit);display:inline-flex;align-items:center;padding:0 ${dp(14)};border-bottom:${dp(4)} solid transparent}
.kr-tabs__tab[aria-selected="true"]{border-bottom-color:var(--kr-accent);font-weight:700}
.kr-tabs__tab[aria-disabled="true"]{color:var(--kr-ink-soft);text-decoration:line-through}
.kr-tabs__panel{padding:${dp(8)} 0}
.kr-vlist{overflow-y:auto;position:relative;border:var(--kr-line-w) solid var(--kr-line);border-radius:${dp(8)};background:var(--kr-card)}
.kr-vlist__inner{position:relative}
.kr-vlist__row{position:absolute;left:0;right:0;display:flex;align-items:center;gap:${dp(8)};padding:0 ${dp(12)};border-bottom:1px solid var(--kr-paper-deep);cursor:pointer;min-height:44px}
.kr-vlist__row[aria-selected="true"]{background:var(--kr-paper-deep);font-weight:700;box-shadow:inset ${dp(4)} 0 var(--kr-accent)}

/* Chips */
.kr-chip,.kr-type-chip{display:inline-flex;align-items:center;gap:${dp(4)};padding:${dp(2)} ${dp(8)};border-radius:${dp(999)};font-size:var(--kr-fs-s);font-weight:800;letter-spacing:.03em;white-space:nowrap}
.kr-type-chip{border:${dp(1.5)} solid rgba(31,45,58,.45);box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.28)}
.kr-type-chip__name{font-weight:700;letter-spacing:0}
.kr-stage{background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-ink)}
.kr-stage--down{border-style:dashed}
.kr-expertise{background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-expertise);padding-left:${dp(2)}}

/* Bars and pips */
.kr-bar{display:flex;align-items:center;gap:${dp(8)};min-width:${dp(160)}}
.kr-bar__track{position:relative;flex:1;height:${dp(13)};border-radius:${dp(999)};background:#3A4856;border:${dp(2)} solid var(--kr-ink);overflow:hidden}
.kr-bar__fill{position:absolute;inset:0 auto 0 0;background:var(--kr-bar);border-radius:inherit;box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.35)}
.kr-bar__ghost{position:absolute;top:0;bottom:0;background:#FFE9A8;opacity:.85}
.kr-bar__notch{position:absolute;top:0;bottom:0;width:2px;background:rgba(31,45,58,.75);z-index:1}
.kr-bar__num{font-size:var(--kr-fs-s);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.kr-bar--hp{--kr-bar:var(--kr-hp-good)}
.kr-bar--hp[data-band="mid"]{--kr-bar:var(--kr-hp-mid)}
.kr-bar--hp[data-band="mid"] .kr-bar__fill{background-image:repeating-linear-gradient(135deg,transparent 0 ${dp(6)},rgba(0,0,0,.18) ${dp(6)} ${dp(9)})}
.kr-bar--hp[data-band="low"]{--kr-bar:var(--kr-hp-low)}
.kr-bar--hp[data-band="low"] .kr-bar__fill{background-image:repeating-linear-gradient(90deg,transparent 0 ${dp(3)},rgba(0,0,0,.3) ${dp(3)} ${dp(5)})}
.kr-bar--stamina{--kr-bar:var(--kr-stamina)}.kr-bar--xp{--kr-bar:var(--kr-xp)}.kr-bar--ep{--kr-bar:var(--kr-ep)}.kr-bar--expertise{--kr-bar:var(--kr-expertise)}
.kr-pips{display:inline-flex;gap:${dp(4)}}
.kr-pip{width:${dp(12)};height:${dp(12)};border-radius:50%;border:${dp(2)} solid var(--kr-ink);display:inline-block}
.kr-pip--on{background:var(--kr-ink)}
.kr-pips--mastery .kr-pip{border-radius:${dp(2)};transform:rotate(45deg)}
.kr-keyhint{display:inline-flex;align-items:center;gap:${dp(6)}}
.kr-keyhint__glyph{font:inherit;font-weight:800;font-size:var(--kr-fs-s);min-width:${dp(24)};padding:0 ${dp(6)};border:var(--kr-line-w) solid var(--kr-ink);border-bottom-width:${dp(3)};border-radius:${dp(6)};text-align:center;background:var(--kr-card)}
.kr-keyhint[data-device="gamepad"] .kr-keyhint__glyph{border-radius:${dp(999)}}
.kr-lock{display:flex;align-items:center;gap:${dp(8)};padding:${dp(8)} ${dp(12)};border:var(--kr-line-w) dashed var(--kr-ink-soft);border-radius:${dp(8)};background:var(--kr-paper-deep)}

/* Kindrels */
.kr-portrait{display:inline-grid;place-items:center;width:calc(var(--kr-dp) * var(--kr-size));height:calc(var(--kr-dp) * var(--kr-size));border-radius:${dp(12)};background:var(--kr-paper-deep);border:var(--kr-line-w) solid var(--kr-line);flex:none}
.kr-portrait__art{width:90%;height:90%}
.kr-picker{display:grid;gap:${dp(8)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(220)}),1fr))}
.kr-kcard{display:flex;align-items:center;gap:${dp(10)};padding:${dp(8)};text-align:left}
.kr-kcard__text{display:flex;flex-direction:column;gap:${dp(2)}}
.kr-kcard__name{font-weight:800}
.kr-kcard__types{display:flex;gap:${dp(4)};flex-wrap:wrap}
.kr-kcard[aria-disabled="true"] .kr-portrait{filter:grayscale(1)}

/* Overlays */
.kr-overlay{position:fixed;inset:0;pointer-events:none;z-index:var(--kr-z-dialog)}
.kr-overlay>*{pointer-events:auto}
.kr-scrim{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:max(var(--kr-safe-top),${dp(12)}) max(var(--kr-safe-right),${dp(12)}) max(var(--kr-safe-bottom),${dp(12)}) max(var(--kr-safe-left),${dp(12)})}
.kr-scrim__shade{position:absolute;inset:0;background:var(--kr-scrim);opacity:calc(var(--kr-alpha) * .7)}
.kr-dialog,.kr-sheet{position:relative;background-color:var(--kr-paper);background-image:linear-gradient(180deg,var(--kr-paper) 0%,var(--kr-paper) calc(100% - ${dp(12)}),var(--kr-paper-deep) calc(100% - ${dp(12)}),var(--kr-paper-deep) 100%);
  border:${dp(3)} solid var(--kr-ink);border-radius:${dp(14)};padding:${dp(16)};display:flex;flex-direction:column;gap:${dp(12)};max-height:100%;overflow:hidden;min-height:0;width:min(100%,${dp(520)});
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.55),0 ${dp(6)} 0 rgba(31,45,58,.32)}
.kr-dialog__body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;margin:-${dp(6)};padding:${dp(6)}}
.kr-dialog__head,.kr-dialog__actions{flex:none}
.kr-scrim--sheet{align-items:flex-end;justify-content:flex-end}
.kr-root[data-kr-layout="portrait"] .kr-scrim--sheet .kr-sheet{width:100%;border-radius:${dp(14)} ${dp(14)} 0 0}
.kr-root:not([data-kr-layout="portrait"]) .kr-scrim--sheet{align-items:stretch}
.kr-dialog__head{display:flex;align-items:center;gap:${dp(8)}}
.kr-dialog__title{flex:1;font-size:var(--kr-fs-l)}
.kr-dialog__actions{display:flex;flex-wrap:wrap;gap:${dp(8)};justify-content:flex-end}
.kr-tooltip{position:absolute;transform:translate(-50%,calc(-100% - ${dp(8)}));background:var(--kr-ink);color:var(--kr-paper);padding:${dp(4)} ${dp(8)};border-radius:${dp(6)};font-size:var(--kr-fs-s);z-index:var(--kr-z-tooltip);max-width:${dp(280)};pointer-events:none}
.kr-toasts{position:absolute;top:calc(max(var(--kr-safe-top),${dp(12)}) + ${dp(64)});left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:${dp(8)};z-index:var(--kr-z-toast);pointer-events:none}
.kr-toast{background:var(--kr-ink);color:var(--kr-paper);padding:${dp(8)} ${dp(16)};border-radius:${dp(8)};border-left:${dp(6)} solid var(--kr-focus);transition:opacity var(--kr-dur-base)}
.kr-toast--success{border-left-color:var(--kr-hp-good)}.kr-toast--warn{border-left-color:var(--kr-hp-low)}
.kr-toast--out{opacity:0}
/* --kr-touch-gutter-*: space reserved for on-screen touch controls (set by the touch track; 0 by default). */
.kr-textbox{position:absolute;left:calc(max(var(--kr-safe-left),${dp(16)}) + var(--kr-touch-gutter-left,0px));right:calc(max(var(--kr-safe-right),${dp(16)}) + var(--kr-touch-gutter-right,0px));bottom:calc(max(var(--kr-safe-bottom),${dp(16)}) + var(--kr-touch-gutter-bottom,0px));
  max-width:${dp(780)};margin:0 auto;
  background-color:var(--kr-paper);background-image:linear-gradient(180deg,var(--kr-paper) 0%,var(--kr-paper) calc(100% - ${dp(12)}),var(--kr-paper-deep) calc(100% - ${dp(12)}),var(--kr-paper-deep) 100%);
  border:${dp(3)} solid var(--kr-ink);border-radius:${dp(14)};padding:${dp(18)} ${dp(22)} ${dp(14)};min-height:${dp(124)};
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);animation:kr-textbox-in var(--kr-dur-fast) ease-out}
.kr-textbox--speaker{margin-top:${dp(18)};padding-top:${dp(22)}}
.kr-textbox__advance{position:absolute;inset:0;background:none;border:0;border-radius:inherit;cursor:pointer}
.kr-root .kr-textbox__advance[data-kr-ring],.kr-root .kr-textbox__advance:focus-visible{box-shadow:none}
.kr-textbox__portrait{position:absolute;right:${dp(18)};bottom:calc(100% + ${dp(3)});width:${dp(72)};height:${dp(84)};background:var(--kr-paper);border:${dp(3)} solid var(--kr-ink);border-radius:${dp(12)} ${dp(12)} 0 0;border-bottom:0;overflow:hidden;pointer-events:none;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.5)}
.kr-textbox__portrait img{width:100%;height:100%;display:block;object-fit:contain}
.kr-textbox__speaker{position:absolute;top:${dp(-19)};left:${dp(18)};max-width:calc(100% - ${dp(36)});overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-m);color:var(--kr-accent-ink);background:var(--kr-accent);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 45%,transparent 45%);
  text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.25);
  border:${dp(3)} solid var(--kr-ink);border-radius:${dp(999)};padding:${dp(2)} ${dp(16)};pointer-events:none;box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28)}
.kr-textbox__text{margin:${dp(4)} 0;font-size:var(--kr-fs-l);font-weight:700;line-height:1.42;position:relative;pointer-events:none}
/* The Confirm cue sits under the text in the box's flow, so it never covers a line (FIX-DIALOGUE;
   speedrun-starwell); hidden while a line types, its space is kept so the box does not jump. */
.kr-textbox__more{position:relative;display:flex;justify-content:flex-end;align-items:center;gap:${dp(6)};pointer-events:none;font-weight:800}
.kr-textbox__more[hidden]{display:flex;visibility:hidden}
.kr-textbox--choices .kr-textbox__more{display:none}
.kr-textbox__skip{position:absolute;left:${dp(12)};bottom:${dp(5)};display:inline-flex;align-items:center;background:var(--kr-paper);color:var(--kr-ink);border:${dp(2)} solid var(--kr-ink);border-radius:${dp(999)};padding:${dp(2)} ${dp(10)};min-height:${dp(26)};font:inherit;font-size:var(--kr-fs-xs);font-weight:800;cursor:pointer}
.kr-textbox__skip .kr-keyhint__glyph{font-size:var(--kr-fs-xs)}
.kr-textbox__more .kr-keyhint__glyph{font-size:var(--kr-fs-xs)}
.kr-textbox__arrow{display:inline-block;color:var(--kr-accent);animation:kr-bob 900ms ease-in-out infinite}
@keyframes kr-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(${dp(4)})}}
@keyframes kr-textbox-in{from{opacity:0;transform:translateY(${dp(10)})}to{opacity:1;transform:none}}
.kr-root[data-kr-motion="minimal"] .kr-textbox__arrow,.kr-root[data-kr-motion="minimal"] .kr-textbox{animation:none}
@media (prefers-reduced-motion:reduce){.kr-textbox__arrow{animation:none}}
.kr-textbox__choices{position:relative;display:flex;flex-wrap:wrap;gap:${dp(8)}}

/* Text editor and on-screen keyboard */
.kr-editor{display:flex;flex-direction:column;gap:${dp(12)}}
.kr-input__row{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(8)}}
.kr-input{flex:1;min-height:var(--kr-hit);font:inherit;padding:0 ${dp(12)};border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(8)};background:var(--kr-card);color:var(--kr-ink)}
.kr-input__count{font-size:var(--kr-fs-xs);color:var(--kr-ink-soft)}
.kr-osk{display:flex;flex-direction:column;gap:${dp(4)}}
.kr-osk__keys{display:grid;gap:${dp(4)};grid-template-columns:repeat(auto-fill,minmax(44px,1fr))}
.kr-osk__row{display:flex;gap:${dp(4)}}
.kr-osk__key{flex:1;padding:0;min-height:var(--kr-hit);min-width:44px;border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(6)};background:var(--kr-card);cursor:pointer;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.kr-osk__key--wide{flex:2}.kr-osk__key--space{flex:4}

/* Touch controls */
.kr-touch{position:fixed;inset:0;pointer-events:none;z-index:var(--kr-z-touch);display:grid;
  padding:var(--kr-safe-top) max(var(--kr-safe-right),${dp(12)}) max(var(--kr-safe-bottom),${dp(12)}) max(var(--kr-safe-left),${dp(12)});
  grid-template:"menu menu" auto ". ." 1fr "move act" auto / 1fr 1fr}
.kr-touch[hidden]{display:none}
:root[data-kr-touch="shown"] .kr-toasts{top:calc(var(--kr-safe-top) + max(44px, ${dp(64)}) + ${dp(12)})}
.kr-touch--inline{position:relative;inset:auto;height:${dp(260)};border:var(--kr-line-w) dashed var(--kr-line);border-radius:${dp(14)}}
.kr-touch--left{grid-template:"menu menu" auto ". ." 1fr "act move" auto / 1fr 1fr}
.kr-root[data-kr-layout="portrait"] .kr-touch:not(.kr-touch--inline){grid-template-rows:auto 1fr ${dp(196)}}
.kr-touch>*{pointer-events:auto}
.kr-touch__move{grid-area:move;align-self:end;justify-self:start;width:${dp(180)};height:${dp(170)};touch-action:none;position:relative}
.kr-touch--left .kr-touch__move{justify-self:end}
.kr-touch__actions{grid-area:act;align-self:end;justify-self:end;display:grid;grid-template:"run a" auto "b ." auto / auto auto;gap:${dp(10)}}
.kr-touch--left .kr-touch__actions{justify-self:start}
.kr-touch__menu{grid-area:menu;justify-self:end}
.kr-touch__btn{min-width:${hit};min-height:${hit};width:${dp(64)};height:${dp(64)};border-radius:50%;border:${dp(3)} solid var(--kr-ink);background:var(--kr-card);opacity:var(--kr-alpha);font-weight:800;font-size:var(--kr-fs-l);display:inline-flex;align-items:center;justify-content:center;touch-action:none;cursor:pointer}
.kr-touch__a{grid-area:a}.kr-touch__b{grid-area:b}.kr-touch__run{grid-area:run}
.kr-touch__run[aria-pressed="true"]{background:var(--kr-accent);color:var(--kr-accent-ink);opacity:1}
.kr-stick{border-radius:${dp(16)};background:transparent}
.kr-stick__base,.kr-stick__knob{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none}
.kr-stick__base{width:${dp(112)};height:${dp(112)};margin:${dp(-56)} 0 0 ${dp(-56)};border:${dp(3)} solid var(--kr-ink);opacity:.5}
.kr-stick__knob{width:${dp(48)};height:${dp(48)};margin:${dp(-24)} 0 0 ${dp(-24)};background:var(--kr-ink);opacity:.7}
.kr-stick--rest .kr-stick__base,.kr-stick--rest .kr-stick__knob{left:50%;top:50%;opacity:.28}
.kr-dpad{display:grid;grid-template:". u ." auto "l . r" auto ". d ." auto / auto auto auto;gap:${dp(4)};width:auto;height:auto}
.kr-dpad .kr-touch__btn{border-radius:${dp(12)}}
.kr-dpad__up{grid-area:u;transform:rotate(90deg)}.kr-dpad__down{grid-area:d;transform:rotate(-90deg)}
.kr-dpad__left{grid-area:l}.kr-dpad__right{grid-area:r;transform:rotate(180deg)}

/* Motion and contrast */
.kr-root[data-kr-motion="minimal"] *{transition:none!important;animation:none!important}
html[data-kr-anim="reduced"] .kr-root *,html[data-kr-anim="reduced"] .kr-root *::before,html[data-kr-anim="reduced"] .kr-root *::after{animation:none!important;transition-duration:80ms!important}
.kr-root[data-kr-contrast="high"] .kr-scrim__shade{opacity:.92}
`;

const STYLE_ID = 'kr-kit-styles';

export function ensureKitStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = KIT_CSS;
  doc.head.append(style);
}
