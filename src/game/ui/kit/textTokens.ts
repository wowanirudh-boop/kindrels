/**
 * Tokens in dialogue text (track NEWGAME): a script line may say `{player}` and the text box
 * shows the player's name. The playable game registers the value when a game starts; until then
 * (and for an unknown token) the text is shown unchanged. Only `{name}` forms whose name has a
 * registered value are replaced, so other braces in a line are left alone.
 */

const values = new Map<string, () => string>();

/** Registers (or with null, clears) the value of `{name}`. */
export function setTextToken(name: string, value: (() => string) | null): void {
  if (value) values.set(name, value);
  else values.delete(name);
}

/** `text` with every registered `{name}` replaced by its current value. */
export function fillTextTokens(text: string): string {
  if (!text.includes('{')) return text;
  return text.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) => {
    const v = values.get(name);
    return v ? v() : whole;
  });
}

/** The player's name token, `{player}`. */
export const PLAYER_TOKEN = 'player';
