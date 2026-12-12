/**
 * The game's name, three young Kindrels and a "press Confirm" cue. The painted dawn landscape
 * sits behind them from the first page paint (index.html).
 */
import { GAME_TITLE } from '../../contracts/meta';
import { STARTER_FORMS } from '../slice/game';
import { h, type Kit, keyHint } from '../ui/kit';
import { formPortrait } from '../ui/screens/art';
import { ensureScreenStyles } from '../ui/screens/styles';

export const TITLE_CSS = `
.kr-title-art{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.kr-title-art__head{position:absolute;left:50%;top:max(9vh,calc(var(--kr-safe-top,0px) + 24px));transform:translateX(-50%);text-align:center;width:min(92vw,900px)}
.kr-title-art__name{margin:0;font-family:Fredoka,Nunito,sans-serif;font-weight:600;line-height:.95;color:#fff7e8;
  font-size:clamp(48px,11vmin,128px);letter-spacing:.01em;-webkit-text-stroke:3px #1b1712;paint-order:stroke fill;text-shadow:0 6px 0 #1b1712}
.kr-title-art__sub{margin:.35em 0 0;font-family:Fredoka,Nunito,sans-serif;font-weight:600;color:#ffe2a8;font-size:clamp(20px,4.2vmin,44px);
  letter-spacing:.18em;text-transform:uppercase;text-shadow:0 3px 0 rgba(27,23,18,.6)}
.kr-title-art__crew{position:absolute;left:50%;bottom:calc(max(6vh, 20px) + 300px);transform:translateX(-50%);display:flex;gap:min(4vw,32px);align-items:flex-end}
.kr-title-art__crew .kr-portrait{background:transparent;border:0;filter:drop-shadow(0 6px 0 rgba(27,23,18,.35))}
.kr-title-art__crew>*:nth-child(1){animation:kr-title-hop 2.8s ease-in-out infinite}
.kr-title-art__crew>*:nth-child(2){animation:kr-title-hop 2.8s ease-in-out .35s infinite}
.kr-title-art__crew>*:nth-child(3){animation:kr-title-hop 2.8s ease-in-out .7s infinite}
.kr-title__cue{display:flex;justify-content:center;align-items:center;gap:8px;margin:4px 0 0;color:#fff7e8;font-weight:800;
  text-shadow:0 2px 0 rgba(27,23,18,.7);animation:kr-title-blink 1.6s ease-in-out infinite}
.kr-title__cue .kr-keyhint__glyph{color:#1b1712}
.kr-title__panel .kr-btn{font-size:20px;min-height:56px}
.kr-title__panel .kr-title__btn{flex-direction:column;flex-wrap:nowrap;gap:0;padding-top:6px;padding-bottom:6px}
.kr-title__btnsub{font-size:14px;font-weight:700;opacity:.85;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kr-title__hint{margin:0;text-align:center;color:#fff7e8;font-size:13px;font-weight:700;text-shadow:0 2px 0 rgba(27,23,18,.7)}
html[data-kr-anim="reduced"] .kr-title *{animation:none!important}
@media (pointer:coarse){.kr-title__hint{display:none}}
.kr-title__panel .kr-btn:not([data-kr-ring]):not(:focus-visible){box-shadow:0 4px 0 #1b1712}
.kr-title__panel .kr-btn:active{transform:translateY(2px)}
.kr-title__panel .kr-btn--secondary{background:#fff7e8}
.kr-title__panel .kr-title__note{color:#fff7e8;text-align:center;margin:0}

/* The title's settings dialog keeps its header and Done button outside the scrolling list. */
.kr-title .kr-scrim:has(>[data-title-options]){
  padding:max(var(--kr-safe-top),10px) max(var(--kr-safe-right),10px) max(var(--kr-safe-bottom),14px) max(var(--kr-safe-left),10px)}
.kr-title .kr-scrim:has(>[data-title-options]) .kr-scrim__shade{opacity:.64}
.kr-title [data-title-options]{--kr-options-gutter:clamp(10px,3vw,24px);
  width:min(100%,748px);max-height:min(100%,850px);padding:0;gap:0;border:2px solid var(--kr-ink);border-radius:18px;
  background:var(--kr-paper);box-shadow:0 5px 0 var(--kr-ink),0 18px 55px rgba(18,27,36,.4);
  font-size:calc(16px * var(--kr-text));text-align:left}
.kr-title [data-title-options] .kr-dialog__head{padding:10px var(--kr-options-gutter);color:var(--kr-card);
  background:linear-gradient(110deg,#314354,var(--kr-ink) 68%);border-bottom:3px solid #d7aa63}
.kr-title [data-title-options] .kr-dialog__title{font-size:calc(29px * var(--kr-text));line-height:1.1}
.kr-title [data-title-options] .kr-icon-btn{min-width:44px;min-height:44px;padding:4px;border:1px solid #84929e;
  border-radius:10px;background:#435466;color:var(--kr-card);font-size:17px}
.kr-title [data-title-options] .kr-dialog__body{margin:0;padding:var(--kr-options-gutter);
  scrollbar-width:thin;scrollbar-color:#8f7764 var(--kr-paper);scroll-padding-block:12px}
.kr-title [data-title-options] .kr-dialog__actions{padding:8px var(--kr-options-gutter) 11px;
  background:var(--kr-paper-deep);border-top:1px solid #cbbca3}
.kr-title [data-title-options] .kr-dialog__actions .kr-btn{min-width:116px;min-height:44px;
  padding:5px 20px;border:2px solid var(--kr-ink);border-radius:10px}
.kr-title [data-title-options] :is(.kr-icon-btn,.kr-btn):not([data-kr-ring]):not(:focus-visible){
  box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 2px 0 var(--kr-ink)}
.kr-title [data-title-options] :is(.kr-seg,.kr-slider,.kr-toggle,.kr-btn,.kr-icon-btn):is([data-kr-ring],:focus-visible){
  outline:2px solid var(--kr-ink);outline-offset:2px;box-shadow:0 0 0 4px var(--kr-focus)}
.kr-title [data-title-options] .kr-options{display:grid;gap:12px}
.kr-title [data-title-options] .kr-options__section{container-type:inline-size;min-width:0;padding:0 12px 6px;
  border:1px solid #cbbca3;border-radius:12px;background:var(--kr-card)}
.kr-title [data-title-options] .kr-options__section h3{margin:0 -12px 2px;padding:7px 12px;
  background:#f2e8d4;border-bottom:1px solid #d9c9ad;border-radius:11px 11px 0 0;
  color:#69452f;font:600 1.15em/1.2 Fredoka,Nunito,sans-serif}
.kr-title [data-title-options] .kr-field{display:grid;grid-template-columns:minmax(0,1fr);gap:5px 14px;padding:8px 0;min-width:0}
.kr-title [data-title-options] .kr-field:not(:first-child){border-top:1px solid #e9dfcb}
.kr-title [data-title-options] h3+.kr-field{border-top:0}
.kr-title [data-title-options] :is(.kr-slice-note,.kr-reason){font-size:.875em;line-height:1.4}
.kr-title [data-title-options] .kr-slice-note{margin:0 0 8px;color:var(--kr-ink-soft);overflow-wrap:anywhere}
.kr-title [data-title-options] .kr-slice-note+.kr-slice-note{margin-top:-4px}
.kr-title [data-title-options] .kr-seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);
  min-width:0;gap:3px;padding:3px;border:1px solid #cbbca3;border-radius:9px;background:var(--kr-paper-deep);overflow:visible}
.kr-title [data-title-options] [data-setting="battleSpeed"] .kr-seg{grid-template-columns:1fr 1fr 2fr}
.kr-title [data-title-options] .kr-seg__opt{min-width:0;min-height:44px;padding:4px 5px;gap:4px;
  border:1px solid transparent;border-radius:6px;background:var(--kr-card);font-size:.94em;line-height:1.15;
  font-weight:750;text-align:center;overflow-wrap:anywhere}
.kr-title [data-title-options] .kr-seg__opt::before{content:"";flex:0 0 .52em;height:.32em;margin:0;
  border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-.06em) rotate(-45deg);visibility:hidden}
.kr-title [data-title-options] .kr-seg__opt[aria-checked="true"]{background:var(--kr-ink);color:var(--kr-card)}
.kr-title [data-title-options] .kr-seg__opt[aria-checked="true"]::before{visibility:visible}
.kr-title [data-title-options] .kr-seg[aria-disabled="true"] .kr-seg__opt{color:var(--kr-ink-soft);background:var(--kr-paper)}
.kr-title [data-title-options] .kr-seg[aria-disabled="true"] .kr-seg__opt[aria-checked="true"]{border-color:#9e978c;background:#e4ded3}
.kr-title [data-title-options] .kr-seg:not([aria-disabled="true"]) .kr-seg__opt[aria-checked="false"]:hover{border-color:#99846b}
.kr-title [data-title-options] .kr-sound{gap:0!important}
.kr-title [data-title-options] .kr-slider{min-width:0;padding:0 6px;gap:10px}
.kr-title [data-title-options] .kr-slider__thumb{width:22px;height:22px;border-width:2px}
.kr-title [data-title-options] .kr-slider__track{height:8px;margin-inline:8px}
.kr-title [data-title-options] .kr-toggle{justify-self:start;padding:0 6px;gap:8px}
@container (min-width:34em){
  .kr-title [data-title-options] .kr-field{grid-template-columns:9em minmax(0,1fr);align-items:center}
  .kr-title [data-title-options] .kr-field .kr-reason{grid-column:2}
  .kr-title [data-title-options] .kr-slice-note{margin-inline-start:calc(9em / .875 + 14px)}
}
@container (max-width:23em){
  .kr-title [data-title-options] .kr-seg__opt{position:relative;padding-block:11px 5px}
  .kr-title [data-title-options] .kr-seg__opt::before{position:absolute;inset-block-start:5px;inset-inline-end:5px;width:.52em}
}
@container (max-width:19em){
  .kr-title [data-title-options] .kr-seg:has(>:nth-child(4)){grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (max-width:14em){
  .kr-title [data-title-options] :is([data-setting="hints"],[data-setting="battleSpeed"]) .kr-seg{
    grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr))}
  .kr-title [data-title-options] :is([data-setting="hints"],[data-setting="battleSpeed"]) .kr-seg__opt:last-child{grid-column:1/-1}
}
@keyframes kr-title-hop{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-14px)}86%{transform:translateY(0)}92%{transform:translateY(-5px)}}
@keyframes kr-title-blink{0%,100%{opacity:1}50%{opacity:.45}}
.kr-title--still *,.kr-title--still *::before,.kr-title--still *::after{animation:none!important}
@media (max-height:700px){.kr-title-art__crew{display:none}}
@media (prefers-reduced-motion:reduce){.kr-title-art__crew>*,.kr-title__cue{animation:none}}
`;

