/**
 * What the world's dialogue has just said (track BATTLE-INTRO). The world's text box notes each
 * box it shows; a battle that starts next takes the notes, so its own opening line is never the
 * sentence the player has just read (owner problem from the earlier build: the pre-fight line
 * was shown again, word for word, when the battle screen opened).
 *
 * Only the last few boxes are kept, and taking them clears them, so a line said long before a
 * battle never silences that battle's opening.
 */

/** How many boxes are remembered. */
export const SPOKEN_KEEP = 4;

const recent: string[] = [];

/** Notes a box's text (the world's `say` and a choice's question). */
export function noteSpoken(text: string): void {
  const t = text.trim();
  if (!t) return;
  recent.push(t);
  while (recent.length > SPOKEN_KEEP) recent.shift();
}

/** The boxes said since the last take, oldest first; clears them. */
export function takeSpoken(): string[] {
  const out = [...recent];
  recent.length = 0;
  return out;
}

/**
 * A sentence as compared for repeats: curly quotes as straight, spaces collapsed, case and the
 * closing punctuation ignored ("Gudrun wants to battle!" and "gudrun wants to battle." match).
 */
export function lineKey(line: string): string {
  return line
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?…]+$/u, '')
    .toLowerCase();
}

/**
 * Whether `line` repeats something in `said`: its sentences, in order, appear as whole
 * sentences of one box (a box shows its lines as one paragraph, so a line can sit inside it).
 */
export function repeatsSaid(line: string, said: readonly string[]): boolean {
  const want = sentenceKeys(line);
  if (!want) return false;
  return said.some((box) => `|${sentenceKeys(box)}|`.includes(`|${want}|`));
}

/** A text's sentences as compared (`lineKey`), joined by "|". */
function sentenceKeys(text: string): string {
  return sentences(text).map(lineKey).filter(Boolean).join('|');
}

/** A paragraph's sentences, each with its closing punctuation. */
export function sentences(text: string): string[] {
  return (text.match(/[^.!?…]+[.!?…]*/gu) ?? []).map((s) => s.trim()).filter(Boolean);
}
