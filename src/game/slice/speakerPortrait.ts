/**
 * The speaker's picture above the dialogue box (track FIX2; playtest hplay-2 057–066: the five
 * classmates introduced themselves as bare name tags, nobody on screen). A cast member with a
 * fixed look (content/art/characters/cast.ts) gets a painted portrait, with the overworld
 * painter as a fallback; anyone else gets no picture.
 */
import { CAST_LOOKS } from '../../../content/art/characters/cast';
import { CAST } from '../../../content/story/cast';
import { BUST_CROP } from '../battle/portrait';
import { paintFrame, STILL } from '../world/render/actors/paint';

/** Cell units to output px. */
const SCALE = 6;
const urls = new Map<string, string | null>();

function paint(id: string): string | null {
  const look = CAST_LOOKS[id];
  if (!look) return null;
  const canvas = document.createElement('canvas');
  canvas.width = (BUST_CROP.right - BUST_CROP.left) * SCALE;
  canvas.height = (BUST_CROP.bottom - BUST_CROP.top) * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  try {
    paintFrame(
      { ctx, x: -BUST_CROP.left * SCALE, y: -BUST_CROP.top * SCALE, scale: SCALE, outlinePx: 3 },
      look,
      'down',
      STILL,
    );
    return canvas.toDataURL();
  } catch {
    return null;
  }
}

/** The cast member speaking under `speaker` (their display name), as a picture; else null. */
export function castPortrait(speaker: string): HTMLElement | null {
  const member = CAST.find((c) => c.name === speaker || c.id === speaker);
  if (!member) return null;
  const look = CAST_LOOKS[member.id];
  if (!look) return null;
  const el = document.createElement('div');
  el.dataset.speaker = member.id;
  Object.assign(el.style, { border: '2px solid #a88a50', borderRadius: '8px', overflow: 'hidden' });
  const img = document.createElement('img');
  img.onerror = () => {
    img.onerror = null;
    if (!urls.has(member.id)) urls.set(member.id, paint(member.id));
    const url = urls.get(member.id);
    if (url) img.src = url;
    else img.remove();
  };
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  img.src = `${base}art/portraits/${look.id}.webp`;
  img.alt = '';
  Object.assign(img.style, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
  el.append(img);
  return el;
}
