/** Interface glyphs (24×24, `currentColor`), all original. */
const stroke = (d: string, w = 2.4): string =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const ICONS = {
  back: stroke('M15 4l-8 8l8 8'),
  close: stroke('M5 5l14 14M19 5L5 19'),
  menu: stroke('M4 6h16M4 12h16M4 18h16'),
  edit: stroke('M4 20h4L19 9l-4-4L4 16zM13 7l4 4', 2),
  plus: stroke('M12 4v16M4 12h16', 3),
  minus: stroke('M4 12h16', 3),
  check: stroke('M4 12.5l5 5L20 6.5', 3),
  info: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zm-1.3 8h2.6v8h-2.6zm1.3-4.6a1.6 1.6 0 1 1 0 3.2a1.6 1.6 0 1 1 0-3.2z"/>',
  lock: '<path fill-rule="evenodd" d="M7 10V7.5a5 5 0 0 1 10 0V10h1.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20.5v-9A1.5 1.5 0 0 1 5.5 10zm2.6 0h4.8V7.5a2.4 2.4 0 0 0-4.8 0zM12 13.5a1.8 1.8 0 0 0-1 3.3V19h2v-2.2a1.8 1.8 0 0 0-1-3.3z"/>',
  run: stroke('M13 4.5a1.5 1.5 0 1 0 0 .1M9 21l3-6l3 2v4M6 11l3-3h4l3 3l3 1M12 8l-2 6', 2.2),
  stageUp: '<path d="M12 4l8 10h-5v6H9v-6H4z"/>',
  stageDown: '<path d="M12 20l8-10h-5V4H9v6H4z"/>',
  backspace: stroke('M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6', 2),
  space: stroke('M4 10v5h16v-5', 2.4),
} as const;
export type IconName = keyof typeof ICONS;
