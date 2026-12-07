/** The battle view's style sheet, on top of the kit's tokens (dp through `--kr-dp`). */

const dp = (n: number): string => `calc(var(--kr-dp) * ${n})`;

export const BATTLE_CSS = `
.kb-frame{position:fixed;z-index:5;pointer-events:none;font-size:var(--kr-fs-s)}
.kb-frame>*{position:absolute;pointer-events:auto}
.kb-panel{background:var(--kr-paper);border-top:${dp(3)} solid var(--kr-ink);border-radius:${dp(14)} ${dp(14)} 0 0}
.kb-ticker{display:flex;align-items:center;gap:${dp(8)};min-width:0}
.kb-ticker__text{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
.kb-ticker__log{min-height:var(--kr-hit);min-width:var(--kr-hit);border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(8)};background:var(--kr-card);cursor:pointer;font-weight:700;padding:0 ${dp(10)};font-size:var(--kr-fs-s)}
.kb-strip{display:flex;align-items:center;gap:${dp(6)};padding:0 ${dp(8)};border-radius:${dp(999)};background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-line);overflow:hidden;white-space:nowrap;font-size:var(--kr-fs-xs)}
.kb-strip:empty{visibility:hidden}
.kb-strip__label{font-weight:800;color:var(--kr-ink-soft)}
.kb-strip .kr-pip{width:${dp(10)};height:${dp(10)}}
.kb-party{display:inline-flex;gap:${dp(3)}}
.kb-party__pip{width:${dp(11)};height:${dp(11)};border-radius:50%;border:${dp(2)} solid var(--kr-ink);display:inline-block;background:var(--kr-ink)}
.kb-party__pip--status{background:linear-gradient(90deg,var(--kr-ink) 50%,transparent 50%)}
.kb-party__pip--fainted{background:transparent;border-style:dotted}
.kb-commands{padding:${dp(4)} ${dp(10)} ${dp(8)};overflow:auto;display:flex;flex-direction:column;gap:${dp(6)}}
.kb-opts{display:grid;gap:${dp(6)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(150)}),1fr));align-content:start}
.kb-frame[data-layout="phoneLandscape"] .kb-opts{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:minmax(${dp(140)},max-content);grid-template-rows:auto;overflow-x:auto;overflow-y:hidden;padding-bottom:${dp(2)}}
.kb-frame[data-layout="phoneLandscape"] .kb-commands{overflow:hidden}
.kb-opt{justify-content:flex-start;text-align:left;padding:${dp(4)} ${dp(10)};gap:${dp(2)} ${dp(6)};font-size:var(--kr-fs-s);line-height:1.2}
.kb-opt__label{font-weight:800}
.kb-opt__meta{display:flex;flex-wrap:wrap;align-items:center;gap:${dp(4)};font-weight:600;font-size:var(--kr-fs-xs);flex-basis:100%}
.kb-opt .kr-type-chip{font-size:var(--kr-fs-xs);padding:0 ${dp(5)}}
.kb-opt__hint{font-weight:800}
.kb-opt--divider{grid-column:1/-1;font-weight:800;font-size:var(--kr-fs-xs);color:var(--kr-ink-soft);padding-top:${dp(2)}}
.kb-frame[data-layout="phoneLandscape"] .kb-opt--divider{grid-column:auto;align-self:center}
.kb-opt--chosen{box-shadow:inset 0 0 0 ${dp(3)} var(--kr-accent)}
.kb-opt--back{justify-content:center}
.kb-summary{display:grid;gap:${dp(6)};grid-template-columns:repeat(auto-fill,minmax(min(100%,${dp(200)}),1fr))}
.kb-plate{background:var(--kr-card);border:var(--kr-line-w) solid var(--kr-ink);border-radius:${dp(10)};padding:${dp(4)} ${dp(8)};
  display:flex;flex-direction:column;justify-content:space-between;gap:${dp(2)};overflow:hidden;cursor:pointer;line-height:1.15}
.kb-plate--foe{border-radius:${dp(10)} ${dp(10)} ${dp(10)} ${dp(2)}}
.kb-plate--player{border-radius:${dp(10)} ${dp(10)} ${dp(2)} ${dp(10)}}
.kb-plate--empty{visibility:hidden}
.kb-plate--fainted{opacity:.6}
.kb-plate--target{box-shadow:0 0 0 ${dp(3)} var(--kr-focus),0 0 0 ${dp(5)} var(--kr-focus-edge);outline:${dp(2)} dashed var(--kr-focus-edge);outline-offset:${dp(-6)}}
.kb-plate__head{display:flex;align-items:center;gap:${dp(4)};white-space:nowrap;min-width:0;overflow:hidden}
.kb-plate__name{font-weight:800;overflow:hidden;text-overflow:ellipsis;min-width:min(6ch,40%);flex:0 1 auto}
.kb-plate__lv{font-weight:700;font-variant-numeric:tabular-nums;flex:none}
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
`;

const STYLE_ID = 'kb-battle-styles';

export function ensureBattleStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = BATTLE_CSS;
  doc.head.append(style);
}
