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

const RIDGES = ['#f6c48d', '#efb07f', '#e39b78', '#c98676', '#a87474', '#83656f', '#5f5466', '#3f425a'];

/** Eight layered ridges under a dawn sky, as one SVG (scales to cover the screen). */
function landscape(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1600 900');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'kr-title-art__svg');
  const ridges = RIDGES.map((c, i) => {
    const base = 430 + i * 52;
    const amp = 26 + i * 9;
    const phase = i * 1.7;
    const pts: string[] = [];
    for (let x = 0; x <= 1600; x += 40) {
      const y = base - amp * Math.sin(x / (170 + i * 23) + phase) - (amp / 2) * Math.sin(x / 61 + phase * 2);
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return `<polygon points="0,900 ${pts.join(' ')} 1600,900" fill="${c}"/>`;
  }).join('');
  svg.innerHTML = [
    '<defs><linearGradient id="kr-title-sky" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#28345a"/><stop offset=".45" stop-color="#7b6c9a"/>',
    '<stop offset=".75" stop-color="#f2a98a"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>',
    '<radialGradient id="kr-title-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8"/>',
    '<stop offset=".55" stop-color="#ffd98a"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>',
    '<rect width="1600" height="900" fill="url(#kr-title-sky)"/>',
    '<circle cx="800" cy="470" r="230" fill="url(#kr-title-sun)"/>',
    '<g fill="#fff" opacity=".7"><circle cx="190" cy="90" r="2"/><circle cx="420" cy="160" r="1.5"/>',
    '<circle cx="1180" cy="70" r="2"/><circle cx="1420" cy="180" r="1.5"/><circle cx="980" cy="120" r="1.2"/>',
    '<circle cx="640" cy="60" r="1.4"/><circle cx="1320" cy="300" r="1"/><circle cx="90" cy="260" r="1.2"/></g>',
    ridges,
  ].join('');
  return svg;
}

export const TITLE_CSS = `
.kr-title-art{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:#28345a}
.kr-title-art__svg{position:absolute;inset:0;width:100%;height:100%}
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
