/** The battle view's style sheet, on top of the kit's tokens (dp through `--kr-dp`). */

const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

export const BATTLE_CSS = `
.kb-frame{position:fixed;z-index:5;pointer-events:none;font-size:var(--kr-fs-s)}
.kb-frame>*{position:absolute;pointer-events:auto}
.kb-panel{background:linear-gradient(180deg,var(--kr-paper) 0%,var(--kr-paper) calc(100% - ${dp(12)}),var(--kr-paper-deep) calc(100% - ${dp(12)}),var(--kr-paper-deep) 100%);
  border:${dp(3)} solid var(--kr-ink);border-radius:${dp(14)};
  box-shadow:inset 0 ${dp(3)} 0 rgba(255,255,255,.55),0 ${dp(5)} 0 rgba(31,45,58,.28)}
.kb-frame[data-layout="wide"]:not([data-mode="root"]):not([data-mode="idle"]) .kb-panel{
  background:linear-gradient(180deg,#2B3A48 0%,#2B3A48 calc(100% - ${dp(10)}),#22303C calc(100% - ${dp(10)}),#22303C 100%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.14),0 ${dp(5)} 0 rgba(31,45,58,.32)}
.kb-ticker{display:flex;align-items:center;gap:${dp(8)};min-width:0}
.kb-frame[data-layout="wide"][data-mode="root"] .kb-ticker,.kb-frame[data-layout="wide"][data-mode="idle"] .kb-ticker{align-items:flex-start;padding:${dp(4)} ${dp(2)}}
.kb-ticker__text{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:800;font-size:var(--kr-fs-l);color:var(--kr-ink)}
.kb-frame[data-layout="wide"][data-mode="root"] .kb-ticker__text,.kb-frame[data-layout="wide"][data-mode="idle"] .kb-ticker__text{
  white-space:normal;line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.kb-frame[data-layout="wide"]:not([data-mode="root"]):not([data-mode="idle"]) .kb-ticker__text{color:#E8F0F6}
.kb-frame[data-mode="idle"] .kb-commands{display:none}
.kb-frame[data-mode="idle"] .kb-ticker::after{content:"▼";color:var(--kr-accent);font-size:var(--kr-fs-m);align-self:flex-end;animation:kr-bob 900ms ease-in-out infinite}
.kb-commands[data-mode="list"]~.kb-ticker .kb-ticker__text,.kb-frame:has(.kb-commands[data-mode="list"]) .kb-ticker__text{font-size:var(--kr-fs-m);white-space:normal;line-height:1.22;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.kb-frame[data-layout="phoneLandscape"] .kb-ticker__text,.kb-frame[data-layout="portrait"] .kb-ticker__text{font-size:var(--kr-fs-m)}
.kb-ticker__log{min-height:var(--kr-hit);min-width:var(--kr-hit);border:${dp(2.5)} solid var(--kr-ink);border-radius:${dp(10)};
  background:#5B6B7A;color:#FFFDF8;
  background-image:linear-gradient(180deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.2) 44%,transparent 44%);
  box-shadow:0 ${dp(3)} 0 rgba(31,45,58,.32);cursor:pointer;font-family:Fredoka,Nunito,sans-serif;font-weight:600;padding:0 ${dp(12)};font-size:var(--kr-fs-s);flex:none}
.kb-strip{display:flex;align-items:center;gap:${dp(6)};padding:0 ${dp(10)};border-radius:${dp(999)};background:var(--kr-card);border:${dp(2)} solid var(--kr-ink);
  box-shadow:0 ${dp(3)} 0 rgba(31,45,58,.18);overflow:hidden;white-space:nowrap;font-size:var(--kr-fs-xs)}
.kb-strip:empty{visibility:hidden}
.kb-strip__label{font-weight:800;color:var(--kr-ink-soft)}
.kb-strip .kr-pip{width:${dp(10)};height:${dp(10)}}
.kb-party{display:inline-flex;gap:${dp(3)}}
.kb-party__pip{width:${dp(11)};height:${dp(11)};border-radius:50%;border:${dp(2)} solid var(--kr-ink);display:inline-block;background:var(--kr-ink)}
.kb-party__pip--status{background:linear-gradient(90deg,var(--kr-ink) 50%,transparent 50%)}
.kb-party__pip--fainted{background:transparent;border-style:dotted}
.kb-commands{padding:${dp(8)} ${dp(10)} ${dp(10)};overflow:auto;display:flex;flex-direction:column;gap:${dp(6)};
  background:#2B3A48;border-radius:0 0 ${dp(11)} ${dp(11)};border-top:${dp(2.5)} solid var(--kr-ink);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.12)}
.kb-frame[data-layout="wide"][data-mode="root"] .kb-commands{
  border-top:0;border-left:${dp(3)} solid var(--kr-ink);border-radius:0 ${dp(11)} ${dp(11)} 0;padding:${dp(6)} ${dp(10)}}
.kb-frame[data-layout="wide"]:not([data-mode="root"]) .kb-commands{
  border-top:${dp(2)} solid rgba(255,255,255,.12);background:transparent;box-shadow:none}
.kb-frame[data-layout="wide"] .kb-commands>.kb-opts{flex:1 1 auto;grid-auto-rows:minmax(var(--kr-hit),1fr)}
.kb-frame[data-layout="wide"] .kb-commands[data-mode="root"]>.kb-opts{grid-template-columns:repeat(2,minmax(0,1fr));gap:${dp(6)}}
.kb-frame[data-layout="wide"] .kb-commands[data-mode="root"]>.kb-opts:has(> :nth-child(5)){grid-template-columns:repeat(3,minmax(0,1fr))}
.kb-frame[data-layout="wide"] .kb-commands[data-mode="list"][data-group="fight"]>.kb-opts{grid-template-columns:repeat(auto-fit,minmax(min(100%,${dp(130)}),1fr))}
.kb-frame[data-layout="portrait"] .kb-commands[data-mode="root"]>.kb-opts{grid-template-columns:repeat(2,minmax(0,1fr))}
.kb-commands[data-mode="root"] .kb-opt{justify-content:center;text-align:center;flex-direction:column;flex-wrap:nowrap;gap:${dp(2)};padding:${dp(2)} ${dp(8)}}
.kb-commands[data-mode="root"] .kb-opt__label{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);letter-spacing:.01em;line-height:1.08}
.kb-commands[data-mode="root"] .kb-opt__meta{justify-content:center;flex-basis:auto;max-width:100%;overflow:hidden}
.kb-commands[data-mode="root"] .kr-reason{flex-basis:auto;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* MVP tactile command colours */
.kb-commands[data-mode="root"] .kb-opt:not([aria-disabled="true"]){background-color:#243240;color:#FFFDF8;border-color:var(--kr-ink);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 44%,transparent 44%);
  text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.3);box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28)}
.kb-commands[data-mode="root"] .kb-opt[data-opt="fight"]:not([aria-disabled="true"]){background-color:#E0663E}
.kb-commands[data-mode="root"] .kb-opt[data-opt="switch"]:not([aria-disabled="true"]){background-color:#2E9E6A}
.kb-commands[data-mode="root"] .kb-opt[data-opt="bag"]:not([aria-disabled="true"]){background-color:#D99726}
.kb-commands[data-mode="root"] .kb-opt[data-opt="capture"]:not([aria-disabled="true"]){background-color:#1F8A9C}
.kb-commands[data-mode="root"] .kb-opt[data-opt="run"]:not([aria-disabled="true"]){background-color:#3B7FD9}
.kb-commands[data-mode="root"] .kb-opt[data-opt="call"]:not([aria-disabled="true"]){background-color:#7C4DBA}
.kb-commands[data-mode="root"] .kb-opt[data-opt="summary"]:not([aria-disabled="true"]){background-color:#2E9E6A}
.kb-commands[data-mode="root"] .kb-opt[data-opt="call"]:not([aria-disabled="true"]) .kb-opt__power{color:rgba(255,255,255,.92)}
.kb-commands[data-mode="root"] .kb-opt[data-opt="call"]:not([aria-disabled="true"]) .kr-pip{border-color:#FFFDF8}
.kb-commands[data-mode="root"] .kb-opt[data-opt="call"]:not([aria-disabled="true"]) .kr-pip--on{background:#FFD23F}
.kb-commands[data-mode="root"] .kb-opt:not([aria-disabled="true"]) .kb-opt__catch{background:rgba(20,30,40,.42);color:#FFFDF8;text-shadow:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.15}
.kb-commands[data-mode="root"] .kb-opt:not([aria-disabled="true"]) .kr-reason{color:rgba(255,255,255,.92);text-shadow:none}
.kb-commands .kb-opt[aria-disabled="true"]{background:rgba(255,255,255,.11);border-color:rgba(255,255,255,.32);color:#CBD6E0;box-shadow:none;text-shadow:none}
.kb-commands .kb-opt[aria-disabled="true"] .kr-reason{color:#A8BAC9}
.kb-offer{margin:0 0 ${dp(6)};line-height:1.3;font-weight:700;flex:0 0 auto;color:#E8F0F6}
.kb-opts{display:grid;gap:${dp(8)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(160)}),1fr));align-content:start}
.kb-frame[data-layout="phoneLandscape"] .kb-opts{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:minmax(${dp(140)},max-content);grid-template-rows:auto;overflow-x:auto;overflow-y:hidden;padding-bottom:${dp(2)}}
.kb-frame[data-layout="phoneLandscape"] .kb-commands{overflow:hidden}
.kb-opt{justify-content:flex-start;text-align:left;padding:${dp(4)} ${dp(10)};gap:${dp(2)} ${dp(6)};font-size:var(--kr-fs-s);line-height:1.2}
.kb-opt__label{font-weight:800}
.kb-opt__meta{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(4)};font-weight:600;font-size:var(--kr-fs-xs);flex-basis:100%}
.kb-opt .kr-type-chip{font-size:var(--kr-fs-xs);padding:0 ${dp(5)}}
.kb-opt__hint{font-weight:800;padding:0 ${dp(5)};border-radius:${dp(6)};border:${dp(2)} solid currentColor}
.kb-opt__hint--strong{color:#14622c;background:#dff3e3}
.kb-opt__hint--weak{color:#7a4a00;background:#fbecd2}
.kb-opt__hint--none{color:#8a1c1c;background:#f8dede}
.kb-opt__hint--even{color:#3c3a36;background:#efebe3}
.kb-opt__catch{font-weight:800;padding:0 ${dp(5)};border-radius:${dp(6)}}
.kb-opt__catch--low{color:#8a1c1c;background:#f8dede}
.kb-opt__catch--fair{color:#7a4a00;background:#fbecd2}
.kb-opt__catch--good{color:#14622c;background:#dff3e3}
.kb-opt__power{color:var(--kr-ink-soft)}
.kb-opt__class{font-weight:800;color:#5a2d82;background:#efe4f8;padding:0 ${dp(5)};border-radius:${dp(6)}}
.kb-opt__info{flex-basis:100%;font-weight:600;color:var(--kr-ink-soft);font-size:var(--kr-fs-xs);line-height:1.25}
/* Party pickers (gap-party8): a party of eight shows at once, as compact one-line cards in rows */
.kb-frame[data-picker] .kb-panel,.kb-frame[data-picker] .kb-ticker,.kb-frame[data-picker] .kb-strip--player,.kb-frame[data-picker] .kb-commands{z-index:2}
.kb-frame[data-picker] .kb-commands .kb-opt{flex-wrap:wrap;min-width:0;align-content:center}
.kb-frame[data-picker] .kb-commands .kb-opt__label{flex-basis:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kb-frame[data-picker] .kb-commands .kb-opt__meta{flex-basis:100%;flex-wrap:nowrap;white-space:nowrap;overflow:hidden}
.kb-frame[data-picker] .kb-commands .kb-opt .kr-reason{flex-basis:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kb-frame[data-layout="wide"][data-picker] .kb-commands>.kb-opts{grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(190)}),1fr));grid-auto-rows:minmax(var(--kr-hit),auto)}
.kb-frame[data-layout="phoneLandscape"][data-picker] .kb-commands .kb-opts{grid-auto-flow:row;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-columns:auto;overflow:visible}
.kb-commands[data-group="capture"] .kb-opts,.kb-commands[data-group="bag"] .kb-opts{grid-template-columns:${dp(110)} repeat(auto-fill,minmax(min(100%,${dp(280)}),1fr))}
.kb-commands[data-group="capture"] .kb-opt__info,.kb-commands[data-group="bag"] .kb-opt__info{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.kb-frame[data-layout="wide"] .kb-commands[data-group="capture"] .kb-opt__info,.kb-frame[data-layout="wide"] .kb-commands[data-group="bag"] .kb-opt__info{display:none}
.kb-frame[data-layout="phoneLandscape"] .kb-commands[data-group="capture"] .kb-opts,.kb-frame[data-layout="phoneLandscape"] .kb-commands[data-group="bag"] .kb-opts{grid-template-columns:none}
.kb-frame[data-layout="phoneLandscape"] .kb-commands[data-group="capture"] .kb-opt__info,.kb-frame[data-layout="phoneLandscape"] .kb-commands[data-group="bag"] .kb-opt__info{display:none}
.kb-frame[data-layout="portrait"] .kb-commands[data-group="capture"] .kb-opt__info,.kb-frame[data-layout="portrait"] .kb-commands[data-group="bag"] .kb-opt__info{display:block}
.kb-frame[data-layout="portrait"] .kb-commands[data-group="capture"] .kb-opts,.kb-frame[data-layout="portrait"] .kb-commands[data-group="bag"] .kb-opts{grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(150)}),1fr))}
.kb-plate__barlabel{font-size:var(--kr-fs-xs);font-weight:800;color:#1f6f9f;flex:none;line-height:1}
.kb-opt--typed:not([aria-disabled="true"]){background-color:var(--kb-type);color:var(--kb-type-ink,#FFFDF8);border-color:var(--kr-ink);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.22) 44%,transparent 44%);
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28)}
.kb-opt--typed:not([aria-disabled="true"]) .kb-opt__label{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-m)}
.kb-opt--typed:not([aria-disabled="true"]) .kb-opt__power{color:inherit;opacity:.92}
.kb-opt--typed[aria-disabled="true"]{background:rgba(255,255,255,.11);border-color:rgba(255,255,255,.32);color:#CBD6E0}
.kb-opt--back{justify-content:center;font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-m);
  background:#5B6B7A;color:#FFFDF8;border-color:var(--kr-ink);
  background-image:linear-gradient(180deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.2) 44%,transparent 44%);
  text-shadow:0 ${dp(1.5)} 0 rgba(0,0,0,.28);box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28)}
.kb-opt--divider{grid-column:1/-1;font-weight:800;font-size:var(--kr-fs-xs);color:#CBD6E0;padding-top:${dp(2)}}
.kb-frame[data-layout="phoneLandscape"] .kb-opt--divider{grid-column:auto;align-self:center}
.kb-opt--chosen{box-shadow:inset 0 0 0 ${dp(3)} var(--kr-focus),0 ${dp(3)} 0 rgba(15,24,33,.55)}
.kb-commands[data-mode] .kb-opt:active:not([aria-disabled="true"]){transform:translateY(${dp(2)});box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.3),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(2)} 0 #15202B,0 ${dp(4)} ${dp(8)} rgba(10,16,22,.28)}
.kb-summary{display:grid;gap:${dp(6)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(200)}),1fr))}
.kb-plate{background-color:var(--kr-card);background-image:linear-gradient(180deg,var(--kr-card) 0%,var(--kr-card) calc(100% - ${dp(10)}),var(--kr-paper-deep) calc(100% - ${dp(10)}),var(--kr-paper-deep) 100%);
  border:${dp(2.5)} solid var(--kr-ink);border-radius:${dp(14)};padding:${dp(6)} ${dp(10)} ${dp(6)} ${dp(16)};
  box-shadow:inset 0 ${dp(2)} 0 rgba(255,255,255,.45),inset 0 ${dp(-3)} 0 rgba(18,27,36,.16),0 ${dp(4)} 0 #15202B,0 ${dp(8)} ${dp(16)} rgba(10,16,22,.28);
  display:flex;flex-direction:column;justify-content:space-between;gap:${dp(2)};overflow:hidden;cursor:pointer;line-height:1.15}
.kb-plate::before{content:"";position:absolute;left:${dp(5)};top:${dp(8)};bottom:${dp(10)};width:${dp(6)};border-radius:${dp(3)};background:var(--kb-plate-type,var(--kr-accent))}
.kb-plate:has(> .kb-plate__xp){padding-bottom:${dp(11)}}
.kb-plate__xp{position:absolute;left:${dp(16)};right:${dp(10)};bottom:${dp(2)};height:${dp(8)};display:flex;align-items:center;gap:${dp(4)}}
.kb-plate__xplabel{font-size:${dp(8)};font-weight:800;line-height:1;color:var(--kr-ink-soft);flex:none}
.kb-plate__xptrack{flex:1;height:${dp(5)};border-radius:${dp(999)};background:#3A4856;border:1px solid var(--kr-ink);overflow:hidden}
.kb-plate__xptrack>span{display:block;height:100%;background:var(--kr-xp);border-radius:inherit}
.kb-grow{position:absolute;left:50%;top:6%;transform:translateX(-50%);width:min(92%,calc(var(--kr-dp) * 380));z-index:6;
  background:#fffaf0;color:#1b1712;border:${dp(3)} solid #1b1712;border-radius:${dp(14)};box-shadow:0 ${dp(4)} 0 #1b1712;
  padding:${dp(8)} ${dp(12)} ${dp(10)};font-family:Nunito,sans-serif;pointer-events:none}
.kb-grow__head{display:flex;align-items:center;gap:${dp(8)};flex-wrap:wrap}
.kb-grow__name{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-l)}
.kb-grow__lv{font-weight:800;font-size:var(--kr-fs-m)}
.kb-grow__types{display:inline-flex;gap:${dp(4)};margin-left:auto}
.kb-grow__bar{display:flex;align-items:center;gap:${dp(8)};margin-top:${dp(6)}}
.kb-grow__label{font-weight:800;font-size:var(--kr-fs-s);color:#1f5fa8}
.kb-grow__track{flex:1;height:${dp(10)};border-radius:${dp(5)};background:var(--kr-paper-deep);border:${dp(2)} solid #1b1712;overflow:hidden}
.kb-grow__fill{display:block;height:100%;width:0;background:linear-gradient(90deg,#3f8fd8,#7cc4ff)}
.kb-grow__gain{font-weight:800;font-size:var(--kr-fs-s);white-space:nowrap}.kb-grow__ep{font-weight:700;font-size:var(--kr-fs-s);margin-top:${dp(4)};overflow-wrap:anywhere}
.kb-grow__burst{position:absolute;left:50%;top:100%;transform:translate(-50%,-30%);pointer-events:none}
.kb-grow__burstText{display:inline-block;font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-xxl);white-space:nowrap;
  padding:${dp(4)} ${dp(22)};border-radius:${dp(999)};border:${dp(3)} solid #1b1712;background:#ffd23f;box-shadow:0 ${dp(4)} 0 #1b1712,0 0 ${dp(24)} #ffe98a}
.kb-grow--up .kb-grow__burstText{animation:kb-grow-burst 700ms cubic-bezier(.2,.9,.3,1.3) both}
.kb-grow--up{animation:kb-grow-glow 700ms ease-out}
.kb-grow[data-motion="reduced"],.kb-grow[data-motion="reduced"] .kb-grow__burstText{animation:none}
@keyframes kb-grow-burst{0%{opacity:0;transform:scale(.3)}40%{opacity:1;transform:scale(1.15)}70%{transform:scale(.97)}100%{transform:scale(1)}}
@keyframes kb-grow-glow{0%{box-shadow:0 ${dp(4)} 0 #1b1712,0 0 0 #ffd23f}40%{box-shadow:0 ${dp(4)} 0 #1b1712,0 0 ${dp(30)} #ffd23f}100%{box-shadow:0 ${dp(4)} 0 #1b1712}}
@media (prefers-reduced-motion:reduce){.kb-grow,.kb-grow .kb-grow__burstText{animation:none}}
.kb-grow__panel .kb-grow__stats{list-style:none;margin:0 0 ${dp(8)};padding:0;display:grid;grid-template-columns:1fr 1fr;gap:${dp(2)} ${dp(16)}}
.kb-grow__stat{display:flex;gap:${dp(6)};align-items:baseline;font-size:var(--kr-fs-m)}
.kb-grow__statname{font-weight:800;min-width:3.2em}
.kb-grow__statval{font-variant-numeric:tabular-nums}
.kb-grow__statdiff{color:#1d7a3a;font-weight:800}
.kb-grow__move{margin:${dp(6)} 0 0}
.kb-grow__entry+.kb-grow__entry{margin-top:${dp(10)};padding-top:${dp(8)};border-top:${dp(2)} dashed currentColor}
.kb-grow__entryTitle{margin:0 0 ${dp(4)};font-size:var(--kr-fs-m);font-weight:800}
.kb-plate--foe{border-radius:${dp(14)} ${dp(14)} ${dp(14)} ${dp(4)}}
.kb-plate--player{border-radius:${dp(14)} ${dp(14)} ${dp(4)} ${dp(14)}}
.kb-plate--empty{visibility:hidden}
.kb-plate--fainted{opacity:.6}
.kb-plate--target{box-shadow:0 0 0 ${dp(3)} var(--kr-focus),0 0 0 ${dp(5)} var(--kr-focus-edge);outline:${dp(2)} dashed var(--kr-focus-edge);outline-offset:${dp(-6)}}
.kb-plate__head{display:flex;align-items:center;gap:${dp(5)};white-space:nowrap;min-width:0;overflow:hidden}
.kb-plate__name{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-m);overflow:hidden;text-overflow:ellipsis;min-width:min(6ch,40%);flex:0 1 auto}
.kb-plate__lv{font-family:Fredoka,Nunito,sans-serif;font-weight:600;color:var(--kr-ink-soft);font-variant-numeric:tabular-nums;flex:none}
.kb-plate__types{display:inline-flex;gap:${dp(2)};flex:0 1 auto;min-width:0;overflow:hidden}
.kb-plate .kr-type-chip,.kb-plate .kr-status-chip{font-size:var(--kr-fs-xs);padding:0 ${dp(4)};flex:none}
.kb-plate .kr-bar{min-width:0;gap:${dp(4)}}
.kb-plate .kr-bar__track{height:${dp(9)}}
.kb-plate .kb-plate__stamina .kr-bar__track{height:${dp(5)}}
.kb-plate .kr-bar__num{font-size:var(--kr-fs-xs)}
.kb-plate .kr-bar__fill{transition:width var(--kr-dur-slow) ease-out}
.kb-plate__badges{display:flex;gap:${dp(3)};flex-wrap:nowrap;overflow:hidden;min-height:${dp(14)}}
.kb-plate .kr-chip{font-size:var(--kr-fs-xs);padding:0 ${dp(4)};gap:${dp(2)}}
.kb-plate .kr-chip .kr-icon{width:1em;height:1em}
.kb-badge{background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-ink)}
.kb-plate__badges>*{flex:0 1 auto;padding:${dp(1)} ${dp(5)};gap:${dp(2)};min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.kb-plate__badges>.kb-badge--more{flex:0 0 auto}
.kb-badge--more{background:var(--kr-ink);color:var(--kr-paper)}
.kb-frame--compact .kb-plate{padding:${dp(2)} ${dp(6)}}
.kb-target{background:transparent;border:0;padding:0;pointer-events:none;opacity:0}
.kb-target--on{pointer-events:auto;cursor:pointer}
.kb-log p{margin:${dp(2)} 0}
.kb-log__turn{font-size:var(--kr-fs-s);margin-top:${dp(8)}}
.kb-detail{display:flex;flex-direction:column;gap:${dp(8)}}
.kb-detail__row{display:flex;gap:${dp(6)};align-items:center;flex-wrap:wrap;margin:0}
.kb-end{display:flex;flex-direction:column;gap:${dp(6)}}
.kb-end__title{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:var(--kr-fs-l);margin:0}

/* Hit feedback (ux1): numbers, callouts and the capture orb over the field */
.kb-frame>.kb-fx{left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:2}
.kb-fx>*{position:absolute;pointer-events:none;transform:translate(-50%,-50%)}
.kb-pop{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-xl);color:#fff;white-space:nowrap;
  -webkit-text-stroke:${dp(1.5)} #1b1712;paint-order:stroke fill;text-shadow:0 ${dp(3)} 0 #1b1712;
  animation:kb-pop var(--kb-fx-ms,950ms) cubic-bezier(.2,.8,.3,1) forwards}
.kb-pop--strong{color:#ffd23f;font-size:var(--kr-fs-xxl)}
.kb-pop--crit{color:#ff7a3d;font-size:var(--kr-fs-xxl)}
.kb-pop--weak{color:#d8d2c6}
.kb-pop--miss,.kb-pop--immune{color:#e9f1ff;font-size:var(--kr-fs-l)}
@keyframes kb-pop{0%{opacity:0;transform:translate(-50%,-10%) scale(.6)}15%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}
  30%{transform:translate(-50%,-70%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-160%) scale(1)}}
.kb-callout{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:var(--kr-fs-xxl);letter-spacing:.02em;white-space:nowrap;
  padding:${dp(4)} ${dp(22)};border-radius:${dp(999)};border:${dp(3)} solid #1b1712;background:#fffaf0;color:#1b1712;
  box-shadow:0 ${dp(4)} 0 #1b1712;animation:kb-callout var(--kb-fx-ms,1100ms) cubic-bezier(.2,.9,.3,1.2) forwards}
.kb-callout--strong{background:#ffd23f}
.kb-callout--crit{background:#ff8a4c}
.kb-callout--weak{background:#e7e1d6}
.kb-callout--caught{background:#7bd88f}
.kb-callout--free{background:#e7e1d6}
@keyframes kb-callout{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}
  28%{transform:translate(-50%,-50%) scale(1)}82%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}
.kb-beam{height:${dp(7)};transform-origin:0 50%;translate:0 -50%;border-radius:${dp(4)};
  background:linear-gradient(90deg,rgba(255,255,255,.25),#bff3ff 40%,#fff);box-shadow:0 0 ${dp(12)} #7fdcff;animation:kb-beam 420ms ease-out forwards}
.kb-beam--capture{height:${dp(11)};background:linear-gradient(90deg,rgba(255,244,196,.95),#7fdcff 45%,#fff 85%,rgba(191,243,255,.9));
  box-shadow:0 0 ${dp(18)} #7fdcff,0 0 ${dp(8)} #fff6c2;animation:kb-beam-hold 260ms ease-out forwards}
.kb-beam--attack{height:${dp(10)};background:linear-gradient(90deg,rgba(255,255,255,.15),var(--kb-beam-color,#7fdcff) 45%,#fff 90%);
  box-shadow:0 0 ${dp(16)} var(--kb-beam-color,#7fdcff),0 0 ${dp(6)} #fff}
@keyframes kb-beam{0%{clip-path:inset(0 100% 0 0);opacity:1}55%{clip-path:inset(0 0 0 0);opacity:1}100%{opacity:0}}
@keyframes kb-beam-hold{0%{clip-path:inset(0 100% 0 0);opacity:.7}100%{clip-path:inset(0 0 0 0);opacity:.95}}
.kb-capture-ring{width:${dp(78)};height:${dp(78)};border-radius:50%;border:${dp(4)} solid #fff6c2;
  background:radial-gradient(circle,rgba(191,243,255,.32) 0%,rgba(127,220,255,.14) 60%,transparent 75%);
  box-shadow:0 0 ${dp(18)} #7fdcff,inset 0 0 ${dp(14)} #fff6c2}
.kb-capture-ring--pulse{animation:kb-ring-pulse 320ms ease-in-out}
.kb-capture-ring--break{animation:kb-ring-break 260ms ease-out forwards}
@keyframes kb-ring-pulse{0%,100%{transform:translate(-50%,-50%) scale(1);opacity:.95}50%{transform:translate(-50%,-50%) scale(1.18);opacity:1}}
@keyframes kb-ring-break{to{transform:translate(-50%,-50%) scale(1.55);opacity:0}}
.kb-capture-mote{width:${dp(26)};height:${dp(26)};border-radius:50%;background:radial-gradient(circle,#fff 0%,#fff6c2 45%,#7fdcff 100%);
  box-shadow:0 0 ${dp(16)} #7fdcff,0 0 ${dp(8)} #fff}
.kb-orb{width:${dp(40)};height:${dp(40)};object-fit:contain;filter:drop-shadow(0 0 ${dp(10)} #7fdcff) drop-shadow(0 ${dp(3)} 0 rgba(27,23,18,.45))}
.kb-orb--channel{filter:drop-shadow(0 0 ${dp(14)} #fff6c2) drop-shadow(0 0 ${dp(8)} #7fdcff)}
.kb-orb--pulse{animation:kb-orb-pulse 320ms ease-in-out}
.kb-orb--done{animation:kb-orb-done 340ms ease-in forwards}
@keyframes kb-orb-pulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.14)}}
@keyframes kb-orb-done{to{opacity:0;transform:translate(-50%,-50%) scale(1.6)}}
.kb-plate--hit{animation:kb-plate-hit 320ms ease-out}
@keyframes kb-plate-hit{0%,100%{translate:0 0}20%{translate:${dp(-5)} 0}45%{translate:${dp(4)} 0}70%{translate:${dp(-2)} 0}}
.kb-fx[data-motion="reduced"]>.kb-pop,.kb-fx[data-motion="reduced"]>.kb-callout{animation-name:kb-fade}
.kb-fx[data-motion="minimal"]>*{animation:none}
@media (prefers-reduced-motion:reduce){.kb-pop,.kb-callout{animation-name:kb-fade}.kb-orb--pulse,.kb-plate--hit{animation:none}}
@keyframes kb-fade{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
.kb-opt__hp{display:inline-flex;align-items:center;gap:${dp(6)};font-variant-numeric:tabular-nums}
.kb-opt__hpbar{display:inline-block;width:${dp(48)};height:${dp(6)};border-radius:${dp(3)};background:var(--kr-paper-deep);overflow:hidden;border:1px solid var(--kr-line)}
.kb-opt__hpfill{display:block;height:100%;background:var(--kr-hp-good)}
.kb-opt__hpfill--mid{background:var(--kr-hp-mid)}.kb-opt__hpfill--low{background:var(--kr-hp-low)}
.kb-switch-note{flex-basis:100%;grid-column:1/-1}
.kb-call-bonus{display:inline-flex;align-items:center;justify-self:start;align-self:center;padding:${dp(3)} ${dp(10)};border-radius:${dp(999)};background:#334759;border:1.5px solid rgba(255,255,255,.26);color:#ffd23f;font-size:var(--kr-fs-xs);font-weight:800;white-space:nowrap}
.kb-opt--practice{box-shadow:0 0 0 ${dp(3)} #ffd23f,0 ${dp(4)} 0 rgba(27,23,18,.32)}
.kb-opt__practice{display:inline-flex;align-items:center;justify-content:center;width:${dp(20)};height:${dp(20)};border-radius:50%;background:#ffd23f;color:#1b1712;font-size:var(--kr-fs-xs);font-weight:900;margin-left:auto}
`;

const STYLE_ID = 'kb-battle-styles';

export function ensureBattleStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = BATTLE_CSS;
  doc.head.append(style);
}
