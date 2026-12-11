/**
 * The title screen's look (track UX1): a painted dawn landscape with eight distant ridges (the
 * eight horizons), the game's name, three young Kindrels on a hill and a "press Confirm" cue.
 * Everything is DOM and inline SVG drawn here (original art), laid over the boot scene's canvas.
 */
import { GAME_TITLE } from '../../contracts/meta';
import { STARTER_FORMS } from '../slice/game';
import { h, type Kit, keyHint } from '../ui/kit';
import { formPortrait } from '../ui/screens/art';
import { ensureScreenStyles } from '../ui/screens/styles';

/** Painted Eight Horizons dawn landscape backdrop (WebP, with CSS gradient fallback). */
function landscape(): HTMLElement {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  return h('img', {
    class: 'kr-title-art__svg',
    src: `${base}art/title/horizons.webp`,
    alt: '',
    'aria-hidden': 'true',
    decoding: 'async',
  });
}

export const TITLE_CSS = `
.kr-title-art{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,#28345a 0%,#7b6c9a 48%,#f2a98a 78%,#ffd9a0 100%)}
.kr-title-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,26,44,.22) 0%,transparent 35%,transparent 65%,rgba(16,22,34,.45) 100%)}
.kr-title-art__svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 55%}
.kr-title-art__head{position:absolute;left:50%;top:max(9vh,calc(var(--kr-safe-top,0px) + 24px));transform:translateX(-50%);text-align:center;width:min(92vw,900px);
  animation:kr-title-in 900ms cubic-bezier(.2,.8,.3,1) both}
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
@keyframes kr-title-in{from{opacity:0;transform:translate(-50%,-24px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes kr-title-hop{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-14px)}86%{transform:translateY(0)}92%{transform:translateY(-5px)}}
@keyframes kr-title-blink{0%,100%{opacity:1}50%{opacity:.45}}
.kr-title--still *,.kr-title--still *::before,.kr-title--still *::after{animation:none!important}
@media (max-height:700px){.kr-title-art__crew{display:none}}
@media (prefers-reduced-motion:reduce){.kr-title-art__head,.kr-title-art__crew>*,.kr-title__cue{animation:none}}
`;

/** The backdrop, title and Kindrels; append it to the title root before the buttons. */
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
    landscape(),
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