/** The title and Kindrels; append it to the title root before the buttons. */
export function titleArt(): HTMLElement {
  ensureScreenStyles(document);
  if (!document.getElementById('kr-title-css')) {
    const style = h('style', { id: 'kr-title-css' });
    style.textContent = TITLE_CSS;
    document.head.append(style);
  }
  const [name, sub] = GAME_TITLE.split(':').map((s) => s.trim());
  return h(
    'div',
    { class: 'kr-title-art', 'aria-hidden': 'true' },
    h(
      'div',
      { class: 'kr-title-art__head' },
      h('h1', { class: 'kr-title-art__name' }, name ?? GAME_TITLE),
      sub ? h('p', { class: 'kr-title-art__sub' }, sub) : null,
    ),
    h(
      'div',
      { class: 'kr-title-art__crew' },
      ...STARTER_FORMS.map((id) => formPortrait(id, { name: id, types: [], sizeDp: 110 })),
    ),
  );
}

/** "Press [Enter] to begin" (the glyph follows the device in use), or "Tap to begin" on a touch screen. */
export function titleCue(kit: Kit): HTMLElement {
  // A touch screen that has not been touched yet still reports the keyboard: say Tap there.
  const coarse = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
  if (coarse && kit.input.lastDevice() !== 'gamepad')
    return h('p', { class: 'kr-title__cue', dataset: { title: 'cue' } }, 'Tap to begin');
  return h('p', { class: 'kr-title__cue', dataset: { title: 'cue' } }, keyHint(kit, 'confirm', 'to begin'));
}
